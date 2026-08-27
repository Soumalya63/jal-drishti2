import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapProject } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { useNavigate } from 'react-router-dom';
import { Eye, MapPin } from 'lucide-react';

interface GisMapProps {
  projects: MapProject[];
  height?: string;
  selectedProjectId?: number | null;
}

// Custom Marker Creator using L.divIcon
const createCustomMarker = (verificationStatus: string) => {
  const norm = (verificationStatus || '').toUpperCase();

  let colorClass = 'bg-emerald-500 shadow-emerald-500/50'; // Green
  if (norm === 'NEEDS_REVIEW' || norm === 'NEEDS_MONITORING' || norm === 'PENDING') {
    colorClass = 'bg-amber-400 shadow-amber-400/50'; // Yellow
  } else if (norm === 'FIELD_INSPECTION_REQUIRED' || norm === 'INSPECTION_REQUIRED' || norm === 'CRITICAL') {
    colorClass = 'bg-rose-500 shadow-rose-500/50'; // Red
  }

  return L.divIcon({
    className: 'custom-div-icon',
    html: `<div class="relative flex items-center justify-center">
      <div class="w-4 h-4 rounded-full ${colorClass} shadow-lg ring-4 ring-slate-900 border border-white animate-pulse"></div>
    </div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
};

// Component to dynamically re-center map if projects change
const MapAutoRecenter: React.FC<{ projects: MapProject[] }> = ({ projects }) => {
  const map = useMap();

  useEffect(() => {
    const validProjects = projects.filter((p) => p.latitude && p.longitude);
    if (validProjects.length > 0) {
      const bounds = L.latLngBounds(
        validProjects.map((p) => [p.latitude as number, p.longitude as number])
      );
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
    }
  }, [projects, map]);

  return null;
};

export const GisMap: React.FC<GisMapProps> = ({ projects, height = 'h-[450px]' }) => {
  const navigate = useNavigate();

  // Default center (India/Water Catchment Region if no markers)
  const defaultCenter: [number, number] = [20.5937, 78.9629];
  const validProjects = projects.filter((p) => p.latitude !== null && p.longitude !== null);

  return (
    <div className={`relative w-full ${height} rounded-xl overflow-hidden border border-slate-800 shadow-xl`}>
      <MapContainer
        center={
          validProjects.length > 0
            ? [validProjects[0].latitude!, validProjects[0].longitude!]
            : defaultCenter
        }
        zoom={6}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />

        {validProjects.map((project) => (
          <Marker
            key={project.project_id}
            position={[project.latitude!, project.longitude!]}
            icon={createCustomMarker(project.verification_status)}
          >
            <Popup className="custom-popup">
              <div className="p-1 space-y-2.5 min-w-[200px]">
                <div className="border-b border-slate-700/80 pb-1.5">
                  <div className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">
                    {project.project_type}
                  </div>
                  <h4 className="text-xs font-bold text-slate-100">{project.project_name}</h4>
                </div>

                <div className="space-y-1 text-[11px]">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Status:</span>
                    <span className="font-semibold text-slate-200">{project.status}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Risk Level:</span>
                    <span
                      className={`font-bold ${
                        project.risk_level === 'HIGH' || project.risk_level === 'CRITICAL'
                          ? 'text-rose-400'
                          : project.risk_level === 'MEDIUM'
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                      }`}
                    >
                      {project.risk_level}
                    </span>
                  </div>
                  <div className="pt-1">
                    <StatusBadge status={project.verification_status} />
                  </div>
                </div>

                <button
                  onClick={() => navigate(`/projects/${project.project_id}`)}
                  className="w-full mt-2 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs rounded-md transition-colors shadow-sm"
                >
                  <Eye className="w-3.5 h-3.5" />
                  View Project
                </button>
              </div>
            </Popup>
          </Marker>
        ))}

        {validProjects.length > 0 && <MapAutoRecenter projects={validProjects} />}
      </MapContainer>

      {/* Map Legend Overlay */}
      <div className="absolute bottom-3 left-3 z-[1000] bg-slate-900/90 backdrop-blur-md p-2.5 rounded-lg border border-slate-800 shadow-lg text-[11px]">
        <div className="font-bold text-slate-300 mb-1.5 flex items-center gap-1">
          <MapPin className="w-3 h-3 text-cyan-400" /> Legend
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
            <span className="text-slate-300">Verified</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
            <span className="text-slate-300">Needs Review</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
            <span className="text-slate-300">Field Inspection Required</span>
          </div>
        </div>
      </div>
    </div>
  );
};
