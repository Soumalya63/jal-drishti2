from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


# ============================================================
# PROJECT BASE
# ============================================================

class ProjectBase(BaseModel):

    project_code: str = Field(
        ...,
        min_length=2,
        max_length=50
    )

    name: str = Field(
        ...,
        min_length=2,
        max_length=200
    )

    intervention_type: str

    description: str | None = None

    watershed_id: int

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

    status: str = "PLANNED"

    completion_date: datetime | None = None


# ============================================================
# PROJECT CREATE
# ============================================================

class ProjectCreate(ProjectBase):
    pass


# ============================================================
# PROJECT UPDATE
# ============================================================

class ProjectUpdate(BaseModel):

    name: str | None = None

    intervention_type: str | None = None

    description: str | None = None

    latitude: float | None = None

    longitude: float | None = None

    status: str | None = None

    verification_status: str | None = None

    evidence_score: float | None = Field(
        default=None,
        ge=0,
        le=100
    )

    risk_level: str | None = None

    completion_date: datetime | None = None


# ============================================================
# PROJECT RESPONSE
# ============================================================

class ProjectResponse(ProjectBase):

    id: int

    verification_status: str

    evidence_score: float

    risk_level: str

    created_at: datetime

    updated_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )


# ============================================================
# PROJECT INTELLIGENCE
# ============================================================


class IntelligenceEvidence(BaseModel):

    evidence_id: int

    original_filename: str

    latitude: float | None = None

    longitude: float | None = None

    description: str | None = None

    gps_valid: bool | None = None

    distance_from_project_m: float | None = None

    detected_intervention: str | None = None

    ai_confidence: float | None = None

    ai_analysis_status: str

    captured_at: datetime | None = None

    created_at: datetime


class IntelligenceSatelliteAnalysis(BaseModel):

    analysis_id: int

    before_date: str | None = None

    after_date: str | None = None

    ndvi_before: float | None = None

    ndvi_after: float | None = None

    ndvi_change: float | None = None

    water_before: float | None = None

    water_after: float | None = None

    water_change_percent: float | None = None

    vegetation_change_percent: float | None = None

    change_classification: str | None = None


class IntelligenceVerification(BaseModel):

    verification_id: int

    verification_score: float

    status: str

    ai_score: float | None = None

    gps_score: float | None = None

    satellite_score: float | None = None

    metadata_score: float | None = None

    created_at: datetime


class IntelligenceAlert(BaseModel):

    alert_id: int

    alert_type: str

    severity: str

    title: str

    message: str

    is_resolved: bool

    created_at: datetime


class ProjectIntelligenceResponse(BaseModel):

    # --------------------------------------------------------
    # PROJECT
    # --------------------------------------------------------

    project_id: int

    project_code: str

    name: str

    intervention_type: str

    description: str | None = None

    watershed_id: int

    latitude: float | None = None

    longitude: float | None = None

    project_status: str

    verification_status: str

    evidence_score: float

    risk_level: str

    # --------------------------------------------------------
    # INTELLIGENCE
    # --------------------------------------------------------

    latest_evidence: (
        IntelligenceEvidence | None
    ) = None

    latest_satellite_analysis: (
        IntelligenceSatelliteAnalysis | None
    ) = None

    latest_verification: (
        IntelligenceVerification | None
    ) = None

    alerts: list[IntelligenceAlert] = []

    # --------------------------------------------------------
    # EXPLAINABLE SUMMARY
    # --------------------------------------------------------

    intelligence_summary: str