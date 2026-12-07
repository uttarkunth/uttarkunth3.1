'use client';

import React from 'react';
import { CheckCircle2, Cloud, AlertCircle, Loader2 } from 'lucide-react';

export type DraftSaveStatus = 'idle' | 'saving' | 'saved' | 'local-only' | 'error';

interface ListingSaveIndicatorProps {
  status: DraftSaveStatus;
  lastSavedAt?: string | null;
}

export function ListingSaveIndicator({
  status,
  lastSavedAt,
}: ListingSaveIndicatorProps) {
  const formattedTime = React.useMemo(() => {
    if (!lastSavedAt) return null;
    try {
      const date = new Date(lastSavedAt);
      if (isNaN(date.getTime())) return null;
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return null;
    }
  }, [lastSavedAt]);

  if (status === 'saving') {
    return (
      <span
        data-testid="studio-save-indicator"
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F5F0E6] border border-[#D9CCB8] text-[11px] font-medium text-[#5C5449]"
      >
        <Loader2 className="w-3.5 h-3.5 text-[#C55B23] animate-spin" />
        <span>Saving draft...</span>
      </span>
    );
  }

  if (status === 'error') {
    return (
      <span
        data-testid="studio-save-indicator"
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FCECE8] border border-[#9E3B24]/30 text-[11px] font-medium text-[#9E3B24]"
      >
        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        <span>Saved locally • retrying sync</span>
      </span>
    );
  }

  if (status === 'local-only') {
    return (
      <span
        data-testid="studio-save-indicator"
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F5F0E6] border border-[#D9CCB8] text-[11px] font-medium text-[#263D32]"
      >
        <Cloud className="w-3.5 h-3.5 text-[#263D32]" />
        <span>Draft protected{formattedTime ? ` • ${formattedTime}` : ''}</span>
      </span>
    );
  }

  if (status === 'saved' || formattedTime) {
    return (
      <span
        data-testid="studio-save-indicator"
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#E7F3EC] border border-[#1F6A43]/25 text-[11px] font-semibold text-[#1F6A43]"
      >
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>Draft saved{formattedTime ? ` • ${formattedTime}` : ''}</span>
      </span>
    );
  }

  return (
    <span
      data-testid="studio-save-indicator"
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F5F0E6] border border-[#D9CCB8] text-[11px] font-medium text-[#5C5449]"
    >
      <Cloud className="w-3.5 h-3.5 text-[#263D32]" />
      <span>Autosave active</span>
    </span>
  );
}
