from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel

from app.schemas.document import VersionSource

HistorySort = Literal["newest", "oldest"]


class HistoryEntry(BaseModel):
    id: UUID
    document_id: UUID
    document_title: str
    filename: str
    is_archived: bool
    version_number: int
    current_version: int
    source: VersionSource
    change_summary: str | None
    restored_from_version_number: int | None
    created_at: datetime


class HistoryResponse(BaseModel):
    items: list[HistoryEntry]
    total: int


class WorkspaceStats(BaseModel):
    active_documents: int
    archived_documents: int
    total_versions: int
    restored_versions: int
