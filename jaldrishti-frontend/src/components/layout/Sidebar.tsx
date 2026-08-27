import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  MapPin,
  Mountain,
  FolderKanban,
  Camera,
  Satellite,
  ShieldCheck,
  Bell,
  Activity,
  Layers,
} from 'lucide-react';
import { ApiStatusIndicator } from '../common/ApiStatusIndicator';

const navigationItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'GIS Intelligence', path: '/gis', icon: MapPin },
  { name: 'Watersheds', path: '/watersheds', icon: Mountain },
  { name: 'Projects', path: '/projects', icon: FolderKanban },
  { name: 'Field Evidence', path: '/evidence', icon: Camera },
  { name: 'Satellite Intelligence', path: '/satellite', icon: Satellite },
  { name: 'Verification', path: '/verification', icon: ShieldCheck },
  { name: 'Alerts', path: '/alerts', icon: Bell },
];

export const Sidebar: React.FC<{ isOpen?: boolean; onClose?: () => void }> = ({ isOpen = false, onClose }) => {
  return (
    <aside
      className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}
    >
      <div className="flex flex-col h-full overflow-y-auto">
        {/* Branding Header */}
        <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-teal-400 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-cyan-950">
              <Layers className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-100 tracking-tight leading-tight">Jal Drishti</h1>
              <p className="text-[10px] text-cyan-400 font-medium tracking-wider uppercase">Watershed Command</p>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          <div className="px-3 py-1.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
            Operational Intelligence
          </div>
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-400 shadow-sm font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Footer Status Panel */}
        <div className="p-4 border-t border-slate-800/80 space-y-3 bg-slate-950/40">
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
            <span className="flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
              System Status
            </span>
            <span className="text-emerald-400 font-semibold">Operational</span>
          </div>

          <ApiStatusIndicator />
        </div>
      </div>
    </aside>
  );
};
