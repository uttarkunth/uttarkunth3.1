'use client';

import React from 'react';
import { PropertyTypeSelector } from '../property-type-selector';
import { PropertySettingSelector } from '../property-setting-selector';
import type { PropertyDraftData } from '@/lib/listing/listing-schema';

interface Step01YourPlaceProps {
  data: PropertyDraftData;
  onChange: (patch: Partial<PropertyDraftData>) => void;
  errors: Record<string, string>;
}

export function Step01YourPlace({
  data,
  onChange,
  errors,
}: Step01YourPlaceProps) {
  return (
    <div className="space-y-8" data-testid="studio-step-01">
      {/* Section A — Property Name */}
      <section className="p-5 sm:p-6 rounded-2xl bg-[#FFFDF9] border border-[#D9CCB8] space-y-3">
        <div>
          <label
            htmlFor="studio-property-name"
            className="block font-serif text-xl sm:text-2xl font-bold text-[#29251F]"
          >
            What is your property called? *
          </label>
          <p className="text-xs sm:text-sm text-[#5C5449] mt-0.5">
            Enter your official property name or create a clear, welcoming name that reflects its village or landscape.
          </p>
        </div>

        <input
          id="studio-property-name"
          data-testid="studio-property-name-input"
          type="text"
          maxLength={100}
          value={data.name}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder="e.g., Deodar Ridge Homestay, Cedar Orchard Cottage, Riverstone Guesthouse"
          className="w-full px-4 py-3 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] text-base font-medium text-[#29251F] focus:outline-none focus:border-[#263D32]"
        />

        {errors.name && (
          <p className="text-xs font-semibold text-[#9E3B24]">{errors.name}</p>
        )}
      </section>

      {/* Section B — Property Type Selection Cards */}
      <section className="p-5 sm:p-6 rounded-2xl bg-[#FFFDF9] border border-[#D9CCB8]">
        <PropertyTypeSelector
          selectedType={data.property_type}
          otherDetails={data.other_property_type_details}
          onSelectType={(slug) => onChange({ property_type: slug })}
          onChangeOtherDetails={(val) =>
            onChange({ other_property_type_details: val })
          }
          error={errors.property_type}
          otherError={errors.other_property_type_details}
        />
      </section>

      {/* Section C — Property Setting / Location Character */}
      <section className="p-5 sm:p-6 rounded-2xl bg-[#FFFDF9] border border-[#D9CCB8]">
        <PropertySettingSelector
          selectedSetting={data.property_setting}
          onSelectSetting={(slug) => onChange({ property_setting: slug })}
          error={errors.property_setting}
        />
      </section>
    </div>
  );
}
