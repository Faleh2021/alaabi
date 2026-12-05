import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 right-4 sm:right-auto sm:left-6 z-40 flex items-center justify-center sm:justify-start gap-2 rounded-xl bg-amber-500/15 border border-amber-500/35 px-4 py-2.5 text-xs font-semibold text-amber-200 shadow-lg"
    >
      <WifiOff className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
      <span>وضع عدم الاتصال — جميع الألعاب والتقدم محفوظة محلياً</span>
    </div>
  );
};
