import React from 'react';

export const SkeletonLoader: React.FC<{ rows?: number; type?: 'card' | 'table' | 'map' }> = ({
  rows = 4,
  type = 'card',
}) => {
  if (type === 'table') {
    return (
      <div className="w-full animate-pulse space-y-3 p-4 bg-slate-900/50 rounded-xl border border-slate-800">
        <div className="h-6 bg-slate-800 rounded w-1/4 mb-4"></div>
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-10 bg-slate-800/60 rounded w-full"></div>
        ))}
      </div>
    );
  }

  if (type === 'map') {
    return (
      <div className="w-full h-96 bg-slate-900/60 animate-pulse rounded-xl border border-slate-800 flex items-center justify-center">
        <div className="text-slate-500 text-sm font-medium">Loading Spatial Maps & Layers...</div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-32 bg-slate-900/60 rounded-xl border border-slate-800 p-4 space-y-3">
          <div className="h-4 bg-slate-800 rounded w-1/2"></div>
          <div className="h-8 bg-slate-800/80 rounded w-3/4"></div>
        </div>
      ))}
    </div>
  );
};
