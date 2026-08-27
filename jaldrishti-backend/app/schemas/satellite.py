from datetime import datetime

from pydantic import BaseModel, ConfigDict


class SatelliteAnalysisCreate(BaseModel):

    before_date: str | None = None
    after_date: str | None = None

    ndvi_before: float | None = None
    ndvi_after: float | None = None

    water_before: float | None = None
    water_after: float | None = None


class SatelliteAnalysisResponse(BaseModel):

    id: int

    project_id: int

    before_date: str | None
    after_date: str | None

    ndvi_before: float | None
    ndvi_after: float | None
    ndvi_change: float | None

    water_before: float | None
    water_after: float | None
    water_change_percent: float | None

    vegetation_change_percent: float | None

    change_classification: str | None

    analysis_details: dict | None

    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )