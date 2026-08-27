import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { watershedApi } from '../api/watershedApi';
import { Watershed } from '../types';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { EmptyState } from '../components/common/EmptyState';
import { StatusBadge } from '../components/common/StatusBadge';
import { Mountain, MapPin, Layers, Plus } from 'lucide-react';

export const Watersheds: React.FC = () => {
  const navigate = useNavigate();
  const [watersheds, setWatersheds] = useState<Watershed[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState<string>('');

  const fetchWatersheds = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await watershedApi.getWatersheds();
      setWatersheds(data);
    } catch (err: any) {
      console.error('Failed to fetch watersheds:', err);
      setError(err?.response?.data?.detail || 'Unable to load watershed records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWatersheds();
  }, []);

  const filtered = watersheds.filter(
    (w) =>
      w.name.toLowerCase().includes(search.toLowerCase()) ||
      w.watershed_code.toLowerCase().includes(search.toLowerCase()) ||
      w.district.toLowerCase().includes(search.toLowerCase()) ||
      w.state.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return <SkeletonLoader rows={5} type="table" />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={fetchWatersheds} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 bg-slate-900/80 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-100 flex items-center gap-2">
            <Mountain className="w-6 h-6 text-cyan-400" />
            Watershed Directory & Catchments
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Registered hydrological watershed units, total area coverage, and environmental health monitoring
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="text"
            placeholder="Search watershed code, district, state..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 w-64"
          />
        </div>
      </div>

      {/* Watershed Grid */}
      {filtered.length === 0 ? (
        <EmptyState title="No Watersheds Found" message="No matching watershed catchments match your criteria." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((watershed) => (
            <div
              key={watershed.id}
              onClick={() => navigate(`/watersheds/${watershed.id}`)}
              className="bg-slate-900/60 hover:bg-slate-800/40 p-5 rounded-2xl border border-slate-800 hover:border-slate-700 cursor-pointer transition-all space-y-3 group"
            >
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-950 text-cyan-300 border border-cyan-800/60 uppercase">
                  {watershed.watershed_code}
                </span>
                <StatusBadge status={watershed.status} />
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-100 group-hover:text-cyan-400 transition-colors">
                  {watershed.name}
                </h3>
                <div className="flex items-center gap-1 text-xs text-slate-400 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  <span>
                    {watershed.district}, {watershed.state}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-medium">Catchment Area</span>
                  <span className="font-bold text-slate-200">{watershed.area_sq_km} sq km</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-500 block text-[10px] uppercase font-medium">Registration</span>
                  <span className="font-medium text-slate-400">
                    {new Date(watershed.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
