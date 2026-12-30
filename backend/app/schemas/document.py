from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

VersionSource = Literal["upload", "manual", "ai", "restore"]


class DocumentUpdate(BaseModel):
    content: str = Field(min_length=1, max_length=2_000_000)

    base_version: int = Field(ge=1)

    change_summary: str | None = Field(
        default=None,
        max_length=1000,
    )


class DocumentVersionSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    document_id: UUID
    version_number: int
    content_hash: str
    change_summary: str | None
    source: VersionSource
    restored_from_version_id: UUID | None
    created_at: datetime


class DocumentVersionResponse(DocumentVersionSummary):
    content: str


class DocumentSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    title: str
    filename: str
    file_type: str
    is_archived: bool
    created_at: datetime
    updated_at: datetime
    current_version: int


class DocumentResponse(DocumentSummary):
    latest_version: DocumentVersionResponse


class DocumentListResponse(BaseModel):
    items: list[DocumentSummary]
    total: int


class DocumentVersionListResponse(BaseModel):
    items: list[DocumentVersionSummary]
    total: int


class DocumentRestoreRequest(BaseModel):
    base_version: int = Field(ge=1)

    change_summary: str | None = Field(
        default=None,
        max_length=1000,
    )
