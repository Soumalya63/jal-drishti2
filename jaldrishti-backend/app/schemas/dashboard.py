from datetime import datetime

from pydantic import BaseModel


# =================================
# WATERSHED HEALTH SCHEMAS
# =================================

class HealthBreakdown(BaseModel):

    verification_score: float
    satellite_impact_score: float
    risk_score: float
    project_coverage_score: float


class HealthSummary(BaseModel):

    total_projects: int
    verified_projects: int
    high_risk_projects: int
    medium_risk_projects: int


class WatershedHealthResponse(BaseModel):

    watershed_id: int
    health_score: float
    status: str

    breakdown: HealthBreakdown

    summary: HealthSummary


# =================================
# PRIORITY PROJECT SCHEMA
# =================================

class PriorityProject(BaseModel):

    project_id: int
    project_name: str
    project_type: str

    verification_score: float
    verification_status: str


# =================================
# ALERT SCHEMA
# =================================

class DashboardAlert(BaseModel):

    alert_id: int
    project_id: int

    title: str
    message: str
    severity: str

    created_at: datetime


# =================================
# WATERSHED DASHBOARD ITEM
# =================================

class WatershedHealthItem(BaseModel):

    watershed_id: int
    watershed_name: str

    health_score: float
    status: str


# =================================
# WATERSHED HEALTH SUMMARY
# =================================

class WatershedHealthSummary(BaseModel):

    healthy: int
    needs_monitoring: int
    critical: int

    watersheds: list[WatershedHealthItem]


# =================================
# MAP PROJECT SCHEMA
# =================================

class MapProject(BaseModel):

    project_id: int
    project_name: str
    project_type: str

    status: str
    verification_status: str
    risk_level: str

    latitude: float | None
    longitude: float | None

    watershed_id: int


# =================================
# DASHBOARD KPI SCHEMA
# =================================

class DashboardKPIs(BaseModel):

    total_watersheds: int
    total_projects: int

    verified_projects: int
    projects_needing_attention: int

    active_alerts: int
    critical_alerts: int


# =================================
# COMPLETE DASHBOARD RESPONSE
# =================================

class DashboardOverviewResponse(BaseModel):

    kpis: DashboardKPIs

    priority_projects: list[PriorityProject]

    recent_alerts: list[DashboardAlert]

    watershed_health_summary: (
        WatershedHealthSummary
    )

    map_projects: list[MapProject]