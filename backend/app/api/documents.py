from typing import Annotated
from uuid import UUID

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    UploadFile,
)
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.schemas import (
    DocumentListResponse,
    DocumentResponse,
    DocumentRestoreRequest,
    DocumentUpdate,
    DocumentVersionListResponse,
    DocumentVersionResponse,
)
from app.services.documents import document_service as service
from app.services.documents.exceptions import (
    DocumentArchivedError,
    DocumentNotFoundError,
    DocumentServiceError,
    DocumentVersionNotFoundError,
    InvalidDocumentError,
    VersionConflictError,
)

router = APIRouter(
    prefix="/documents",
    tags=["Documents"],
)

DatabaseSession = Annotated[Session, Depends(get_db)]

MAX_UPLOAD_BYTES = 8_000_003


def handle_service_error(
    error: DocumentServiceError,
) -> HTTPException:
    if isinstance(
        error,
        (DocumentNotFoundError, DocumentVersionNotFoundError),
    ):
        return HTTPException(
            status_code=404,
            detail=str(error),
        )

    if isinstance(error, VersionConflictError):
        return HTTPException(
            status_code=409,
            detail={
                "message": str(error),
                "base_version": error.base_version,
                "current_version": error.current_version,
            },
        )

    if isinstance(error, DocumentArchivedError):
        return HTTPException(
            status_code=409,
            detail=str(error),
        )

    if isinstance(error, InvalidDocumentError):
        return HTTPException(
            status_code=400,
            detail=str(error),
        )

    return HTTPException(
        status_code=500,
        detail="Document operation failed.",
    )


@router.post(
    "/upload",
    response_model=DocumentResponse,
    status_code=201,
)
def upload_document(
    db: DatabaseSession,
    file: Annotated[UploadFile, File()],
    title: Annotated[str | None, Form()] = None,
) -> DocumentResponse:
    try:
        raw_content = file.file.read(MAX_UPLOAD_BYTES + 1)

        if len(raw_content) > MAX_UPLOAD_BYTES:
            raise HTTPException(
                status_code=413,
                detail="Uploaded file is too large.",
            )

        try:
            content = raw_content.decode("utf-8-sig")
        except UnicodeDecodeError as error:
            raise HTTPException(
                status_code=400,
                detail="Document must use UTF-8 encoding.",
            ) from error

        return service.create_document(
            db=db,
            filename=file.filename or "",
            content=content,
            title=title,
        )

    except DocumentServiceError as error:
        raise handle_service_error(error) from error

    finally:
        file.file.close()


@router.get(
    "",
    response_model=DocumentListResponse,
)
def list_documents(
    db: DatabaseSession,
    include_archived: bool = False,
) -> DocumentListResponse:
    try:
        return service.list_documents(
            db,
            include_archived=include_archived,
        )
    except DocumentServiceError as error:
        raise handle_service_error(error) from error


@router.get(
    "/{document_id}",
    response_model=DocumentResponse,
)
def retrieve_document(
    document_id: UUID,
    db: DatabaseSession,
) -> DocumentResponse:
    try:
        return service.retrieve_document(
            db,
            document_id,
        )
    except DocumentServiceError as error:
        raise handle_service_error(error) from error


@router.put(
    "/{document_id}",
    response_model=DocumentResponse,
)
def update_document(
    document_id: UUID,
    update: DocumentUpdate,
    db: DatabaseSession,
) -> DocumentResponse:
    try:
        return service.update_document(
            db,
            document_id,
            update,
        )
    except DocumentServiceError as error:
        raise handle_service_error(error) from error


@router.get(
    "/{document_id}/versions",
    response_model=DocumentVersionListResponse,
)
def list_document_versions(
    document_id: UUID,
    db: DatabaseSession,
) -> DocumentVersionListResponse:
    try:
        return service.list_document_versions(
            db,
            document_id,
        )
    except DocumentServiceError as error:
        raise handle_service_error(error) from error


@router.get(
    "/{document_id}/versions/{version_number}",
    response_model=DocumentVersionResponse,
)
def retrieve_document_version(
    document_id: UUID,
    version_number: int,
    db: DatabaseSession,
) -> DocumentVersionResponse:
    try:
        return service.retrieve_document_version(
            db,
            document_id,
            version_number,
        )
    except DocumentServiceError as error:
        raise handle_service_error(error) from error


@router.post(
    "/{document_id}/restore/{version_number}",
    response_model=DocumentResponse,
)
def restore_document_version(
    document_id: UUID,
    version_number: int,
    request: DocumentRestoreRequest,
    db: DatabaseSession,
) -> DocumentResponse:
    try:
        return service.restore_document_version(
            db,
            document_id,
            version_number,
            request,
        )
    except DocumentServiceError as error:
        raise handle_service_error(error) from error


@router.post(
    "/{document_id}/archive",
    response_model=DocumentResponse,
)
def archive_document(
    document_id: UUID,
    db: DatabaseSession,
) -> DocumentResponse:
    try:
        return service.archive_document(
            db,
            document_id,
        )
    except DocumentServiceError as error:
        raise handle_service_error(error) from error


@router.post(
    "/{document_id}/unarchive",
    response_model=DocumentResponse,
)
def unarchive_document(
    document_id: UUID,
    db: DatabaseSession,
) -> DocumentResponse:
    try:
        return service.unarchive_document(
            db,
            document_id,
        )
    except DocumentServiceError as error:
        raise handle_service_error(error) from error
