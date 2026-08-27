from datetime import datetime

from sqlalchemy import (
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class Verification(Base):
    __tablename__ = "verifications"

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

    verification_score: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )

    status: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    ai_score: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    gps_score: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    satellite_score: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    metadata_score: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    analysis_details: Mapped[dict | None] = mapped_column(
        JSON,
        nullable=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow
    )