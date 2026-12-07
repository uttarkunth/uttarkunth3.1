'use client';

import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import {
  getStudioStageConfig,
  type StudioStageNumber,
} from '@/lib/listing/listing-step-config';

interface ListingNavigationProps {
  currentStage: StudioStageNumber;
  isSubmitting?: boolean;
  canSubmitFinal?: boolean;
  onBack: () => void;
  onContinue: () => void;
  onSubmitFinal: () => void;
}

export function ListingNavigation({
  currentStage,
  isSubmitting = false,
  canSubmitFinal = false,
  onBack,
  onContinue,
  onSubmitFinal,
}: ListingNavigationProps) {
  const isFirst = currentStage === 1;
  const isFinal = currentStage === 9;
  const nextStage = !isFinal
    ? getStudioStageConfig((currentStage + 1) as StudioStageNumber)
    : null;

  return (
    <footer
      data-testid="studio-bottom-navigation"
      className="sticky bottom-0 z-20 bg-[#FFFDF9]/95 backdrop-blur-md border-t border-[#D9CCB8] px-4 sm:px-6 lg:px-8 py-3.5"
    >
      <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
        {!isFirst ? (
          <button
            type="button"
            onClick={onBack}
            disabled={isSubmitting}
            data-testid="studio-back-btn"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F5F0E6] hover:bg-[#EAE2D3] text-[#29251F] border border-[#D9CCB8] text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#263D32]" />
            <span>Back</span>
          </button>
        ) : (
          <div className="text-xs text-[#5C5449] hidden sm:block">
            Step 1 of 9 &middot; Take your time, progress saves automatically.
          </div>
        )}

        <div className="flex items-center gap-3 ml-auto">
          {!isFinal ? (
            <button
              type="button"
              onClick={onContinue}
              data-testid="studio-continue-btn"
              className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 rounded-xl bg-[#C55B23] hover:bg-[#A84C1C] text-[#FFFDF9] text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <span>
                Continue
                {nextStage ? (
                  <span className="hidden sm:inline font-normal text-[#FFFDF9]/90">
                    {' '}
                    to {nextStage.shortTitle}
                  </span>
                ) : null}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onSubmitFinal}
              disabled={isSubmitting || !canSubmitFinal}
              data-testid="studio-submit-final-btn"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#263D32] hover:bg-[#1A2B23] text-[#FFFDF9] text-xs sm:text-sm font-semibold shadow-sm transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#C55B23]" />
                  <span>Submitting for Review...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[#C55B23]" />
                  <span>Submit Property for Review</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
