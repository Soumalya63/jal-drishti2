import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { projectApi } from '../api/projectApi';
import { ProjectIntelligenceResponse } from '../types';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { StatusBadge } from '../components/common/StatusBadge';
import {
  ArrowLeft,
  Camera,
  MapPin,
  Cpu,
  Satellite,
  ShieldCheck,
  Bell,
  CheckCircle2,
  AlertTriangle,
  Layers,
} from 'lucide-react';

export const ProjectDetails: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();

  const [intelligence, setIntelligence] = useState<ProjectIntelligenceResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    'evidence' | 'gps' | 'ai' | 'satellite' | 'verification' | 'alerts'
  >('evidence');

  const fetchIntelligence = async () => {
    if (!projectId) return;
    const id = parseInt(projectId, 10);
    setLoading(true);
    setError(null);
    try {
      const data = await projectApi.getProjectIntelligence(id);
      setIntelligence(data);
    } catch (err: any) {
      console.error('Failed to fetch project intelligence:', err);
      setError(err?.response?.data?.detail || 'Unable to load project intelligence model.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIntelligence();
  }, [projectId]);

  if (loading) {
    return <SkeletonLoader rows={4} type="card" />;
  }

  if (error || !intelligence) {
    return <ErrorMessage message={error || 'Project intelligence unavailable.'} onRetry={fetchIntelligence} />;
  }

  const { project, watershed, latest_verification, latest_satellite, field_evidence, alerts } = intelligence;

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        onClick={() => navigate('/projects')}
        className="flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Projects Registry
      </button>

      {/* Header Intelligence Card */}
      <div className="p-6 bg-slate-900/80 rounded-2xl border border-slate-800 space-y-4 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-950 text-cyan-400 border border-cyan-800">
                {project.project_code}
              </span>
              {watershed && (
                <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-slate-500" />
                  {watershed.name}
                </span>
              )}
            </div>
            <h1 className="text-2xl font-black text-slate-100">{project.name}</h1>
            <p className="text-xs text-slate-400 mt-0.5">Intervention: {project.intervention_type}</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(`/verification`)}
              className="px-3.5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-xl transition-colors shadow-md"
            >
              Run Verification
            </button>
          </div>
        </div>

        {/* 4 Status KPI Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-800">
          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Project Status</div>
            <div className="text-sm font-bold text-slate-200 mt-1">{project.status}</div>
          </div>

          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Verification Status</div>
            <div className="mt-1">
              <StatusBadge status={project.verification_status} />
            </div>
          </div>

          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Evidence Score</div>
            <div className="text-sm font-bold font-mono text-cyan-400 mt-1">
              {project.evidence_score !== null ? `${project.evidence_score} / 100` : 'N/A'}
            </div>
          </div>

          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Risk Level</div>
            <div
              className={`text-sm font-bold mt-1 ${
                project.risk_level === 'HIGH' || project.risk_level === 'CRITICAL'
                  ? 'text-rose-400'
                  : project.risk_level === 'MEDIUM'
                  ? 'text-amber-400'
                  : 'text-emerald-400'
              }`}
            >
              {project.risk_level}
            </div>
          </div>
        </div>
      </div>

      {/* Project Intelligence Navigation Tabs */}
      <div className="space-y-4">
        <div className="border-b border-slate-800 flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: 'evidence', label: 'Field Evidence', icon: Camera, count: field_evidence.length },
            { id: 'gps', label: 'GPS Validation', icon: MapPin },
            { id: 'ai', label: 'AI Analysis', icon: Cpu },
            { id: 'satellite', label: 'Satellite Analysis', icon: Satellite },
            {
              id: 'verification',
              label: 'Verification',
              icon: ShieldCheck,
              score: latest_verification?.verification_score,
            },
            { id: 'alerts', label: 'Alerts', icon: Bell, count: alerts.length },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all border-b-2 whitespace-nowrap ${
                  isActive
                    ? 'border-cyan-400 text-cyan-400 bg-cyan-950/20'
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-800 text-slate-300">
                    {tab.count}
                  </span>
                )}
                {tab.score !== undefined && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-950 text-emerald-400 font-mono border border-emerald-800">
                    {tab.score}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: FIELD EVIDENCE */}
        {activeTab === 'evidence' && (
          <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-100">Field Evidence Records</h3>
                <p className="text-xs text-slate-400">Geo-tagged photos uploaded from field inspection visits</p>
              </div>
              <button
                onClick={() => navigate('/evidence')}
                className="px-3 py-1.5 text-xs font-semibold bg-cyan-950 text-cyan-400 hover:bg-cyan-900 border border-cyan-800/60 rounded-lg transition-colors"
              >
                Upload New Evidence
              </button>
            </div>

            {field_evidence.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500">
                No field evidence photo uploads registered for this project yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {field_evidence.map((ev) => (
                  <div key={ev.id} className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-3">
                    <div className="aspect-video w-full bg-slate-900 rounded-lg overflow-hidden border border-slate-800 relative flex items-center justify-center">
                      {ev.image_url ? (
                        <img
                          src={`http://127.0.0.1:8000${ev.image_url}`}
                          alt="Field Evidence"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        <Camera className="w-8 h-8 text-slate-600" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-semibold text-slate-200">{ev.filename}</span>
                        <StatusBadge status={ev.gps_valid ? 'GPS MATCH' : 'GPS MISMATCH'} />
                      </div>
                      <p className="text-[11px] text-slate-400">{ev.description || 'No description provided.'}</p>
                    </div>

                    <div className="pt-2 border-t border-slate-800/80 text-[10px] space-y-1 text-slate-400">
                      <div className="flex justify-between">
                        <span>Distance from site:</span>
                        <span className="font-mono text-slate-200">
                          {ev.distance_from_project_meters !== null
                            ? `${ev.distance_from_project_meters}m`
                            : 'N/A'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>AI Detected Intervention:</span>
                        <span className="font-semibold text-cyan-400">
                          {ev.detected_intervention_type || 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: GPS VALIDATION */}
        {activeTab === 'gps' && (
          <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-slate-100">GPS Co-ordinate Validation</h3>
            {field_evidence.length === 0 ? (
              <div className="text-xs text-slate-500 py-6">
                No GPS coordinates available to validate against project location. Upload evidence to run validation.
              </div>
            ) : (
              <div className="space-y-3">
                {field_evidence.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-cyan-400" />
                        <span className="text-xs font-bold text-slate-200">Evidence ID #{ev.id}</span>
                        <StatusBadge status={ev.gps_valid ? 'GPS MATCH' : 'GPS MISMATCH'} />
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Target Project Co-ords: [{project.latitude || 'N/A'}, {project.longitude || 'N/A'}] | Evidence Co-ords: [{ev.latitude || 'N/A'}, {ev.longitude || 'N/A'}]
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">Validation Distance</div>
                      <div className="text-lg font-mono font-bold text-cyan-400">
                        {ev.distance_from_project_meters !== null
                          ? `${ev.distance_from_project_meters} meters`
                          : 'N/A'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: AI ANALYSIS */}
        {activeTab === 'ai' && (
          <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-slate-100">Computer Vision & AI Intervention Analysis</h3>
            {field_evidence.length === 0 ? (
              <div className="text-xs text-slate-500 py-6">
                No AI image analysis records found. Upload evidence photos for AI intervention detection.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {field_evidence.map((ev) => (
                  <div key={ev.id} className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-200">Analysis for {ev.filename}</span>
                      <StatusBadge status={ev.ai_verification_status || 'AI REVIEW'} />
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-800">
                        <div className="text-[10px] text-slate-400 uppercase">Target Intervention</div>
                        <div className="font-bold text-slate-200">{project.intervention_type}</div>
                      </div>

                      <div className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-800">
                        <div className="text-[10px] text-slate-400 uppercase">AI Classification</div>
                        <div className="font-bold text-cyan-400">{ev.detected_intervention_type || 'N/A'}</div>
                      </div>
                    </div>

                    <div className="pt-2">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-400">AI Confidence Score</span>
                        <span className="font-mono font-bold text-emerald-400">
                          {ev.ai_confidence ? `${Math.round(ev.ai_confidence * 100)}%` : 'N/A'}
                        </span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-2">
                        <div
                          className="bg-emerald-500 h-2 rounded-full"
                          style={{ width: `${(ev.ai_confidence || 0) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: SATELLITE ANALYSIS */}
        {activeTab === 'satellite' && (
          <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-100">Satellite Change Intelligence</h3>
                <p className="text-xs text-slate-400">Before vs after NDVI & water index analysis</p>
              </div>
              <button
                onClick={() => navigate('/satellite')}
                className="px-3 py-1.5 text-xs font-semibold bg-cyan-950 text-cyan-400 hover:bg-cyan-900 border border-cyan-800/60 rounded-lg transition-colors"
              >
                Run Satellite Analysis
              </button>
            </div>

            {!latest_satellite ? (
              <div className="text-xs text-slate-500 py-6 text-center">
                No satellite analysis completed for this project yet.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase">NDVI Change</div>
                    <div className="text-lg font-mono font-bold text-emerald-400 mt-1">
                      +{latest_satellite.ndvi_change}
                    </div>
                  </div>

                  <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase">Water Surface Change</div>
                    <div className="text-lg font-mono font-bold text-cyan-400 mt-1">
                      +{latest_satellite.water_change_percent}%
                    </div>
                  </div>

                  <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase">Vegetation Gain</div>
                    <div className="text-lg font-mono font-bold text-teal-400 mt-1">
                      +{latest_satellite.vegetation_change_percent}%
                    </div>
                  </div>

                  <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase">Classification</div>
                    <div className="text-xs font-bold text-slate-200 mt-1">
                      {latest_satellite.change_classification}
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                  <span>Analysis Period: {latest_satellite.before_date} to {latest_satellite.after_date}</span>
                  <span className="font-semibold text-slate-300">
                    Analyzed on {new Date(latest_satellite.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: VERIFICATION */}
        {activeTab === 'verification' && (
          <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-slate-100">Verification Intelligence Summary</h3>
            {!latest_verification ? (
              <div className="text-xs text-slate-500 py-6 text-center">
                No verification score generated yet. Navigate to Verification to calculate score.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-6 bg-slate-950/80 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div>
                    <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Fused Verification Score
                    </div>
                    <div className="text-4xl font-black text-emerald-400 mt-1">
                      {latest_verification.verification_score} <span className="text-sm font-normal text-slate-500">/ 100</span>
                    </div>
                    <div className="mt-2">
                      <StatusBadge status={latest_verification.status} />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">AI Score (30%)</div>
                      <div className="text-base font-bold text-slate-100">{latest_verification.ai_score}</div>
                    </div>

                    <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">GPS Score (25%)</div>
                      <div className="text-base font-bold text-slate-100">{latest_verification.gps_score}</div>
                    </div>

                    <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">Satellite (30%)</div>
                      <div className="text-base font-bold text-slate-100">{latest_verification.satellite_score}</div>
                    </div>

                    <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">Metadata (15%)</div>
                      <div className="text-base font-bold text-slate-100">{latest_verification.metadata_score}</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 6: ALERTS */}
        {activeTab === 'alerts' && (
          <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-slate-100">Project Risk Alerts</h3>
            {alerts.length === 0 ? (
              <div className="text-xs text-emerald-400 py-6 text-center font-medium">
                No active risk alerts reported for this project.
              </div>
            ) : (
              <div className="space-y-3">
                {alerts.map((alert) => (
                  <div key={alert.id} className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                          alert.severity === 'CRITICAL'
                            ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                            : alert.severity === 'HIGH'
                            ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                            : 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40'
                        }`}
                      >
                        {alert.severity}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {new Date(alert.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-200">{alert.title}</h4>
                    <p className="text-xs text-slate-400">{alert.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
