from uuid import UUID

from sqlalchemy import and_, func, or_, select
from sqlalchemy.orm import Session, aliased

from app.models import Document, DocumentVersion
from app.schemas.document import VersionSource
from app.schemas.workspace import (
    HistoryEntry,
    HistoryResponse,
    HistorySort,
    WorkspaceStats,
)


def list_history(
    db: Session,
    *,
    search: str = "",
    source: VersionSource | None = None,
    include_archived: bool = True,
    document_id: UUID | None = None,
    sort: HistorySort = "newest",
    limit: int = 25,
    offset: int = 0,
) -> HistoryResponse:
    filters = []
    if not include_archived:
        filters.append(Document.is_archived.is_(False))
    if document_id is not None:
        filters.append(DocumentVersion.document_id == document_id)
    if source is not None:
        filters.append(DocumentVersion.source == source)
    if term := search.strip():
        filters.append(
            or_(
                Document.title.icontains(term, autoescape=True),
                Document.filename.icontains(term, autoescape=True),
                DocumentVersion.change_summary.icontains(term, autoescape=True),
            )
        )

    total = db.scalar(
        select(func.count())
        .select_from(DocumentVersion)
        .join(Document, Document.id == DocumentVersion.document_id)
        .where(*filters)
    )

    latest = (
        select(
            DocumentVersion.document_id.label("document_id"),
            func.max(DocumentVersion.version_number).label("current_version"),
        )
        .group_by(DocumentVersion.document_id)
        .subquery()
    )
    original = aliased(DocumentVersion)
    if sort == "oldest":
        ordering = (
            DocumentVersion.created_at.asc(),
            DocumentVersion.document_id.asc(),
            DocumentVersion.version_number.asc(),
        )
    else:
        ordering = (
            DocumentVersion.created_at.desc(),
            DocumentVersion.document_id.desc(),
            DocumentVersion.version_number.desc(),
        )

    rows = db.execute(
        select(
            DocumentVersion.id,
            DocumentVersion.document_id,
            Document.title.label("document_title"),
            Document.filename,
            Document.is_archived,
            DocumentVersion.version_number,
            latest.c.current_version,
            DocumentVersion.source,
            DocumentVersion.change_summary,
            original.version_number.label("restored_from_version_number"),
            DocumentVersion.created_at,
        )
        .select_from(DocumentVersion)
        .join(Document, Document.id == DocumentVersion.document_id)
        .join(latest, latest.c.document_id == DocumentVersion.document_id)
        .outerjoin(
            original,
            and_(
                original.id == DocumentVersion.restored_from_version_id,
                original.document_id == DocumentVersion.document_id,
            ),
        )
        .where(*filters)
        .order_by(*ordering)
        .limit(limit)
        .offset(offset)
    ).mappings()

    return HistoryResponse(
        items=[HistoryEntry.model_validate(dict(row)) for row in rows],
        total=total or 0,
    )


def get_workspace_stats(db: Session) -> WorkspaceStats:
    active, archived = db.execute(
        select(
            func.count().filter(Document.is_archived.is_(False)),
            func.count().filter(Document.is_archived.is_(True)),
        ).select_from(Document)
    ).one()

    total, restored = db.execute(
        select(
            func.count(),
            func.count().filter(DocumentVersion.source == "restore"),
        ).select_from(DocumentVersion)
    ).one()

    return WorkspaceStats(
        active_documents=active,
        archived_documents=archived,
        total_versions=total,
        restored_versions=restored,
    )
