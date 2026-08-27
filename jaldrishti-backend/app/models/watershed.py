from datetime import datetime

from sqlalchemy import DateTime, Float, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


class Watershed(Base):
    __tablename__ = "watersheds"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    watershed_code: Mapped[str] = mapped_column(
        String(50),
        unique=True,
        index=True,
        nullable=False
    )

    name: Mapped[str] = mapped_column(
        String(150),
        nullable=False
    )

    state: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    district: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    block: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )

    latitude: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    longitude: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    area_sq_km: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    health_score: Mapped[float] = mapped_column(
        Float,
        default=0.0
    )

    risk_level: Mapped[str] = mapped_column(
        String(30),
        default="LOW"
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow
    )

    projects = relationship(
        "Project",
        back_populates="watershed",
        cascade="all, delete-orphan"
    )