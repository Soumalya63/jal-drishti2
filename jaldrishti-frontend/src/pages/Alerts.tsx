import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { alertApi } from '../api/alertApi';
import { AlertResponse } from '../types';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { EmptyState } from '../components/common/EmptyState';
import { Bell, Siren, AlertTriangle, Info, CheckCircle2, Filter, Eye } from 'lucide-react';

export const AlertsPage: React.FC = () => {
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState<AlertResponse[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [unresolvedOnly, setUnresolvedOnly] = useState<boolean>(true);
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');

  const fetchAlerts = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await alertApi.getAlerts(unresolvedOnly);
      setAlerts(data);
    } catch (err: any) {
      console.error('Failed to fetch alerts:', err);
      setError(err?.response?.data?.detail || 'Unable to load risk alerts feed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, [unresolvedOnly]);

  const handleResolve = async (alertId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await alertApi.resolveAlert(alertId);
      // Refresh alert list
      fetchAlerts();
    } catch (err) {
      console.error('Failed to resolve alert:', err);
    }
  };

  const filteredAlerts = alerts.filter((a) => {
    if (severityFilter === 'ALL') return true;
    return a.severity.toUpperCase() === severityFilter.toUpperCase();
  });

  if (loading) {
    return <SkeletonLoader rows={5} type="table" />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={fetchAlerts} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 bg-slate-900/80 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-100 flex items-center gap-2">
            <Bell className="w-6 h-6 text-rose-400" />
            Risk Alerts & Geospatial Anomalies
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Automated notifications for low verification scores, GPS mismatches, and environmental non-compliance
          </p>
        </div>

        {/* Filter Bar */}
        <div className="flex items-center gap-3">
          {/* Resolved/Active Toggle */}
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl p-1 text-xs">
            <button
              onClick={() => setUnresolvedOnly(true)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                unresolvedOnly ? 'bg-rose-500/20 text-rose-300 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Active Alerts
            </button>
            <button
              onClick={() => setUnresolvedOnly(false)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                !unresolvedOnly ? 'bg-cyan-500/20 text-cyan-300 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All Alerts
            </button>
          </div>

          {/* Severity Dropdown */}
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="bg-transparent text-slate-300 focus:outline-none"
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Alert Feed */}
      <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-4">
        {filteredAlerts.length === 0 ? (
          <EmptyState title="No Alerts Found" message="There are currently no risk alerts matching your filter." />
        ) : (
          <div className="space-y-3">
            {filteredAlerts.map((alert) => {
              const isCritical = alert.severity === 'CRITICAL';
              const isHigh = alert.severity === 'HIGH';

              return (
                <div
                  key={alert.id}
                  onClick={() => navigate(`/projects/${alert.project_id}`)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                    isCritical
                      ? 'bg-rose-950/20 border-rose-800/50 hover:border-rose-700'
                      : isHigh
                      ? 'bg-amber-950/20 border-amber-800/50 hover:border-amber-700'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-2.5 rounded-lg shrink-0 mt-0.5 ${
                        isCritical
                          ? 'bg-rose-900/40 text-rose-400 animate-pulse'
                          : isHigh
                          ? 'bg-amber-900/40 text-amber-400'
                          : 'bg-cyan-900/40 text-cyan-400'
                      }`}
                    >
                      {isCritical ? (
                        <Siren className="w-5 h-5" />
                      ) : isHigh ? (
                        <AlertTriangle className="w-5 h-5" />
                      ) : (
                        <Info className="w-5 h-5" />
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                            isCritical
                              ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                              : isHigh
                              ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                              : 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40'
                          }`}
                        >
                          {alert.severity}
                        </span>

                        <span className="text-xs font-mono text-cyan-400">
                          Project #{alert.project_id}
                        </span>

                        <span className="text-[10px] text-slate-500">
                          {new Date(alert.created_at).toLocaleString()}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-slate-100">{alert.title}</h4>
                      <p className="text-xs text-slate-400 leading-relaxed max-w-3xl">{alert.message}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {!alert.is_resolved && (
                      <button
                        onClick={(e) => handleResolve(alert.id, e)}
                        className="px-3 py-1.5 text-xs font-semibold bg-emerald-950 text-emerald-400 hover:bg-emerald-900 border border-emerald-800/60 rounded-lg transition-colors flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Resolve Alert
                      </button>
                    )}

                    <button
                      onClick={() => navigate(`/projects/${alert.project_id}`)}
                      className="px-3 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View Project
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
