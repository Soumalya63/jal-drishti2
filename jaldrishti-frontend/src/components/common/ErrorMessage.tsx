import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorMessageProps {
  message?: string;
  onRetry?: () => void;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({
  message = 'Unable to connect to the watershed intelligence backend server.',
  onRetry,
}) => {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between p-4 bg-rose-950/30 border border-rose-800/40 rounded-xl text-rose-200 gap-4">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-rose-900/40 rounded-lg text-rose-400">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div>
          <h5 className="text-sm font-semibold text-rose-300">Backend Communication Error</h5>
          <p className="text-xs text-rose-400/80">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold bg-rose-900/50 hover:bg-rose-800/50 border border-rose-700/50 rounded-lg transition-colors text-white whitespace-nowrap"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Retry Connection
        </button>
      )}
    </div>
  );
};
