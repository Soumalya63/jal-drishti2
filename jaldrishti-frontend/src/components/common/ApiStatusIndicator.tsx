import React, { useEffect, useState } from 'react';
import { checkBackendHealth } from '../../api/client';
import { Wifi, WifiOff } from 'lucide-react';

export const ApiStatusIndicator: React.FC = () => {
  const [isConnected, setIsConnected] = useState<boolean | null>(null);

  const verifyHealth = async () => {
    const status = await checkBackendHealth();
    setIsConnected(status);
  };

  useEffect(() => {
    verifyHealth();
    const interval = setInterval(verifyHealth, 10000);
    return () => clearInterval(interval);
  }, []);

  if (isConnected === null) {
    return (
      <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
        <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
        <span>Checking API...</span>
      </div>
    );
  }

  return (
    <div
      className={`flex items-center justify-between p-2.5 rounded-lg border text-xs font-medium transition-colors ${
        isConnected
          ? 'bg-emerald-950/40 text-emerald-300 border-emerald-800/40'
          : 'bg-rose-950/40 text-rose-300 border-rose-800/40'
      }`}
    >
      <div className="flex items-center gap-2">
        <span
          className={`w-2 h-2 rounded-full ${
            isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'
          }`}
        />
        <span>{isConnected ? 'API Connected' : 'API Offline'}</span>
      </div>
      {isConnected ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
    </div>
  );
};
