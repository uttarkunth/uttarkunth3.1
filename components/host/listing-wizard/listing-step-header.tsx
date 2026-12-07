'use client';

import React from 'react';
import { getStudioStageConfig, type StudioStageNumber } from '@/lib/listing/listing-step-config';

interface ListingStepHeaderProps {
  stageNumber: StudioStageNumber;
}

export function ListingStepHeader({ stageNumber }: ListingStepHeaderProps) {
  const stage = getStudioStageConfig(stageNumber);

  return (
    <div className="space-y-2 pb-5 border-b border-[#D9CCB8]">
      <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#C55B23]">
        <span>Chapter {stage.chapterNumber}: {stage.chapterTitle}</span>
        <span className="text-[#D9CCB8]">&bull;</span>
        <span>Stage {stage.code} of 09</span>
      </div>

      <h1
        data-testid={`studio-stage-heading-${stage.stageNumber}`}
        className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-[#29251F] tracking-tight"
      >
        {stage.editorialHeading}
      </h1>

      <p className="text-sm text-[#5C5449] max-w-2xl leading-relaxed">
        {stage.description}
      </p>
    </div>
  );
}
