import React, { useEffect, useState } from 'react';
import { dashboardApi } from '../api/dashboardApi';
import { watershedApi } from '../api/watershedApi';
import { MapProject, Watershed } from '../types';
import { GisMap } from '../components/map/GisMap';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { Search, Filter, Layers, CheckCircle2, AlertTriangle, ShieldAlert } from 'lucide-react';

export const GIS: React.FC = () => {
  const [projects, setProjects] = useState<MapProject[]>([]);
  const [watersheds, setWatersheds] = useState<Watershed[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [riskFilter, setRiskFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [watershedFilter, setWatershedFilter] = useState<string>('ALL');

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [overviewData, watershedList] = await Promise.all([
        dashboardApi.getOverview(),
        watershedApi.getWatersheds(),
      ]);
      setProjects(overviewData.map_projects || []);
      setWatersheds(watershedList || []);
    } catch (err: any) {
      console.error('Failed to load GIS data:', err);
      setError(err?.response?.data?.detail || 'Unable to fetch spatial project dataset.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter projects based on user input
  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      p.project_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.project_type.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'ALL' || p.verification_status.toUpperCase() === statusFilter.toUpperCase();

    const matchesRisk = riskFilter === 'ALL' || p.risk_level.toUpperCase() === riskFilter.toUpperCase();

    const matchesType = typeFilter === 'ALL' || p.project_type.toUpperCase() === typeFilter.toUpperCase();

    const matchesWatershed =
      watershedFilter === 'ALL' || p.watershed_id.toString() === watershedFilter;

    return matchesSearch && matchesStatus && matchesRisk && matchesType && matchesWatershed;
  });

  // Calculate Map Intelligence metrics
  const totalOnMap = filteredProjects.length;
  const verifiedCount = filteredProjects.filter((p) => p.verification_status === 'VERIFIED').length;
  const atRiskCount = filteredProjects.filter(
    (p) => p.risk_level === 'HIGH' || p.risk_level === 'CRITICAL'
  ).length;
  const inspectionRequiredCount = filteredProjects.filter(
    (p) => p.verification_status === 'FIELD_INSPECTION_REQUIRED'
  ).length;

  if (loading) {
    return <SkeletonLoader type="map" />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={fetchData} />;
  }

  // Unique project types
  const projectTypes = Array.from(new Set(projects.map((p) => p.project_type))).filter(Boolean);

  return (
    <div className="space-y-4">
      {/* Header & Filter Controls Bar */}
      <div className="p-4 bg-slate-900/80 rounded-2xl border border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Layers className="w-5 h-5 text-cyan-400" />
              GIS Spatial Intelligence Command
            </h1>
            <p className="text-xs text-slate-400">
              Interactive spatial monitoring & verification status across all watershed catchments
            </p>
          </div>
        </div>

        {/* Filter Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2.5 pt-2 border-t border-slate-800/80">
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search map..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* Verification Status Filter */}
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1">
            <Filter className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-transparent text-xs text-slate-300 focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="VERIFIED">Verified</option>
              <option value="NEEDS_REVIEW">Needs Review</option>
              <option value="FIELD_INSPECTION_REQUIRED">Inspection Required</option>
            </select>
          </div>

          {/* Risk Level Filter */}
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1">
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="w-full bg-transparent text-xs text-slate-300 focus:outline-none"
            >
              <option value="ALL">All Risk Levels</option>
              <option value="LOW">Low Risk</option>
              <option value="MEDIUM">Medium Risk</option>
              <option value="HIGH">High Risk</option>
              <option value="CRITICAL">Critical Risk</option>
            </select>
          </div>

          {/* Intervention Type Filter */}
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full bg-transparent text-xs text-slate-300 focus:outline-none"
            >
              <option value="ALL">All Interventions</option>
              {projectTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Watershed Filter */}
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1">
            <select
              value={watershedFilter}
              onChange={(e) => setWatershedFilter(e.target.value)}
              className="w-full bg-transparent text-xs text-slate-300 focus:outline-none"
            >
              <option value="ALL">All Watersheds</option>
              {watersheds.map((w) => (
                <option key={w.id} value={w.id.toString()}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Grid: Interactive Map + Right-Side Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Map Container (3 cols) */}
        <div className="lg:col-span-3">
          <GisMap projects={filteredProjects} height="h-[600px]" />
        </div>

        {/* Right Panel: Map Intelligence Summary (1 col) */}
        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider text-cyan-400">
              Map Intelligence
            </h3>
            <p className="text-[11px] text-slate-400">Filtered geospatial statistics</p>
          </div>

          <div className="space-y-3">
            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center justify-between">
              <div>
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Total Projects</div>
                <div className="text-xl font-extrabold text-slate-100">{totalOnMap}</div>
              </div>
              <Layers className="w-5 h-5 text-cyan-400" />
            </div>

            <div className="p-3 bg-slate-950/60 rounded-xl border border-emerald-900/40 flex items-center justify-between">
              <div>
                <div className="text-[10px] text-emerald-400 uppercase font-semibold">Verified</div>
                <div className="text-xl font-extrabold text-emerald-400">{verifiedCount}</div>
              </div>
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            </div>

            <div className="p-3 bg-slate-950/60 rounded-xl border border-amber-900/40 flex items-center justify-between">
              <div>
                <div className="text-[10px] text-amber-400 uppercase font-semibold">At Risk</div>
                <div className="text-xl font-extrabold text-amber-400">{atRiskCount}</div>
              </div>
              <AlertTriangle className="w-5 h-5 text-amber-400" />
            </div>

            <div className="p-3 bg-slate-950/60 rounded-xl border border-rose-900/40 flex items-center justify-between">
              <div>
                <div className="text-[10px] text-rose-400 uppercase font-semibold">Inspection Required</div>
                <div className="text-xl font-extrabold text-rose-400">{inspectionRequiredCount}</div>
              </div>
              <ShieldAlert className="w-5 h-5 text-rose-400" />
            </div>
          </div>

          {/* Quick List of Filtered Projects */}
          <div className="pt-3 border-t border-slate-800 space-y-2">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Visible Pins ({filteredProjects.length})
            </div>
            <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
              {filteredProjects.length === 0 ? (
                <div className="text-xs text-slate-500 py-3">No matching spatial records.</div>
              ) : (
                filteredProjects.map((p) => (
                  <div
                    key={p.project_id}
                    className="p-2 bg-slate-950/40 rounded-lg border border-slate-800 hover:border-cyan-500/50 text-xs transition-colors"
                  >
                    <div className="font-bold text-slate-200 truncate">{p.project_name}</div>
                    <div className="text-[10px] text-slate-400 flex items-center justify-between mt-1">
                      <span>{p.project_type}</span>
                      <span
                        className={`font-semibold ${
                          p.verification_status === 'VERIFIED'
                            ? 'text-emerald-400'
                            : p.verification_status === 'NEEDS_REVIEW'
                            ? 'text-amber-400'
                            : 'text-rose-400'
                        }`}
                      >
                        {p.verification_status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
