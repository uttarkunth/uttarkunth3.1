'use client';

import React from 'react';
import { BookingArrangementSelector } from '../booking-arrangement-selector';
import type { PropertyDraftData } from '@/lib/listing/listing-schema';

interface Step03HowGuestsStayProps {
  data: PropertyDraftData;
  onChange: (patch: Partial<PropertyDraftData>) => void;
  errors: Record<string, string>;
}

export function Step03HowGuestsStay({
  data,
  onChange,
  errors,
}: Step03HowGuestsStayProps) {
  return (
    <div className="space-y-6" data-testid="studio-step-03">
      <BookingArrangementSelector
        selectedArrangement={data.booking_arrangement}
        onSelectArrangement={(slug) => onChange({ booking_arrangement: slug })}
        error={errors.booking_arrangement}
      />
    </div>
  );
}
