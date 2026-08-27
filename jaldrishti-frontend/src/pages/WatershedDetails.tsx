import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { watershedApi } from '../api/watershedApi';
import { projectApi } from '../api/projectApi';
import { Watershed, WatershedHealthResponse, Project } from '../types';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { StatusBadge } from '../components/common/StatusBadge';
import { Mountain, MapPin, Layers, FolderKanban, ArrowLeft, ShieldCheck, Activity } from 'lucide-react';

export const WatershedDetails: React.FC = () => {
  const { watershedId } = useParams<{ watershedId: string }>();
  const navigate = useNavigate();

  const [watershed, setWatershed] = useState<Watershed | null>(null);
  const [health, setHealth] = useState<WatershedHealthResponse | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetails = async () => {
    if (!watershedId) return;
    const id = parseInt(watershedId, 10);
    setLoading(true);
    setError(null);

    try {
      const [wsData, healthData, projectList] = await Promise.all([
        watershedApi.getWatershed(id),
        watershedApi.getWatershedHealth(id),
        projectApi.getProjects({ watershed_id: id }),
      ]);

      setWatershed(wsData);
      setHealth(healthData);
      setProjects(projectList);
    } catch (err: any) {
      console.error('Failed to fetch watershed detail:', err);
      setError(err?.response?.data?.detail || 'Unable to load watershed health details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [watershedId]);

  if (loading) {
    return <SkeletonLoader rows={4} type="card" />;
  }

  if (error || !watershed) {
    return <ErrorMessage message={error || 'Watershed not found.'} onRetry={fetchDetails} />;
  }

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        onClick={() => navigate('/watersheds')}
        className="flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Watershed Directory
      </button>

      {/* Header Banner */}
      <div className="p-6 bg-slate-900/80 rounded-2xl border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-950 text-cyan-400 border border-cyan-800">
              {watershed.watershed_code}
            </span>
            <StatusBadge status={watershed.status} />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-100">{watershed.name}</h1>
          <div className="flex items-center gap-4 text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
              {watershed.district}, {watershed.state}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-teal-400" />
              {watershed.area_sq_km} sq km Area
            </span>
          </div>
        </div>

        {/* Health Gauge Box */}
        {health && (
          <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 flex items-center gap-4 min-w-[240px]">
            <div className="w-16 h-16 rounded-full border-4 border-cyan-500/30 flex items-center justify-center bg-cyan-500/10">
              <span className="text-xl font-extrabold text-cyan-400">{health.health_score}</span>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Health Score</div>
              <div className="text-sm font-bold text-slate-100">{health.status}</div>
              <div className="text-[10px] text-slate-500">Environmental Index</div>
            </div>
          </div>
        )}
      </div>

      {/* Health Breakdown & Summary Grid */}
      {health && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Breakdown Card */}
          <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              Environmental Health Breakdown
            </h3>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Verification Score</span>
                  <span className="font-bold text-slate-200">{health.breakdown.verification_score}%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2">
                  <div
                    className="bg-emerald-500 h-2 rounded-full"
                    style={{ width: `${Math.min(100, health.breakdown.verification_score)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Satellite Impact Index</span>
                  <span className="font-bold text-slate-200">{health.breakdown.satellite_impact_score}%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2">
                  <div
                    className="bg-cyan-500 h-2 rounded-full"
                    style={{ width: `${Math.min(100, health.breakdown.satellite_impact_score)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Risk Score</span>
                  <span className="font-bold text-slate-200">{health.breakdown.risk_score}%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2">
                  <div
                    className="bg-amber-500 h-2 rounded-full"
                    style={{ width: `${Math.min(100, health.breakdown.risk_score)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Project Coverage Ratio</span>
                  <span className="font-bold text-slate-200">{health.breakdown.project_coverage_score}%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2">
                  <div
                    className="bg-teal-500 h-2 rounded-full"
                    style={{ width: `${Math.min(100, health.breakdown.project_coverage_score)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Project Statistics */}
          <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-teal-400" />
              Intervention Summary
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Total Interventions</div>
                <div className="text-2xl font-extrabold text-slate-100">{health.summary.total_projects}</div>
              </div>

              <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800">
                <div className="text-[10px] text-emerald-400 uppercase font-semibold">Verified Projects</div>
                <div className="text-2xl font-extrabold text-emerald-400">{health.summary.verified_projects}</div>
              </div>

              <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800">
                <div className="text-[10px] text-amber-400 uppercase font-semibold">Medium Risk Projects</div>
                <div className="text-2xl font-extrabold text-amber-400">{health.summary.medium_risk_projects}</div>
              </div>

              <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800">
                <div className="text-[10px] text-rose-400 uppercase font-semibold">High Risk Projects</div>
                <div className="text-2xl font-extrabold text-rose-400">{health.summary.high_risk_projects}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Associated Projects Table */}
      <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-4">
        <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-cyan-400" />
          Projects in {watershed.name} ({projects.length})
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-2.5 px-3">Project Code</th>
                <th className="py-2.5 px-3">Project Name</th>
                <th className="py-2.5 px-3">Intervention Type</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Verification</th>
                <th className="py-2.5 px-3">Risk Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {projects.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-500">
                    No projects registered in this watershed catchment yet.
                  </td>
                </tr>
              ) : (
                projects.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => navigate(`/projects/${p.id}`)}
                    className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-3 font-mono font-bold text-cyan-400">{p.project_code}</td>
                    <td className="py-3 px-3 font-bold text-slate-200">{p.name}</td>
                    <td className="py-3 px-3 text-slate-400">{p.intervention_type}</td>
                    <td className="py-3 px-3 text-slate-300">{p.status}</td>
                    <td className="py-3 px-3">
                      <StatusBadge status={p.verification_status} />
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`font-semibold ${
                          p.risk_level === 'HIGH' || p.risk_level === 'CRITICAL'
                            ? 'text-rose-400'
                            : p.risk_level === 'MEDIUM'
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                        }`}
                      >
                        {p.risk_level}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
