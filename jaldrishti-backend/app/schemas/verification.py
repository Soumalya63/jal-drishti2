from datetime import datetime

from pydantic import BaseModel, ConfigDict


class VerificationResponse(BaseModel):

    id: int

    project_id: int

    verification_score: float

    status: str

    ai_score: float | None

    gps_score: float | None

    satellite_score: float | None

    metadata_score: float | None

    analysis_details: dict | None

    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )