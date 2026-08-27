from datetime import datetime

from sqlalchemy import DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


class Project(Base):
    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    project_code: Mapped[str] = mapped_column(
        String(50),
        unique=True,
        index=True,
        nullable=False
    )

    name: Mapped[str] = mapped_column(
        String(200),
        nullable=False
    )

    intervention_type: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    watershed_id: Mapped[int] = mapped_column(
        ForeignKey("watersheds.id"),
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

    status: Mapped[str] = mapped_column(
        String(50),
        default="PLANNED"
    )

    verification_status: Mapped[str] = mapped_column(
        String(50),
        default="PENDING"
    )

    evidence_score: Mapped[float] = mapped_column(
        Float,
        default=0.0
    )

    risk_level: Mapped[str] = mapped_column(
        String(30),
        default="LOW"
    )

    completion_date: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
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

    watershed = relationship(
        "Watershed",
        back_populates="projects"
    )
    evidence = relationship(
    "FieldEvidence",
    back_populates="project",
    cascade="all, delete-orphan"
)