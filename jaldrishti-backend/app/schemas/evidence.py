from datetime import datetime

from pydantic import BaseModel, ConfigDict


class EvidenceResponse(BaseModel):

    id: int

    project_id: int

    image_path: str
    original_filename: str

    latitude: float | None
    longitude: float | None

    description: str | None

    captured_at: datetime | None

    gps_valid: bool | None
    distance_from_project_m: float | None

    detected_intervention: str | None
    ai_confidence: float | None

    ai_analysis_status: str

    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )


class EvidenceAnalysisResponse(BaseModel):

    evidence_id: int

    detected_intervention: str
    confidence: float

    status: str