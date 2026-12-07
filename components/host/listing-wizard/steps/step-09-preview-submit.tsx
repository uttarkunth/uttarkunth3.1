'use client';

import React from 'react';
import { ListingReview } from '../listing-review';
import type { PropertyDraftData } from '@/lib/listing/listing-schema';
import type { StudioStageNumber } from '@/lib/listing/listing-step-config';
import type { StageValidationResult } from '@/lib/listing/listing-validation';

interface Step09PreviewSubmitProps {
  data: PropertyDraftData;
  stageEvaluations: Record<StudioStageNumber, StageValidationResult>;
  onJumpToStage: (stageNumber: StudioStageNumber) => void;
  onChange: (patch: Partial<PropertyDraftData>) => void;
  errors: Record<string, string>;
}

export function Step09PreviewSubmit({
  data,
  stageEvaluations,
  onJumpToStage,
  onChange,
  errors,
}: Step09PreviewSubmitProps) {
  return (
    <div className="space-y-6" data-testid="studio-step-09">
      <ListingReview
        data={data}
        stageEvaluations={stageEvaluations}
        onJumpToStage={onJumpToStage}
        onToggleDeclaration={(accepted) =>
          onChange({ host_declaration_accepted: accepted })
        }
        declarationError={errors.host_declaration_accepted}
      />
    </div>
  );
}
