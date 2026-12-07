'use client';

import React from 'react';
import { AccommodationUnitBuilder } from '../accommodation-unit-builder';
import type { PropertyDraftData } from '@/lib/listing/listing-schema';

interface Step04AccommodationSetupProps {
  data: PropertyDraftData;
  onChange: (patch: Partial<PropertyDraftData>) => void;
  errors: Record<string, string>;
}

export function Step04AccommodationSetup({
  data,
  onChange,
  errors,
}: Step04AccommodationSetupProps) {
  return (
    <div className="space-y-6" data-testid="studio-step-04">
      <AccommodationUnitBuilder
        bookingArrangement={data.booking_arrangement}
        rooms={data.rooms}
        onChangeRooms={(nextRooms) => onChange({ rooms: nextRooms })}
        errors={errors}
      />
    </div>
  );
}
