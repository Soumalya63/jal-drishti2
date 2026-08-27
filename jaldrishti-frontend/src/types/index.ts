export interface DashboardKPIs {
  total_watersheds: number;
  total_projects: number;
  verified_projects: number;
  projects_needing_attention: number;
  active_alerts: number;
  critical_alerts: number;
}

export interface PriorityProject {
  project_id: number;
  project_name: string;
  project_type: string;
  verification_score: number;
  verification_status: string;
}

export interface DashboardAlert {
  alert_id: number;
  project_id: number;
  title: string;
  message: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | string;
  created_at: string;
}

export interface WatershedHealthItem {
  watershed_id: number;
  watershed_name: string;
  health_score: number;
  status: 'Healthy' | 'Needs Monitoring' | 'Critical' | string;
}

export interface WatershedHealthSummary {
  healthy: number;
  needs_monitoring: number;
  critical: number;
  watersheds: WatershedHealthItem[];
}

export interface MapProject {
  project_id: number;
  project_name: string;
  project_type: string;
  status: string;
  verification_status: string;
  risk_level: string;
  latitude: number | null;
  longitude: number | null;
  watershed_id: number;
}

export interface DashboardOverviewResponse {
  kpis: DashboardKPIs;
  priority_projects: PriorityProject[];
  recent_alerts: DashboardAlert[];
  watershed_health_summary: WatershedHealthSummary;
  map_projects: MapProject[];
}

export interface Watershed {
  id: number;
  watershed_code: string;
  name: string;
  district: string;
  state: string;
  area_sq_km: number;
  status: string;
  created_at: string;
}

export interface HealthBreakdown {
  verification_score: number;
  satellite_impact_score: number;
  risk_score: number;
  project_coverage_score: number;
}

export interface HealthSummary {
  total_projects: number;
  verified_projects: number;
  high_risk_projects: number;
  medium_risk_projects: number;
}

export interface WatershedHealthResponse {
  watershed_id: number;
  health_score: number;
  status: string;
  breakdown: HealthBreakdown;
  summary: HealthSummary;
}

export interface Project {
  id: number;
  project_code: string;
  name: string;
  intervention_type: string;
  latitude: number | null;
  longitude: number | null;
  watershed_id: number;
  status: string;
  verification_status: string;
  risk_level: string;
  evidence_score: number | null;
  created_at: string;
}

export interface EvidenceResponse {
  id: number;
  project_id: number;
  image_url: string;
  filename: string;
  latitude: number | null;
  longitude: number | null;
  project_latitude: number | null;
  project_longitude: number | null;
  distance_from_project_meters: number | null;
  gps_valid: boolean | null;
  detected_intervention_type: string | null;
  ai_confidence: number | null;
  ai_verification_status: string | null;
  description: string | null;
  captured_at: string | null;
  created_at: string;
}

export interface SatelliteAnalysisCreate {
  before_date: string;
  after_date: string;
  ndvi_before: number;
  ndvi_after: number;
  water_before: number;
  water_after: number;
}

export interface SatelliteAnalysisResponse {
  id: number;
  project_id: number;
  before_date: string;
  after_date: string;
  ndvi_before: number;
  ndvi_after: number;
  ndvi_change: number;
  water_before: number;
  water_after: number;
  water_change_percent: number;
  vegetation_change_percent: number;
  change_classification: string;
  created_at: string;
}

export interface VerificationResponse {
  id: number;
  project_id: number;
  verification_score: number;
  ai_score: number;
  gps_score: number;
  satellite_score: number;
  metadata_score: number;
  status: string;
  created_at: string;
}

export interface AlertResponse {
  id: number;
  project_id: number;
  alert_type: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | string;
  title: string;
  message: string;
  is_resolved: boolean;
  created_at: string;
}

export interface ProjectIntelligenceResponse {
  project: Project;
  watershed: Watershed | null;
  latest_verification: VerificationResponse | null;
  latest_satellite: SatelliteAnalysisResponse | null;
  field_evidence: EvidenceResponse[];
  alerts: AlertResponse[];
}
