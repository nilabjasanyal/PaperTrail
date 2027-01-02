from __future__ import annotations

import uuid
from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
    Uuid,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base

if TYPE_CHECKING:
    from app.models.meeting import Meeting


class TranscriptSegment(Base):
    __tablename__ = "transcript_segments"

    __table_args__ = (
        UniqueConstraint(
            "meeting_id",
            "segment_index",
            name="uq_transcript_segments_meeting_index",
        ),
        CheckConstraint(
            "segment_index >= 0",
            name="ck_transcript_segments_index",
        ),
        CheckConstraint(
            "start_time >= 0",
            name="ck_transcript_segments_start_time",
        ),
        CheckConstraint(
            "end_time >= start_time",
            name="ck_transcript_segments_end_time",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        primary_key=True,
        default=uuid.uuid4,
    )

    meeting_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("meetings.id", ondelete="RESTRICT"),
        nullable=False,
    )

    segment_index: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    start_time: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    end_time: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    text: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    speaker: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    meeting: Mapped[Meeting] = relationship(
        "Meeting",
        back_populates="segments",
    )
