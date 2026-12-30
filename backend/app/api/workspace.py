from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.schemas.document import VersionSource
from app.schemas.workspace import HistoryResponse, HistorySort, WorkspaceStats
from app.services.documents import workspace_service

router = APIRouter(tags=["Workspace"])
DatabaseSession = Annotated[Session, Depends(get_db)]


@router.get("/history", response_model=HistoryResponse)
def history(
    db: DatabaseSession,
    search: Annotated[str, Query(max_length=255)] = "",
    source: VersionSource | None = None,
    include_archived: bool = True,
    document_id: UUID | None = None,
    sort: HistorySort = "newest",
    limit: Annotated[int, Query(ge=1, le=100)] = 25,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> HistoryResponse:
    return workspace_service.list_history(
        db,
        search=search,
        source=source,
        include_archived=include_archived,
        document_id=document_id,
        sort=sort,
        limit=limit,
        offset=offset,
    )


@router.get("/dashboard/stats", response_model=WorkspaceStats)
def dashboard_stats(db: DatabaseSession) -> WorkspaceStats:
    return workspace_service.get_workspace_stats(db)
