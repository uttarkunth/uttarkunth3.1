'use client';

import React from 'react';
import { Check, AlertCircle } from 'lucide-react';
import {
  PROPERTY_STUDIO_CHAPTERS,
  type StudioStageNumber,
} from '@/lib/listing/listing-step-config';
import type { StageValidationResult } from '@/lib/listing/listing-validation';

interface ListingProgressRailProps {
  currentStage: StudioStageNumber;
  stageEvaluations: Record<StudioStageNumber, StageValidationResult>;
  visitedStages: number[];
  completionPercent: number;
  onSelectStage: (stageNumber: StudioStageNumber) => void;
}

export function ListingProgressRail({
  currentStage,
  stageEvaluations,
  visitedStages,
  completionPercent,
  onSelectStage,
}: ListingProgressRailProps) {
  return (
    <aside
      aria-label="Property Studio Journey Navigator"
      data-testid="studio-progress-rail"
      className="hidden lg:flex flex-col w-72 xl:w-80 shrink-0 bg-[#1A2B23] text-[#FFFDF9] border-r border-[#263D32] select-none"
    >
      <div className="p-6 space-y-6 sticky top-16 max-h-[calc(100vh-4rem)] overflow-y-auto">
        {/* Overall Completion Meter */}
        <div className="p-4 rounded-xl bg-[#263D32] border border-white/10 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wider text-[#D9CCB8]">
              Studio Progress
            </span>
            <span
              data-testid="studio-completion-percent"
              className="font-bold text-[#FFFDF9] tabular-nums"
            >
              {completionPercent}% Complete
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-black/30 overflow-hidden">
            <div
              className="h-full bg-[#C55B23] rounded-full transition-all duration-300"
              style={{ width: `${Math.max(6, completionPercent)}%` }}
            />
          </div>
          <p className="text-[11px] text-[#D9CCB8]/85 leading-relaxed">
            Click any stage below to review or update your entries at any time.
          </p>
        </div>

        {/* 3 Chapters & 9 Numbered Stages */}
        <nav className="space-y-6" aria-label="Listing chapters">
          {PROPERTY_STUDIO_CHAPTERS.map((chapter) => (
            <div key={chapter.chapterNumber} className="space-y-2">
              <div className="px-2">
                <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[#C55B23]">
                  {chapter.title}
                </span>
                <span className="block text-[11px] text-[#D9CCB8]/75">
                  {chapter.subtitle}
                </span>
              </div>

              <ul className="space-y-1">
                {chapter.stages.map((stage) => {
                  const isCurrent = stage.stageNumber === currentStage;
                  const evalResult = stageEvaluations[stage.stageNumber];
                  const isCompleted = Boolean(evalResult?.isValid);
                  const isVisited = visitedStages.includes(stage.stageNumber);
                  const needsAttention =
                    !isCurrent && isVisited && !isCompleted && evalResult?.isTouched;

                  return (
                    <li key={stage.stageNumber}>
                      <button
                        type="button"
                        onClick={() => onSelectStage(stage.stageNumber)}
                        data-testid={`studio-nav-stage-${stage.stageNumber}`}
                        aria-current={isCurrent ? 'step' : undefined}
                        className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-2.5 transition-all cursor-pointer ${
                          isCurrent
                            ? 'bg-[#C55B23] text-[#FFFDF9] font-semibold shadow-sm'
                            : isCompleted
                              ? 'bg-[#263D32]/75 hover:bg-[#263D32] text-[#FFFDF9]'
                              : 'hover:bg-[#263D32]/50 text-[#D9CCB8]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-6 h-6 rounded-lg text-[11px] font-bold flex items-center justify-center shrink-0 transition-colors ${
                              isCurrent
                                ? 'bg-[#1A2B23]/30 text-[#FFFDF9] border border-white/25'
                                : isCompleted
                                  ? 'bg-[#1F6A43] text-[#FFFDF9]'
                                  : needsAttention
                                    ? 'bg-[#B76E1D] text-[#FFFDF9]'
                                    : 'bg-white/10 text-[#D9CCB8]'
                            }`}
                          >
                            {isCompleted && !isCurrent ? (
                              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                            ) : needsAttention ? (
                              <AlertCircle className="w-3.5 h-3.5" />
                            ) : (
                              stage.code
                            )}
                          </span>
                          <span className="text-xs truncate">{stage.shortTitle}</span>
                        </div>

                        {isCurrent && (
                          <span className="text-[10px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded bg-black/20 text-[#FFFDF9] shrink-0">
                            Active
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </aside>
  );
}
