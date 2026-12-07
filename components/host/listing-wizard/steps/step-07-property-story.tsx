'use client';

import React from 'react';
import { PropertyStoryEditor } from '../property-story-editor';
import type { PropertyDraftData } from '@/lib/listing/listing-schema';

interface Step07PropertyStoryProps {
  data: PropertyDraftData;
  onChange: (patch: Partial<PropertyDraftData>) => void;
  errors: Record<string, string>;
}

export function Step07PropertyStory({
  data,
  onChange,
  errors,
}: Step07PropertyStoryProps) {
  return (
    <div className="space-y-6" data-testid="studio-step-07">
      <PropertyStoryEditor
        shortDescription={data.short_description}
        description={data.description}
        highlights={data.property_highlights}
        onChangeShortDescription={(val) => onChange({ short_description: val })}
        onChangeDescription={(val) => onChange({ description: val })}
        onChangeHighlights={(next) => onChange({ property_highlights: next })}
        errors={errors}
      />
    </div>
  );
}
