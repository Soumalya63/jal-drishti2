from datetime import datetime

from sqlalchemy import DateTime, Float, ForeignKey, Integer, JSON, String
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class SatelliteAnalysis(Base):
    __tablename__ = "satellite_analyses"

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

    before_date: Mapped[str | None] = mapped_column(
        String(50),
        nullable=True
    )

    after_date: Mapped[str | None] = mapped_column(
        String(50),
        nullable=True
    )

    ndvi_before: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    ndvi_after: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    ndvi_change: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    water_before: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    water_after: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    water_change_percent: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    vegetation_change_percent: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    change_classification: Mapped[str | None] = mapped_column(
        String(100),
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