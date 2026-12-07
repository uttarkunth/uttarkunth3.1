'use client';

import React from 'react';
import { AmenitySelector } from '../amenity-selector';
import { ExperienceTagSelector } from '../experience-tag-selector';
import type { PropertyDraftData } from '@/lib/listing/listing-schema';

interface Step05FacilitiesExperiencesProps {
  data: PropertyDraftData;
  onChange: (patch: Partial<PropertyDraftData>) => void;
  errors: Record<string, string>;
}

export function Step05FacilitiesExperiences({
  data,
  onChange,
  errors,
}: Step05FacilitiesExperiencesProps) {
  return (
    <div className="space-y-8" data-testid="studio-step-05">
      <div className="p-5 sm:p-6 rounded-2xl bg-[#FFFDF9] border border-[#D9CCB8] space-y-8">
        <AmenitySelector
          propertyAmenities={data.property_amenities}
          diningFacilities={data.dining_facilities}
          outdoorExperiences={data.outdoor_experiences}
          customAmenities={data.custom_amenities}
          onChangePropertyAmenities={(next) =>
            onChange({ property_amenities: next })
          }
          onChangeDiningFacilities={(next) =>
            onChange({ dining_facilities: next })
          }
          onChangeOutdoorExperiences={(next) =>
            onChange({ outdoor_experiences: next })
          }
          onChangeCustomAmenities={(next) =>
            onChange({ custom_amenities: next })
          }
          error={errors.amenities}
        />

        <ExperienceTagSelector
          selectedTags={data.experience_tags}
          onChangeTags={(next) => onChange({ experience_tags: next })}
        />
      </div>
    </div>
  );
}
