import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardApi } from '../api/dashboardApi';
import { DashboardOverviewResponse } from '../types';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { StatusBadge } from '../components/common/StatusBadge';
import { GisMap } from '../components/map/GisMap';
import {
  Mountain,
  FolderKanban,
  CheckCircle2,
  AlertTriangle,
  Bell,
  Siren,
  ArrowRight,
  TrendingUp,
  Activity,
  ShieldCheck,
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardOverviewResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOverview = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await dashboardApi.getOverview();
      setData(result);
    } catch (err: any) {
      console.error('Failed to fetch dashboard overview:', err);
      setError(err?.response?.data?.detail || 'Unable to load watershed intelligence dashboard overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonLoader rows={6} type="card" />
        <SkeletonLoader type="map" />
      </div>
    );
  }

  if (error || !data) {
    return <ErrorMessage message={error || 'Failed to load data.'} onRetry={fetchOverview} />;
  }

  const { kpis, priority_projects, recent_alerts, watershed_health_summary, map_projects } = data;

  // Donut chart data for watershed health
  const healthChartData = [
    { name: 'Healthy', value: watershed_health_summary?.healthy || 0, color: '#10b981' },
    { name: 'Needs Monitoring', value: watershed_health_summary?.needs_monitoring || 0, color: '#f59e0b' },
    { name: 'Critical', value: watershed_health_summary?.critical || 0, color: '#ef4444' },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-6 bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 rounded-2xl border border-slate-800/80 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-full bg-cyan-500/5 blur-3xl rounded-full pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 uppercase tracking-widest">
                Government Geospatial Command Center
              </span>
            </div>
            <h1 className="text-xl lg:text-2xl font-black text-slate-100 tracking-tight">
              JAL DRISHTI — Watershed Intelligence Command Center
            </h1>
            <p className="text-xs lg:text-sm text-slate-400 mt-1 max-w-2xl">
              Monitor interventions, verify field evidence, and measure environmental impact through satellite change detection and AI analysis.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/gis')}
              className="flex items-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-xl transition-all shadow-lg shadow-cyan-950/50"
            >
              <Activity className="w-4 h-4" />
              Launch GIS Command
            </button>
          </div>
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* KPI 1 */}
        <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-medium uppercase tracking-wider">Total Watersheds</span>
            <Mountain className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-extrabold text-slate-100">{kpis.total_watersheds}</div>
          <div className="text-[10px] text-slate-500 mt-1">Monitored Zones</div>
        </div>

        {/* KPI 2 */}
        <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-medium uppercase tracking-wider">Total Projects</span>
            <FolderKanban className="w-4 h-4 text-teal-400" />
          </div>
          <div className="text-2xl font-extrabold text-slate-100">{kpis.total_projects}</div>
          <div className="text-[10px] text-slate-500 mt-1">Active Interventions</div>
        </div>

        {/* KPI 3 */}
        <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-medium uppercase tracking-wider">Verified Projects</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-400">{kpis.verified_projects}</div>
          <div className="text-[10px] text-emerald-500/70 mt-1">High Credibility</div>
        </div>

        {/* KPI 4 */}
        <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-medium uppercase tracking-wider">Needing Attention</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-extrabold text-amber-400">{kpis.projects_needing_attention}</div>
          <div className="text-[10px] text-amber-500/70 mt-1">Requires Review</div>
        </div>

        {/* KPI 5 */}
        <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-medium uppercase tracking-wider">Active Alerts</span>
            <Bell className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-extrabold text-rose-400">{kpis.active_alerts}</div>
          <div className="text-[10px] text-rose-500/70 mt-1">Unresolved Flags</div>
        </div>

        {/* KPI 6 */}
        <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-medium uppercase tracking-wider">Critical Alerts</span>
            <Siren className="w-4 h-4 text-rose-500 animate-pulse" />
          </div>
          <div className="text-2xl font-extrabold text-rose-500">{kpis.critical_alerts}</div>
          <div className="text-[10px] text-rose-600/70 mt-1">Immediate Action</div>
        </div>
      </div>

      {/* Main Grid: Priority Projects & Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Priority Projects (2 cols) */}
        <div className="lg:col-span-2 bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                Priority Projects
              </h3>
              <p className="text-xs text-slate-400">Interventions requiring government review or inspection</p>
            </div>
            <button
              onClick={() => navigate('/projects')}
              className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="py-2.5 px-3">Project</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Verification Score</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {priority_projects.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-slate-500">
                      No priority projects currently flagged for review.
                    </td>
                  </tr>
                ) : (
                  priority_projects.map((project) => (
                    <tr
                      key={project.project_id}
                      onClick={() => navigate(`/projects/${project.project_id}`)}
                      className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-200">{project.project_name}</div>
                        <div className="text-[10px] text-slate-500">ID #{project.project_id}</div>
                      </td>
                      <td className="py-3 px-3 text-slate-400 font-medium">{project.project_type}</td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-mono font-bold ${
                              project.verification_score >= 80
                                ? 'text-emerald-400'
                                : project.verification_score >= 50
                                ? 'text-amber-400'
                                : 'text-rose-400'
                            }`}
                          >
                            {project.verification_score} / 100
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <StatusBadge status={project.verification_status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Alerts (1 col) */}
        <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Bell className="w-4 h-4 text-rose-400" />
              Recent Alerts
            </h3>
            <button
              onClick={() => navigate('/alerts')}
              className="text-xs font-semibold text-cyan-400 hover:text-cyan-300"
            >
              All Alerts
            </button>
          </div>

          <div className="space-y-3">
            {recent_alerts.length === 0 ? (
              <div className="text-xs text-slate-500 py-6 text-center">No active alerts present.</div>
            ) : (
              recent_alerts.slice(0, 4).map((alert) => (
                <div
                  key={alert.alert_id}
                  onClick={() => navigate(`/projects/${alert.project_id}`)}
                  className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 hover:border-slate-700 cursor-pointer transition-colors space-y-1.5"
                >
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
                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{alert.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Watershed Health & GIS Map Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Watershed Health (1 col) */}
        <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              Watershed Health
            </h3>
            <p className="text-xs text-slate-400">Environmental health status summary</p>
          </div>

          <div className="h-44 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={healthChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {healthChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend Counters */}
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="p-2 bg-slate-950/60 rounded-lg border border-slate-800">
              <div className="font-bold text-emerald-400">{watershed_health_summary?.healthy || 0}</div>
              <div className="text-[10px] text-slate-400">Healthy</div>
            </div>
            <div className="p-2 bg-slate-950/60 rounded-lg border border-slate-800">
              <div className="font-bold text-amber-400">{watershed_health_summary?.needs_monitoring || 0}</div>
              <div className="text-[10px] text-slate-400">Monitoring</div>
            </div>
            <div className="p-2 bg-slate-950/60 rounded-lg border border-slate-800">
              <div className="font-bold text-rose-400">{watershed_health_summary?.critical || 0}</div>
              <div className="text-[10px] text-slate-400">Critical</div>
            </div>
          </div>

          {/* Watershed Health List */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Monitored Watersheds
            </div>
            {watershed_health_summary?.watersheds?.slice(0, 3).map((w) => (
              <div
                key={w.watershed_id}
                onClick={() => navigate(`/watersheds/${w.watershed_id}`)}
                className="flex items-center justify-between p-2 bg-slate-950/40 rounded-lg border border-slate-800/80 hover:border-slate-700 cursor-pointer text-xs"
              >
                <span className="font-medium text-slate-200">{w.watershed_name}</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-cyan-400">{w.health_score}/100</span>
                  <StatusBadge status={w.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* GIS Mini Map (2 cols) */}
        <div className="lg:col-span-2 bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
                GIS Spatial Command Map
              </h3>
              <p className="text-xs text-slate-400">Geo-tagged intervention markers & verification status</p>
            </div>
            <button
              onClick={() => navigate('/gis')}
              className="text-xs font-semibold text-cyan-400 hover:text-cyan-300"
            >
              Full Interactive GIS
            </button>
          </div>

          <GisMap projects={map_projects} height="h-[380px]" />
        </div>
      </div>
    </div>
  );
};
