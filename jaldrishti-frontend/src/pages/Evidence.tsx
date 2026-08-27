import React, { useEffect, useState } from 'react';
import { projectApi } from '../api/projectApi';
import { evidenceApi } from '../api/evidenceApi';
import { Project, EvidenceResponse } from '../types';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { StatusBadge } from '../components/common/StatusBadge';
import { Camera, Upload, MapPin, Cpu, CheckCircle2, ArrowRight, Image as ImageIcon } from 'lucide-react';

export const Evidence: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [uploading, setUploading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedResult, setUploadedResult] = useState<EvidenceResponse | null>(null);
  const [evidenceList, setEvidenceList] = useState<EvidenceResponse[]>([]);
  const [loadingList, setLoadingList] = useState<boolean>(true);

  // Form State
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [file, setFile] = useState<File | null>(null);
  const [latitude, setLatitude] = useState<string>('');
  const [longitude, setLongitude] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [capturedAt, setCapturedAt] = useState<string>(new Date().toISOString().slice(0, 16));

  const fetchProjects = async () => {
    try {
      const data = await projectApi.getProjects();
      setProjects(data);
      if (data.length > 0) {
        setSelectedProjectId(data[0].id.toString());
        // Load evidence list for first project
        loadProjectEvidence(data[0].id);
      }
    } catch (err) {
      console.error('Failed to fetch projects:', err);
    } finally {
      setLoadingList(false);
    }
  };

  const loadProjectEvidence = async (projId: number) => {
    try {
      const list = await evidenceApi.getProjectEvidence(projId);
      setEvidenceList(list);
    } catch (err) {
      console.error('Failed to load project evidence list:', err);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleProjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedProjectId(val);
    if (val) {
      loadProjectEvidence(parseInt(val, 10));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId || !file) {
      setError('Please select a project and choose an image file.');
      return;
    }

    setUploading(true);
    setError(null);
    setUploadedResult(null);

    try {
      const formData = new FormData();
      formData.append('project_id', selectedProjectId);
      formData.append('file', file);
      if (latitude) formData.append('latitude', latitude);
      if (longitude) formData.append('longitude', longitude);
      if (description) formData.append('description', description);
      if (capturedAt) formData.append('captured_at', new Date(capturedAt).toISOString());

      const result = await evidenceApi.uploadEvidence(formData);
      setUploadedResult(result);
      // Refresh list
      loadProjectEvidence(parseInt(selectedProjectId, 10));
      // Reset file input
      setFile(null);
    } catch (err: any) {
      console.error('Evidence upload failed:', err);
      setError(err?.response?.data?.detail || 'Failed to upload field evidence photo.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 bg-slate-900/80 rounded-2xl border border-slate-800">
        <h1 className="text-xl font-black text-slate-100 flex items-center gap-2">
          <Camera className="w-6 h-6 text-cyan-400" />
          Field Evidence Upload & AI Vision Pipeline
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Upload geo-tagged field evidence photographs for automated GPS proximity validation & AI intervention model verification
        </p>
      </div>

      {/* Visual Workflow Stepper */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 p-4 bg-slate-900/40 rounded-xl border border-slate-800/80 text-xs">
        <div className="flex items-center gap-3 p-2.5 bg-slate-950/60 rounded-lg border border-slate-800">
          <div className="w-7 h-7 rounded-full bg-cyan-950 text-cyan-400 font-bold flex items-center justify-center shrink-0 border border-cyan-800">
            1
          </div>
          <div>
            <div className="font-bold text-slate-200 uppercase text-[10px]">Step 1</div>
            <div className="text-slate-400">Photo Upload</div>
          </div>
        </div>

        <div className="flex items-center gap-3 p-2.5 bg-slate-950/60 rounded-lg border border-slate-800">
          <div className="w-7 h-7 rounded-full bg-cyan-950 text-cyan-400 font-bold flex items-center justify-center shrink-0 border border-cyan-800">
            2
          </div>
          <div>
            <div className="font-bold text-slate-200 uppercase text-[10px]">Step 2</div>
            <div className="text-slate-400">GPS Validation</div>
          </div>
        </div>

        <div className="flex items-center gap-3 p-2.5 bg-slate-950/60 rounded-lg border border-slate-800">
          <div className="w-7 h-7 rounded-full bg-cyan-950 text-cyan-400 font-bold flex items-center justify-center shrink-0 border border-cyan-800">
            3
          </div>
          <div>
            <div className="font-bold text-slate-200 uppercase text-[10px]">Step 3</div>
            <div className="text-slate-400">AI Analysis</div>
          </div>
        </div>

        <div className="flex items-center gap-3 p-2.5 bg-slate-950/60 rounded-lg border border-slate-800">
          <div className="w-7 h-7 rounded-full bg-emerald-950 text-emerald-400 font-bold flex items-center justify-center shrink-0 border border-emerald-800">
            4
          </div>
          <div>
            <div className="font-bold text-slate-200 uppercase text-[10px]">Step 4</div>
            <div className="text-emerald-400">Evidence Fused</div>
          </div>
        </div>
      </div>

      {/* Main Grid: Upload Form + Analysis Result */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upload Form */}
        <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Upload className="w-4 h-4 text-cyan-400" />
            Upload Evidence Form
          </h3>

          {error && <ErrorMessage message={error} />}

          <form onSubmit={handleUpload} className="space-y-4 text-xs">
            {/* Project Selector */}
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Target Project *</label>
              <select
                value={selectedProjectId}
                onChange={handleProjectChange}
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
              >
                <option value="">-- Select Project --</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.project_code}) — {p.intervention_type}
                  </option>
                ))}
              </select>
            </div>

            {/* File Upload Input */}
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Evidence Photo File *</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-slate-300 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-cyan-950 file:text-cyan-400 hover:file:bg-cyan-900"
              />
            </div>

            {/* Latitude & Longitude Inputs */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Latitude (°N)</label>
                <input
                  type="number"
                  step="any"
                  placeholder="e.g. 20.5937"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Longitude (°E)</label>
                <input
                  type="number"
                  step="any"
                  placeholder="e.g. 78.9629"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Description / Notes</label>
              <textarea
                rows={2}
                placeholder="Field observations, structure condition..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
              />
            </div>

            {/* Captured Date */}
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Capture Timestamp</label>
              <input
                type="datetime-local"
                value={capturedAt}
                onChange={(e) => setCapturedAt(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <button
              type="submit"
              disabled={uploading}
              className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {uploading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Running AI Analysis & GPS Proximity Validation...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Upload & Analyze Evidence
                </>
              )}
            </button>
          </form>
        </div>

        {/* Uploaded Result Preview Card */}
        <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-emerald-400" />
            AI & GPS Analysis Results
          </h3>

          {!uploadedResult ? (
            <div className="flex flex-col items-center justify-center py-16 text-center text-slate-500 border border-dashed border-slate-800 rounded-xl">
              <ImageIcon className="w-10 h-10 mb-2 opacity-50" />
              <p className="text-xs">No recent upload analysis results to display.</p>
              <p className="text-[10px] text-slate-600 mt-1">
                Fill the form and submit to run immediate AI vision classification & GPS validation.
              </p>
            </div>
          ) : (
            <div className="p-4 bg-slate-950/80 rounded-xl border border-emerald-900/40 space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Analysis Complete
                </span>
                <StatusBadge status={uploadedResult.ai_verification_status || 'AI VERIFIED'} />
              </div>

              {/* Image display */}
              <div className="aspect-video w-full bg-slate-900 rounded-lg overflow-hidden border border-slate-800 flex items-center justify-center">
                {uploadedResult.image_url ? (
                  <img
                    src={`http://127.0.0.1:8000${uploadedResult.image_url}`}
                    alt="Uploaded Evidence"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Camera className="w-10 h-10 text-slate-600" />
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase">GPS Status</div>
                  <div className="mt-1">
                    <StatusBadge status={uploadedResult.gps_valid ? 'GPS MATCH' : 'GPS MISMATCH'} />
                  </div>
                </div>

                <div className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase">Distance From Site</div>
                  <div className="text-sm font-mono font-bold text-cyan-400 mt-1">
                    {uploadedResult.distance_from_project_meters !== null
                      ? `${uploadedResult.distance_from_project_meters}m`
                      : 'N/A'}
                  </div>
                </div>

                <div className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase">AI Detected Intervention</div>
                  <div className="text-sm font-bold text-slate-200 mt-1">
                    {uploadedResult.detected_intervention_type || 'N/A'}
                  </div>
                </div>

                <div className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase">AI Confidence</div>
                  <div className="text-sm font-mono font-bold text-emerald-400 mt-1">
                    {uploadedResult.ai_confidence ? `${Math.round(uploadedResult.ai_confidence * 100)}%` : 'N/A'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Existing Evidence List */}
      <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-4">
        <h3 className="text-base font-bold text-slate-100">
          Existing Field Evidence Records ({evidenceList.length})
        </h3>

        {loadingList ? (
          <SkeletonLoader rows={3} type="card" />
        ) : evidenceList.length === 0 ? (
          <div className="text-xs text-slate-500 py-6 text-center">
            No field evidence records found for the selected project.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {evidenceList.map((item) => (
              <div key={item.id} className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-200">{item.filename}</span>
                  <StatusBadge status={item.gps_valid ? 'GPS MATCH' : 'GPS MISMATCH'} />
                </div>
                <div className="text-[11px] text-slate-400">{item.description || 'No notes.'}</div>
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[10px]">
                  <span className="text-cyan-400 font-semibold">{item.detected_intervention_type}</span>
                  <span className="text-slate-500 font-mono">
                    {item.distance_from_project_meters}m away
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
