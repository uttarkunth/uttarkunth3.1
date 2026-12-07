'use client';

import React from 'react';
import Link from 'next/link';
import { Mountain, Eye, EyeOff, LogOut, Save, ChevronDown } from 'lucide-react';
import { ListingSaveIndicator, type DraftSaveStatus } from './listing-save-indicator';
import {
  PROPERTY_STUDIO_STAGES,
  type StudioStageNumber,
} from '@/lib/listing/listing-step-config';

interface ListingHeaderProps {
  currentStage: StudioStageNumber;
  completionPercent: number;
  saveStatus: DraftSaveStatus;
  lastSavedAt?: string | null;
  isPreviewOpen: boolean;
  onTogglePreview: () => void;
  onSaveAndExit: () => void;
  onSelectStage: (stage: StudioStageNumber) => void;
}

export function ListingHeader({
  currentStage,
  completionPercent,
  saveStatus,
  lastSavedAt,
  isPreviewOpen,
  onTogglePreview,
  onSaveAndExit,
  onSelectStage,
}: ListingHeaderProps) {
  const stageConfig =
    PROPERTY_STUDIO_STAGES.find((s) => s.stageNumber === currentStage) ||
    PROPERTY_STUDIO_STAGES[0];

  return (
    <header
      data-testid="property-studio-header"
      className="sticky top-0 z-30 bg-[#1A2B23] text-[#FFFDF9] border-b border-white/10 shadow-sm"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Left: Brand Logo & Studio Identity */}
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/account/stays/host"
            className="flex items-center gap-2.5 group focus:outline-none"
            title="Return to Host Workspace"
          >
            <div className="w-9 h-9 rounded-xl bg-[#263D32] border border-white/15 flex items-center justify-center shadow-xs group-hover:border-[#C55B23] transition-colors shrink-0">
              <Mountain className="w-4 h-4 text-[#C55B23]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-serif text-lg sm:text-xl font-bold tracking-tight text-[#FFFDF9] truncate">
                  Uttarkunth Property Studio
                </span>
                <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded bg-[#C55B23]/20 border border-[#C55B23]/40 text-[#F5A376] text-[10px] font-bold uppercase tracking-widest">
                  3.1 Guided Setup
                </span>
              </div>
              <p className="hidden sm:block text-[11px] text-[#D9CCB8]/80 truncate">
                Your place has a story. Let&apos;s bring it to life.
              </p>
            </div>
          </Link>
        </div>

        {/* Center (Mobile/Tablet): Compact Stage Selector Dropdown */}
        <div className="flex lg:hidden items-center">
          <label htmlFor="mobile-stage-jump" className="sr-only">
            Jump to stage
          </label>
          <div className="relative">
            <select
              id="mobile-stage-jump"
              value={currentStage}
              onChange={(e) =>
                onSelectStage(Number(e.target.value) as StudioStageNumber)
              }
              className="appearance-none bg-[#263D32] text-[#FFFDF9] border border-white/15 rounded-lg pl-2.5 pr-7 py-1.5 text-xs font-semibold focus:outline-none focus:border-[#C55B23]"
            >
              {PROPERTY_STUDIO_STAGES.map((st) => (
                <option key={st.stageNumber} value={st.stageNumber}>
                  {st.code}. {st.shortTitle}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#D9CCB8] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Right: Save Status, Live Preview Toggle & Save & Exit */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden sm:block">
            <ListingSaveIndicator status={saveStatus} lastSavedAt={lastSavedAt} />
          </div>

          <button
            type="button"
            onClick={onTogglePreview}
            data-testid="toggle-live-preview-btn"
            className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#263D32] hover:bg-[#345244] text-[#FFFDF9] border border-white/15 text-xs font-semibold transition-colors cursor-pointer"
          >
            {isPreviewOpen ? (
              <>
                <EyeOff className="w-3.5 h-3.5 text-[#C55B23]" />
                <span>Hide Preview</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5 text-[#C55B23]" />
                <span>Live Preview</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onSaveAndExit}
            data-testid="studio-save-and-exit-btn"
            className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-lg bg-[#FFFDF9]/10 hover:bg-[#FFFDF9]/20 text-[#FFFDF9] border border-white/20 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-[#C55B23]" />
            <span>Save &amp; Exit</span>
          </button>
        </div>
      </div>

      {/* Mobile Compact Progress Strip */}
      <div className="lg:hidden bg-[#263D32] px-4 py-1.5 border-t border-white/10 flex items-center justify-between gap-3 text-[11px]">
        <span className="text-[#D9CCB8] font-medium truncate">
          Stage {stageConfig.code} of 09 &middot;{' '}
          <strong className="text-[#FFFDF9]">{stageConfig.shortTitle}</strong>
        </span>
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-20 h-1.5 rounded-full bg-black/30 overflow-hidden">
            <div
              className="h-full bg-[#C55B23] transition-all duration-300"
              style={{ width: `${Math.max(8, completionPercent)}%` }}
            />
          </div>
          <span className="font-bold text-[#FFFDF9] tabular-nums">
            {completionPercent}%
          </span>
        </div>
      </div>
    </header>
  );
}
