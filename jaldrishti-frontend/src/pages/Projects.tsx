import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { projectApi } from '../api/projectApi';
import { watershedApi } from '../api/watershedApi';
import { Project, Watershed } from '../types';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { EmptyState } from '../components/common/EmptyState';
import { StatusBadge } from '../components/common/StatusBadge';
import { FolderKanban, Search, Filter, Layers, ArrowRight } from 'lucide-react';

export const Projects: React.FC = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [watersheds, setWatersheds] = useState<Watershed[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedWatershed, setSelectedWatershed] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [projectList, watershedList] = await Promise.all([
        projectApi.getProjects(),
        watershedApi.getWatersheds(),
      ]);
      setProjects(projectList);
      setWatersheds(watershedList);
    } catch (err: any) {
      console.error('Failed to fetch projects:', err);
      setError(err?.response?.data?.detail || 'Unable to load project registry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const watershedMap = new Map(watersheds.map((w) => [w.id, w.name]));

  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.project_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.intervention_type.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesWatershed =
      selectedWatershed === 'ALL' || p.watershed_id.toString() === selectedWatershed;

    const matchesStatus =
      selectedStatus === 'ALL' || p.verification_status.toUpperCase() === selectedStatus.toUpperCase();

    return matchesSearch && matchesWatershed && matchesStatus;
  });

  if (loading) {
    return <SkeletonLoader rows={6} type="table" />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={fetchData} />;
  }

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="p-6 bg-slate-900/80 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-black text-slate-100 flex items-center gap-2">
              <FolderKanban className="w-6 h-6 text-teal-400" />
              Project Monitoring Registry
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Centralized register of check dams, farm ponds, gully plugs, and watershed interventions
            </p>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-800">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search project code, name, intervention..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2">
            <Layers className="w-4 h-4 text-slate-500 shrink-0" />
            <select
              value={selectedWatershed}
              onChange={(e) => setSelectedWatershed(e.target.value)}
              className="w-full bg-transparent text-xs text-slate-300 focus:outline-none"
            >
              <option value="ALL">All Watershed Catchments</option>
              {watersheds.map((w) => (
                <option key={w.id} value={w.id.toString()}>
                  {w.name} ({w.watershed_code})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2">
            <Filter className="w-4 h-4 text-slate-500 shrink-0" />
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-transparent text-xs text-slate-300 focus:outline-none"
            >
              <option value="ALL">All Verification Statuses</option>
              <option value="VERIFIED">Verified</option>
              <option value="NEEDS_REVIEW">Needs Review</option>
              <option value="FIELD_INSPECTION_REQUIRED">Inspection Required</option>
            </select>
          </div>
        </div>
      </div>

      {/* Projects Table */}
      <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-4">
        {filteredProjects.length === 0 ? (
          <EmptyState
            title="No Projects Found"
            message="No watershed intervention projects match the applied search filters."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-3">Project Code</th>
                  <th className="py-3 px-3">Project Name</th>
                  <th className="py-3 px-3">Intervention Type</th>
                  <th className="py-3 px-3">Watershed</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Verification</th>
                  <th className="py-3 px-3">Risk Level</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredProjects.map((project) => (
                  <tr
                    key={project.id}
                    onClick={() => navigate(`/projects/${project.id}`)}
                    className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-3 font-mono font-bold text-cyan-400">{project.project_code}</td>
                    <td className="py-3.5 px-3 font-bold text-slate-100">{project.name}</td>
                    <td className="py-3.5 px-3 text-slate-300">{project.intervention_type}</td>
                    <td className="py-3.5 px-3 text-slate-400">
                      {watershedMap.get(project.watershed_id) || `ID #${project.watershed_id}`}
                    </td>
                    <td className="py-3.5 px-3 text-slate-300">{project.status}</td>
                    <td className="py-3.5 px-3">
                      <StatusBadge status={project.verification_status} />
                    </td>
                    <td className="py-3.5 px-3 font-semibold">
                      <span
                        className={
                          project.risk_level === 'HIGH' || project.risk_level === 'CRITICAL'
                            ? 'text-rose-400'
                            : project.risk_level === 'MEDIUM'
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                        }
                      >
                        {project.risk_level}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <button className="text-cyan-400 hover:text-cyan-300 p-1.5 rounded-lg bg-cyan-950/40 border border-cyan-800/40">
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
