import React from 'react';

interface StatusBadgeProps {
  status: string;
  type?: 'verification' | 'health' | 'risk' | 'severity';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, type = 'verification' }) => {
  const normStatus = (status || '').toUpperCase().replace(/\s+/g, '_');

  let colorClasses = 'bg-slate-800 text-slate-300 border-slate-700';

  if (
    normStatus === 'VERIFIED' ||
    normStatus === 'HEALTHY' ||
    normStatus === 'LOW' ||
    normStatus === 'COMPLIANT' ||
    normStatus === 'ACTIVE' ||
    normStatus === 'PASSED' ||
    normStatus === 'MATCH'
  ) {
    colorClasses = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
  } else if (
    normStatus === 'NEEDS_REVIEW' ||
    normStatus === 'NEEDS_MONITORING' ||
    normStatus === 'MEDIUM' ||
    normStatus === 'PENDING' ||
    normStatus === 'REVIEW'
  ) {
    colorClasses = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
  } else if (
    normStatus === 'FIELD_INSPECTION_REQUIRED' ||
    normStatus === 'INSPECTION_REQUIRED' ||
    normStatus === 'CRITICAL' ||
    normStatus === 'HIGH' ||
    normStatus === 'MISMATCH' ||
    normStatus === 'VIOLATION'
  ) {
    colorClasses = 'bg-rose-500/10 text-rose-400 border-rose-500/30';
  }

  // Readable label
  const label = status ? status.replace(/_/g, ' ') : 'N/A';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full border ${colorClasses} uppercase tracking-wider`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
      {label}
    </span>
  );
};
