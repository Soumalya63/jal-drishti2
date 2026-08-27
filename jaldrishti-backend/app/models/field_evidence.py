from datetime import datetime

from sqlalchemy import (
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


class FieldEvidence(Base):
    __tablename__ = "field_evidence"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    project_id: Mapped[int] = mapped_column(
        ForeignKey("projects.id"),
        nullable=False,
        index=True
    )

    image_path: Mapped[str] = mapped_column(
        String(500),
        nullable=False
    )

    original_filename: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    latitude: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    longitude: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    captured_at: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
    )

    # GPS validation
    gps_valid: Mapped[bool | None] = mapped_column(
        Boolean,
        nullable=True
    )

    distance_from_project_m: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    # AI analysis
    detected_intervention: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )

    ai_confidence: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    ai_analysis_status: Mapped[str] = mapped_column(
        String(50),
        default="PENDING"
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow
    )

    project = relationship(
        "Project",
        back_populates="evidence"
    )