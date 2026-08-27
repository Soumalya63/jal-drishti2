from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class WatershedBase(BaseModel):
    watershed_code: str = Field(
        ...,
        min_length=2,
        max_length=50
    )

    name: str = Field(
        ...,
        min_length=2,
        max_length=150
    )

    state: str
    district: str

    block: str | None = None

    latitude: float | None = Field(
        default=None,
        ge=-90,
        le=90
    )

    longitude: float | None = Field(
        default=None,
        ge=-180,
        le=180
    )

    area_sq_km: float | None = Field(
        default=None,
        ge=0
    )


class WatershedCreate(WatershedBase):
    pass


class WatershedUpdate(BaseModel):
    name: str | None = None
    state: str | None = None
    district: str | None = None
    block: str | None = None
    latitude: float | None = None
    longitude: float | None = None
    area_sq_km: float | None = None
    health_score: float | None = Field(
        default=None,
        ge=0,
        le=100
    )
    risk_level: str | None = None


class WatershedResponse(WatershedBase):
    id: int

    health_score: float
    risk_level: str

    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )