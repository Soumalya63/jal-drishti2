import React, { useEffect, useState } from 'react';
import { projectApi } from '../api/projectApi';
import { verificationApi } from '../api/verificationApi';
import { Project, VerificationResponse } from '../types';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { StatusBadge } from '../components/common/StatusBadge';
import { ShieldCheck, Play, History, Cpu, MapPin, Satellite, FileText, CheckCircle2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export const VerificationPage: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [ndviChange, setNdviChange] = useState<string>('');
  const [waterChangePercent, setWaterChangePercent] = useState<string>('');

  const [verifying, setVerifying] = useState<boolean>(false);
  const [result, setResult] = useState<VerificationResponse | null>(null);
  const [history, setHistory] = useState<VerificationResponse[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fetchProjects = async () => {
    try {
      const data = await projectApi.getProjects();
      setProjects(data);
      if (data.length > 0) {
        setSelectedProjectId(data[0].id.toString());
        loadHistory(data[0].id);
      }
    } catch (err) {
      console.error('Failed to load projects for verification:', err);
    }
  };

  const loadHistory = async (projId: number) => {
    try {
      const hist = await verificationApi.getVerificationHistory(projId);
      setHistory(hist);
      if (hist.length > 0) {
        setResult(hist[0]);
      }
    } catch (err) {
      console.error('Failed to load verification history:', err);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleProjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedProjectId(val);
    if (val) {
      loadHistory(parseInt(val, 10));
    }
  };

  const handleRunVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId) {
      setError('Please select a project to verify.');
      return;
    }

    setVerifying(true);
    setError(null);

    try {
      const ndvi = ndviChange !== '' ? parseFloat(ndviChange) : undefined;
      const water = waterChangePercent !== '' ? parseFloat(waterChangePercent) : undefined;

      const res = await verificationApi.verifyProject(parseInt(selectedProjectId, 10), ndvi, water);
      setResult(res);
      loadHistory(parseInt(selectedProjectId, 10));
    } catch (err: any) {
      console.error('Verification failed:', err);
      setError(err?.response?.data?.detail || 'Failed to execute multi-source evidence fusion engine.');
    } finally {
      setVerifying(false);
    }
  };

  // Timeline history chart data
  const historyChartData = [...history].reverse().map((h) => ({
    date: new Date(h.created_at).toLocaleDateString(),
    score: h.verification_score,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 bg-slate-900/80 rounded-2xl border border-slate-800">
        <h1 className="text-xl font-black text-slate-100 flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-cyan-400" />
          Multi-Source Evidence Fusion & Verification Engine
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Combines independent evidence sources (AI Computer Vision, GPS Proximity, Satellite Change, Metadata) into a unified credibility score
        </p>
      </div>

      {/* Main Grid: Control Box + Main Score Display */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Run Form (1 col) */}
        <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Play className="w-4 h-4 text-cyan-400" />
            Trigger Verification
          </h3>

          {error && <ErrorMessage message={error} />}

          <form onSubmit={handleRunVerification} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Target Project *</label>
              <select
                value={selectedProjectId}
                onChange={handleProjectChange}
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.project_code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">NDVI Change Delta (Optional)</label>
              <input
                type="number"
                step="0.01"
                placeholder="e.g. 0.33"
                value={ndviChange}
                onChange={(e) => setNdviChange(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Water Change % (Optional)</label>
              <input
                type="number"
                step="0.1"
                placeholder="e.g. 15.9"
                value={waterChangePercent}
                onChange={(e) => setWaterChangePercent(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <button
              type="submit"
              disabled={verifying}
              className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {verifying ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Running Fusion Engine...
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  Calculate Verification Score
                </>
              )}
            </button>
          </form>
        </div>

        {/* Verification Result Display (2 cols) */}
        <div className="lg:col-span-2 bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-slate-100">Verification Result & Weight Breakdown</h3>

          {!result ? (
            <div className="text-center py-16 text-xs text-slate-500">
              Select a project and click "Calculate Verification Score" to run evidence fusion.
            </div>
          ) : (
            <div className="space-y-6">
              {/* Score Hero Card */}
              <div className="p-6 bg-slate-950/80 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Overall Verification Score
                  </div>
                  <div className="text-5xl font-black text-emerald-400 mt-2">
                    {result.verification_score}{' '}
                    <span className="text-sm font-normal text-slate-500">/ 100</span>
                  </div>
                  <div className="mt-3">
                    <StatusBadge status={result.status} />
                  </div>
                </div>

                <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 max-w-xs text-xs text-slate-400 leading-relaxed">
                  <p className="font-semibold text-slate-200 mb-1">Evidence Fusion Methodology</p>
                  "The verification score is generated by combining multiple independent evidence sources using weighted algorithmic scoring."
                </div>
              </div>

              {/* 4 Component Score Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                {/* AI */}
                <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800 space-y-1">
                  <div className="flex items-center gap-1.5 text-slate-400 font-semibold text-[11px]">
                    <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                    AI Score (30%)
                  </div>
                  <div className="text-xl font-bold font-mono text-slate-100">{result.ai_score}</div>
                  <div className="text-[10px] text-slate-500">Computer Vision</div>
                </div>

                {/* GPS */}
                <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800 space-y-1">
                  <div className="flex items-center gap-1.5 text-slate-400 font-semibold text-[11px]">
                    <MapPin className="w-3.5 h-3.5 text-teal-400" />
                    GPS Score (25%)
                  </div>
                  <div className="text-xl font-bold font-mono text-slate-100">{result.gps_score}</div>
                  <div className="text-[10px] text-slate-500">Proximity Match</div>
                </div>

                {/* Satellite */}
                <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800 space-y-1">
                  <div className="flex items-center gap-1.5 text-slate-400 font-semibold text-[11px]">
                    <Satellite className="w-3.5 h-3.5 text-emerald-400" />
                    Satellite (30%)
                  </div>
                  <div className="text-xl font-bold font-mono text-slate-100">{result.satellite_score}</div>
                  <div className="text-[10px] text-slate-500">NDVI & Water</div>
                </div>

                {/* Metadata */}
                <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800 space-y-1">
                  <div className="flex items-center gap-1.5 text-slate-400 font-semibold text-[11px]">
                    <FileText className="w-3.5 h-3.5 text-amber-400" />
                    Metadata (15%)
                  </div>
                  <div className="text-xl font-bold font-mono text-slate-100">{result.metadata_score}</div>
                  <div className="text-[10px] text-slate-500">Timestamps & Log</div>
                </div>
              </div>

              {/* Status Threshold Scale Explanation */}
              <div className="p-3.5 bg-slate-950/40 rounded-xl border border-slate-800/80 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="font-semibold text-slate-300">Verification Scale & Decision Thresholds:</div>
                <div className="flex items-center gap-4 text-[11px]">
                  <span className="text-emerald-400 font-bold">≥80 → VERIFIED</span>
                  <span className="text-amber-400 font-bold">50–79 → NEEDS REVIEW</span>
                  <span className="text-rose-400 font-bold">&lt;50 → INSPECTION REQUIRED</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Verification History Timeline & Chart */}
      <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-4">
        <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <History className="w-4 h-4 text-cyan-400" />
          Verification Audit History Timeline
        </h3>

        {history.length === 0 ? (
          <div className="text-xs text-slate-500 py-6 text-center">
            No historical verification records found for this project.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Timeline List (2 cols) */}
            <div className="lg:col-span-2 overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Verification Score</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">AI</th>
                    <th className="py-2.5 px-3">GPS</th>
                    <th className="py-2.5 px-3">Satellite</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {history.map((h) => (
                    <tr key={h.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-3 font-medium text-slate-300">
                        {new Date(h.created_at).toLocaleString()}
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-cyan-400">
                        {h.verification_score} / 100
                      </td>
                      <td className="py-3 px-3">
                        <StatusBadge status={h.status} />
                      </td>
                      <td className="py-3 px-3 text-slate-400">{h.ai_score}</td>
                      <td className="py-3 px-3 text-slate-400">{h.gps_score}</td>
                      <td className="py-3 px-3 text-slate-400">{h.satellite_score}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Score Trend Line Chart (1 col) */}
            <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 flex flex-col justify-between">
              <div className="text-xs font-bold text-slate-300 mb-2">Score Trajectory</div>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={historyChartData}>
                    <XAxis dataKey="date" stroke="#64748b" fontSize={10} />
                    <YAxis domain={[0, 100]} stroke="#64748b" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155' }} />
                    <Line type="monotone" dataKey="score" stroke="#06b6d4" strokeWidth={2} dot={{ fill: '#06b6d4' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
