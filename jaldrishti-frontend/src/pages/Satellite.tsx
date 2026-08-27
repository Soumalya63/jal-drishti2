import React, { useEffect, useState } from 'react';
import { projectApi } from '../api/projectApi';
import { satelliteApi } from '../api/satelliteApi';
import { Project, SatelliteAnalysisResponse } from '../types';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { Satellite, Calendar, TrendingUp, Droplets, Info, Play } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export const SatellitePage: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loadingProjects, setLoadingProjects] = useState<boolean>(true);

  // Form inputs
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [beforeDate, setBeforeDate] = useState<string>('2023-01-15');
  const [afterDate, setAfterDate] = useState<string>('2024-06-20');
  const [ndviBefore, setNdviBefore] = useState<number>(0.25);
  const [ndviAfter, setNdviAfter] = useState<number>(0.58);
  const [waterBefore, setWaterBefore] = useState<number>(12.5);
  const [waterAfter, setWaterAfter] = useState<number>(28.4);

  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<SatelliteAnalysisResponse | null>(null);
  const [history, setHistory] = useState<SatelliteAnalysisResponse[]>([]);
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
      console.error('Failed to load projects for satellite page:', err);
    } finally {
      setLoadingProjects(false);
    }
  };

  const loadHistory = async (projId: number) => {
    try {
      const data = await satelliteApi.getProjectSatelliteHistory(projId);
      setHistory(data);
      if (data.length > 0) {
        setAnalysisResult(data[0]);
      }
    } catch (err) {
      console.error('Failed to fetch satellite history:', err);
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

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId) {
      setError('Please select a project to run satellite change analysis.');
      return;
    }

    setAnalyzing(true);
    setError(null);

    try {
      const result = await satelliteApi.analyzeProject(parseInt(selectedProjectId, 10), {
        before_date: beforeDate,
        after_date: afterDate,
        ndvi_before: Number(ndviBefore),
        ndvi_after: Number(ndviAfter),
        water_before: Number(waterBefore),
        water_after: Number(waterAfter),
      });

      setAnalysisResult(result);
      loadHistory(parseInt(selectedProjectId, 10));
    } catch (err: any) {
      console.error('Satellite analysis failed:', err);
      setError(err?.response?.data?.detail || 'Failed to process satellite change analysis.');
    } finally {
      setAnalyzing(false);
    }
  };

  // Chart data for comparison
  const comparisonChartData = analysisResult
    ? [
        { name: 'NDVI Index', Before: analysisResult.ndvi_before, After: analysisResult.ndvi_after },
        {
          name: 'Water Coverage %',
          Before: analysisResult.water_before,
          After: analysisResult.water_after,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 bg-slate-900/80 rounded-2xl border border-slate-800">
        <h1 className="text-xl font-black text-slate-100 flex items-center gap-2">
          <Satellite className="w-6 h-6 text-cyan-400" />
          Satellite Environmental Change Intelligence
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Measure pre-intervention vs post-intervention vegetation index (NDVI), surface water expansion & ecological impact classification
        </p>
      </div>

      {/* Prototype Input Disclaimer Banner */}
      <div className="p-3 bg-amber-950/30 border border-amber-800/40 rounded-xl text-amber-300 text-xs flex items-center gap-2.5">
        <Info className="w-4 h-4 shrink-0 text-amber-400" />
        <span>
          <strong>Prototype Input Mode:</strong> Satellite parameters below can be manually configured for comparative modeling prior to live Sentinel-2 / Landsat-9 API synchronization.
        </span>
      </div>

      {/* Main Grid: Form Input + Analysis Output */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Column (1 col) */}
        <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-cyan-400" />
            Analysis Parameters
          </h3>

          {error && <ErrorMessage message={error} />}

          <form onSubmit={handleAnalyze} className="space-y-4 text-xs">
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

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Before Date</label>
                <input
                  type="date"
                  value={beforeDate}
                  onChange={(e) => setBeforeDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">After Date</label>
                <input
                  type="date"
                  value={afterDate}
                  onChange={(e) => setAfterDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* NDVI inputs */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">NDVI Before (-1 to 1)</label>
                <input
                  type="number"
                  step="0.01"
                  value={ndviBefore}
                  onChange={(e) => setNdviBefore(parseFloat(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">NDVI After (-1 to 1)</label>
                <input
                  type="number"
                  step="0.01"
                  value={ndviAfter}
                  onChange={(e) => setNdviAfter(parseFloat(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* Water inputs */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Water Before (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={waterBefore}
                  onChange={(e) => setWaterBefore(parseFloat(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Water After (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={waterAfter}
                  onChange={(e) => setWaterAfter(parseFloat(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={analyzing}
              className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {analyzing ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Calculating Environmental Change...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  Run Satellite Intelligence
                </>
              )}
            </button>
          </form>
        </div>

        {/* Results Column (2 cols) */}
        <div className="lg:col-span-2 bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            Satellite Analysis Output & Impact Metrics
          </h3>

          {!analysisResult ? (
            <div className="text-center py-16 text-xs text-slate-500">
              No satellite analysis record selected. Run the form to calculate change detection.
            </div>
          ) : (
            <div className="space-y-6">
              {/* Metric Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">NDVI Delta</div>
                  <div className="text-xl font-mono font-bold text-emerald-400 mt-1">
                    +{analysisResult.ndvi_change}
                  </div>
                </div>

                <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Water Expansion</div>
                  <div className="text-xl font-mono font-bold text-cyan-400 mt-1">
                    +{analysisResult.water_change_percent}%
                  </div>
                </div>

                <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Vegetation Gain</div>
                  <div className="text-xl font-mono font-bold text-teal-400 mt-1">
                    +{analysisResult.vegetation_change_percent}%
                  </div>
                </div>

                <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold font-mono">
                    Classification
                  </div>
                  <div className="text-xs font-bold text-slate-100 mt-1.5">
                    {analysisResult.change_classification}
                  </div>
                </div>
              </div>

              {/* Before vs After Visualization Cards */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Before / After Environmental Comparison
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* BEFORE PANEL */}
                  <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-xs font-extrabold text-amber-400 uppercase">
                        BEFORE INTERVENTION ({analysisResult.before_date})
                      </span>
                    </div>

                    <div className="h-28 bg-amber-950/20 border border-amber-900/30 rounded-lg flex items-center justify-center text-center p-3">
                      <div>
                        <div className="text-xs font-bold text-amber-300">Dry / Sparse Catchment Area</div>
                        <div className="text-[10px] text-amber-400/70 mt-1">
                          NDVI: {analysisResult.ndvi_before} | Water: {analysisResult.water_before}%
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* AFTER PANEL */}
                  <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-xs font-extrabold text-emerald-400 uppercase">
                        AFTER INTERVENTION ({analysisResult.after_date})
                      </span>
                    </div>

                    <div className="h-28 bg-emerald-950/20 border border-emerald-900/30 rounded-lg flex items-center justify-center text-center p-3">
                      <div>
                        <div className="text-xs font-bold text-emerald-300">Enhanced Vegetation & Water Retention</div>
                        <div className="text-[10px] text-emerald-400/70 mt-1">
                          NDVI: {analysisResult.ndvi_after} | Water: {analysisResult.water_after}%
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bar Chart Visualization */}
              <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-800/80">
                <div className="text-xs font-bold text-slate-300 mb-3">Quantitative Delta Comparison</div>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={comparisonChartData}>
                      <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                      <YAxis stroke="#64748b" fontSize={11} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155' }} />
                      <Bar dataKey="Before" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="After" fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
