'use client';

import React from 'react';
import { PropertyStudioPhotoManager } from '../property-photo-gallery';
import type { PropertyDraftData } from '@/lib/listing/listing-schema';

interface Step06PhotographyProps {
  data: PropertyDraftData;
  onChange: (patch: Partial<PropertyDraftData>) => void;
  errors: Record<string, string>;
}

export function Step06Photography({
  data,
  onChange,
  errors,
}: Step06PhotographyProps) {
  return (
    <div className="space-y-6" data-testid="studio-step-06">
      <PropertyStudioPhotoManager
        bookingArrangement={data.booking_arrangement}
        photoCollections={data.photo_collections}
        rooms={data.rooms}
        onChangePhotoCollections={(nextCollections) =>
          onChange({ photo_collections: nextCollections })
        }
        onChangeRooms={(nextRooms) => onChange({ rooms: nextRooms })}
        errors={errors}
      />
    </div>
  );
}
