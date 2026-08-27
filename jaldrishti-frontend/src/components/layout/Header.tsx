import React from 'react';
import { useLocation } from 'react-router-dom';
import { Search, Bell, User, Menu, Shield } from 'lucide-react';

interface HeaderProps {
  onMenuClick?: () => void;
}

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard — Watershed Intelligence Command Center',
  '/gis': 'GIS Intelligence & Spatial Monitoring',
  '/watersheds': 'Watershed Interventions & Catchment Directory',
  '/projects': 'Project Registry & Monitoring',
  '/evidence': 'Field Evidence & AI Image Analysis',
  '/satellite': 'Satellite Change Intelligence & NDVI',
  '/verification': 'Evidence Fusion & Verification Scoring',
  '/alerts': 'Risk Alerts & System Notifications',
};

export const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const location = useLocation();

  // Find matching title or default
  const title =
    pageTitles[location.pathname] ||
    (location.pathname.startsWith('/projects/')
      ? 'Project Intelligence Overview'
      : location.pathname.startsWith('/watersheds/')
      ? 'Watershed Intelligence Details'
      : 'Jal Drishti Command Center');

  return (
    <header className="h-16 bg-slate-900/80 backdrop-blur border-b border-slate-800 px-4 lg:px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 text-slate-400 hover:text-white rounded-lg bg-slate-800/60"
          aria-label="Toggle Menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-sm lg:text-base font-bold text-slate-100 tracking-tight">{title}</h2>
          <p className="text-[11px] text-slate-400 hidden sm:block">
            MoJS / Central Watershed Monitoring Framework
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Global Search */}
        <div className="relative hidden md:block w-64">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search watershed, project code..."
            className="w-full bg-slate-950/70 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
          />
        </div>

        {/* Notifications Button */}
        <button
          className="p-2 text-slate-400 hover:text-cyan-400 hover:bg-slate-800/60 rounded-lg relative transition-colors"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
        </button>

        {/* User Badge */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
          <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-cyan-400">
            <User className="w-4 h-4" />
          </div>
          <div className="hidden xl:block text-left">
            <div className="text-xs font-semibold text-slate-200 flex items-center gap-1">
              Officer Inspection
              <Shield className="w-3 h-3 text-cyan-400" />
            </div>
            <div className="text-[10px] text-slate-500">Government Monitor</div>
          </div>
        </div>
      </div>
    </header>
  );
};
