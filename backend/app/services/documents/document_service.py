from datetime import UTC, datetime
from hashlib import sha256
from pathlib import PureWindowsPath
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Document, DocumentVersion
from app.schemas import (
    DocumentListResponse,
    DocumentResponse,
    DocumentRestoreRequest,
    DocumentSummary,
    DocumentUpdate,
    DocumentVersionListResponse,
    DocumentVersionResponse,
    DocumentVersionSummary,
)
from app.services.documents.exceptions import (
    DocumentArchivedError,
    DocumentNotFoundError,
    DocumentVersionNotFoundError,
    InvalidDocumentError,
    VersionConflictError,
)

MAX_CONTENT_LENGTH = 2_000_000

SUPPORTED_FILE_TYPES = {
    ".md": "markdown",
    ".txt": "text",
}


def calculate_content_hash(content: str) -> str:
    return sha256(content.encode("utf-8")).hexdigest()


def validate_content(content: str) -> None:
    if not content.strip():
        raise InvalidDocumentError("Document content cannot be empty.")

    if len(content) > MAX_CONTENT_LENGTH:
        raise InvalidDocumentError("Document exceeds the maximum content length.")

    if "\x00" in content:
        raise InvalidDocumentError("Document contains invalid null characters.")


def get_document(
    db: Session,
    document_id: UUID,
) -> Document:
    document = db.get(Document, document_id)

    if document is None:
        raise DocumentNotFoundError(f"Document {document_id} was not found.")

    return document


def get_latest_version(
    db: Session,
    document_id: UUID,
) -> DocumentVersion:
    statement = (
        select(DocumentVersion)
        .where(DocumentVersion.document_id == document_id)
        .order_by(DocumentVersion.version_number.desc())
        .limit(1)
    )

    version = db.scalar(statement)

    if version is None:
        raise DocumentVersionNotFoundError(
            f"No versions found for document {document_id}."
        )

    return version


def build_document_summary(
    document: Document,
    current_version: int,
) -> DocumentSummary:
    return DocumentSummary(
        id=document.id,
        title=document.title,
        filename=document.filename,
        file_type=document.file_type,
        is_archived=document.is_archived,
        created_at=document.created_at,
        updated_at=document.updated_at,
        current_version=current_version,
    )


def build_document_response(
    document: Document,
    version: DocumentVersion,
) -> DocumentResponse:
    summary = build_document_summary(
        document,
        version.version_number,
    )

    return DocumentResponse(
        **summary.model_dump(),
        latest_version=(DocumentVersionResponse.model_validate(version)),
    )


def create_document(
    db: Session,
    filename: str,
    content: str,
    title: str | None = None,
) -> DocumentResponse:
    validate_content(content)

    filename = PureWindowsPath(filename).name

    if not filename or len(filename) > 255 or "\x00" in filename:
        raise InvalidDocumentError("Invalid document filename.")

    extension = PureWindowsPath(filename).suffix.lower()

    file_type = SUPPORTED_FILE_TYPES.get(extension)

    if file_type is None:
        raise InvalidDocumentError(
            "Only Markdown (.md) and text (.txt) documents are currently supported."
        )

    document_title = (
        title if title is not None else PureWindowsPath(filename).stem
    ).strip()

    if not document_title or len(document_title) > 255 or "\x00" in document_title:
        raise InvalidDocumentError("Invalid document title.")

    try:
        document = Document(
            title=document_title,
            filename=filename,
            file_type=file_type,
        )

        db.add(document)
        db.flush()

        version = DocumentVersion(
            document_id=document.id,
            version_number=1,
            content=content,
            content_hash=calculate_content_hash(content),
            change_summary="Initial document upload",
            source="upload",
        )

        db.add(version)
        db.flush()

        db.refresh(document)
        db.refresh(version)

        response = build_document_response(
            document,
            version,
        )

        db.commit()

        return response

    except Exception:
        db.rollback()
        raise


def retrieve_document(
    db: Session,
    document_id: UUID,
) -> DocumentResponse:
    document = get_document(db, document_id)

    version = get_latest_version(
        db,
        document_id,
    )

    return build_document_response(
        document,
        version,
    )


def list_documents(
    db: Session,
    include_archived: bool = False,
) -> DocumentListResponse:
    latest_versions = (
        select(
            DocumentVersion.document_id,
            func.max(DocumentVersion.version_number).label("current_version"),
        )
        .group_by(DocumentVersion.document_id)
        .subquery()
    )

    statement = (
        select(
            Document,
            latest_versions.c.current_version,
        )
        .join(
            latest_versions,
            Document.id == latest_versions.c.document_id,
        )
        .order_by(
            Document.updated_at.desc(),
            Document.id,
        )
    )

    if not include_archived:
        statement = statement.where(Document.is_archived.is_(False))

    rows = db.execute(statement).all()

    items = [build_document_summary(document, version) for document, version in rows]

    return DocumentListResponse(
        items=items,
        total=len(items),
    )


def get_locked_document(
    db: Session,
    document_id: UUID,
) -> Document:
    statement = (
        select(Document)
        .where(Document.id == document_id)
        .with_for_update()
        .execution_options(populate_existing=True)
    )

    document = db.scalar(statement)

    if document is None:
        raise DocumentNotFoundError(f"Document {document_id} was not found.")

    return document


def ensure_document_editable(
    document: Document,
) -> None:
    if document.is_archived:
        raise DocumentArchivedError("Archived documents cannot be modified.")


def validate_base_version(
    base_version: int,
    current_version: int,
) -> None:
    if base_version != current_version:
        raise VersionConflictError(
            base_version=base_version,
            current_version=current_version,
        )


def validate_change_summary(
    change_summary: str | None,
) -> None:
    if change_summary is not None and (
        len(change_summary) > 1000 or "\x00" in change_summary
    ):
        raise InvalidDocumentError("Invalid change summary.")


def get_document_version(
    db: Session,
    document_id: UUID,
    version_number: int,
) -> DocumentVersion:
    statement = select(DocumentVersion).where(
        DocumentVersion.document_id == document_id,
        DocumentVersion.version_number == version_number,
    )

    version = db.scalar(statement)

    if version is None:
        raise DocumentVersionNotFoundError(
            f"Version {version_number} was not found for document {document_id}."
        )

    return version


def retrieve_document_version(
    db: Session,
    document_id: UUID,
    version_number: int,
) -> DocumentVersionResponse:
    get_document(db, document_id)

    version = get_document_version(
        db,
        document_id,
        version_number,
    )

    return DocumentVersionResponse.model_validate(version)


def list_document_versions(
    db: Session,
    document_id: UUID,
) -> DocumentVersionListResponse:
    get_document(db, document_id)

    statement = (
        select(DocumentVersion)
        .where(DocumentVersion.document_id == document_id)
        .order_by(DocumentVersion.version_number.desc())
    )

    versions = db.scalars(statement).all()

    items = [DocumentVersionSummary.model_validate(version) for version in versions]

    return DocumentVersionListResponse(
        items=items,
        total=len(items),
    )


def update_document(
    db: Session,
    document_id: UUID,
    update: DocumentUpdate,
) -> DocumentResponse:
    validate_content(update.content)
    validate_change_summary(update.change_summary)

    try:
        document = get_locked_document(
            db,
            document_id,
        )

        ensure_document_editable(document)

        latest_version = get_latest_version(
            db,
            document_id,
        )

        validate_base_version(
            update.base_version,
            latest_version.version_number,
        )

        content_hash = calculate_content_hash(update.content)

        if content_hash == latest_version.content_hash:
            response = build_document_response(
                document,
                latest_version,
            )

            db.commit()
            return response

        new_version = DocumentVersion(
            document_id=document.id,
            version_number=(latest_version.version_number + 1),
            content=update.content,
            content_hash=content_hash,
            change_summary=(update.change_summary or "Manual document update"),
            source="manual",
        )

        document.updated_at = datetime.now(UTC)

        db.add(new_version)
        db.flush()

        db.refresh(document)
        db.refresh(new_version)

        response = build_document_response(
            document,
            new_version,
        )

        db.commit()

        return response

    except Exception:
        db.rollback()
        raise


def restore_document_version(
    db: Session,
    document_id: UUID,
    version_number: int,
    request: DocumentRestoreRequest,
) -> DocumentResponse:
    validate_change_summary(request.change_summary)

    try:
        document = get_locked_document(
            db,
            document_id,
        )

        ensure_document_editable(document)

        latest_version = get_latest_version(
            db,
            document_id,
        )

        validate_base_version(
            request.base_version,
            latest_version.version_number,
        )

        target_version = get_document_version(
            db,
            document_id,
            version_number,
        )

        new_version = DocumentVersion(
            document_id=document.id,
            version_number=(latest_version.version_number + 1),
            content=target_version.content,
            content_hash=calculate_content_hash(target_version.content),
            change_summary=(
                request.change_summary or f"Restored from version {version_number}"
            ),
            source="restore",
            restored_from_version_id=target_version.id,
        )

        document.updated_at = datetime.now(UTC)

        db.add(new_version)
        db.flush()

        db.refresh(document)
        db.refresh(new_version)

        response = build_document_response(
            document,
            new_version,
        )

        db.commit()

        return response

    except Exception:
        db.rollback()
        raise


def archive_document(
    db: Session,
    document_id: UUID,
) -> DocumentResponse:
    try:
        document = get_locked_document(
            db,
            document_id,
        )

        if not document.is_archived:
            document.is_archived = True
            document.updated_at = datetime.now(UTC)

        db.flush()

        latest_version = get_latest_version(
            db,
            document_id,
        )

        response = build_document_response(
            document,
            latest_version,
        )

        db.commit()

        return response

    except Exception:
        db.rollback()
        raise


def unarchive_document(
    db: Session,
    document_id: UUID,
) -> DocumentResponse:
    try:
        document = get_locked_document(
            db,
            document_id,
        )

        if document.is_archived:
            document.is_archived = False
            document.updated_at = datetime.now(UTC)

        db.flush()

        latest_version = get_latest_version(
            db,
            document_id,
        )

        response = build_document_response(
            document,
            latest_version,
        )

        db.commit()

        return response

    except Exception:
        db.rollback()
        raise
