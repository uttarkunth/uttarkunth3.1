'use client';

import React, { useState } from 'react';
import { Check, Plus, X, Utensils, Compass, ShieldCheck } from 'lucide-react';
import {
  DINING_FACILITY_OPTIONS,
  OUTDOOR_EXPERIENCE_OPTIONS,
  PROPERTY_AMENITY_OPTIONS,
} from '@/lib/listing/listing-categories';

interface AmenitySelectorProps {
  propertyAmenities: string[];
  diningFacilities: string[];
  outdoorExperiences: string[];
  customAmenities: string[];
  onChangePropertyAmenities: (next: string[]) => void;
  onChangeDiningFacilities: (next: string[]) => void;
  onChangeOutdoorExperiences: (next: string[]) => void;
  onChangeCustomAmenities: (next: string[]) => void;
  error?: string;
}

export function AmenitySelector({
  propertyAmenities,
  diningFacilities,
  outdoorExperiences,
  customAmenities,
  onChangePropertyAmenities,
  onChangeDiningFacilities,
  onChangeOutdoorExperiences,
  onChangeCustomAmenities,
  error,
}: AmenitySelectorProps) {
  const [customInput, setCustomInput] = useState('');

  const toggleItem = (
    list: string[],
    item: string,
    onChange: (next: string[]) => void
  ) => {
    if (list.includes(item)) {
      onChange(list.filter((i) => i !== item));
    } else {
      onChange([...list, item]);
    }
  };

  const handleAddCustom = () => {
    const trimmed = customInput.trim();
    if (!trimmed) return;
    if (!customAmenities.includes(trimmed)) {
      onChangeCustomAmenities([...customAmenities, trimmed]);
    }
    setCustomInput('');
  };

  return (
    <div className="space-y-8">
      {error && (
        <p className="text-xs font-semibold text-[#9E3B24] bg-[#FCECE8] px-3.5 py-2.5 rounded-xl border border-[#9E3B24]/30">
          {error}
        </p>
      )}

      {/* 1. Property-Level Amenities */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#C55B23]" />
          <h2 className="font-serif text-xl font-bold text-[#29251F]">
            Property-Level Facilities &amp; Essentials
          </h2>
        </div>
        <p className="text-xs text-[#5C5449]">
          Select only the facilities that are genuinely available and reliable for guests.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {PROPERTY_AMENITY_OPTIONS.map((item) => {
            const isSelected = propertyAmenities.includes(item.label);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() =>
                  toggleItem(
                    propertyAmenities,
                    item.label,
                    onChangePropertyAmenities
                  )
                }
                data-testid={`amenity-option-${item.label
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, '-')}`}
                className={`text-left p-3.5 rounded-xl border transition-all flex items-center justify-between gap-2.5 cursor-pointer ${
                  isSelected
                    ? 'bg-[#FFFDF9] border-2 border-[#263D32] text-[#29251F] font-semibold shadow-2xs'
                    : 'bg-[#FFFDF9] border-[#D9CCB8] text-[#29251F] hover:border-[#263D32]/50'
                }`}
              >
                <div className="min-w-0">
                  <span className="block text-xs sm:text-sm truncate">
                    {item.label}
                  </span>
                  <span className="block text-[10px] text-[#5C5449]">
                    {item.category}
                  </span>
                </div>
                <span
                  className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                    isSelected
                      ? 'bg-[#263D32] text-[#FFFDF9]'
                      : 'bg-[#F5F0E6] border border-[#D9CCB8]'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Dining Facilities */}
      <section className="space-y-3 pt-4 border-t border-[#D9CCB8]">
        <div className="flex items-center gap-2">
          <Utensils className="w-4 h-4 text-[#C55B23]" />
          <h2 className="font-serif text-xl font-bold text-[#29251F]">
            Dining &amp; Meal Arrangements
          </h2>
        </div>
        <p className="text-xs text-[#5C5449]">
          Nothing is preselected—choose the meal services your property offers.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {DINING_FACILITY_OPTIONS.map((item) => {
            const isSelected = diningFacilities.includes(item.label);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() =>
                  toggleItem(
                    diningFacilities,
                    item.label,
                    onChangeDiningFacilities
                  )
                }
                className={`text-left p-3.5 rounded-xl border transition-all flex items-start justify-between gap-3 cursor-pointer ${
                  isSelected
                    ? 'bg-[#FFFDF9] border-2 border-[#263D32] shadow-2xs'
                    : 'bg-[#FFFDF9] border-[#D9CCB8] hover:border-[#263D32]/50'
                }`}
              >
                <div className="space-y-0.5">
                  <span className="block text-xs sm:text-sm font-semibold text-[#29251F]">
                    {item.label}
                  </span>
                  <span className="block text-xs text-[#5C5449] leading-relaxed">
                    {item.description}
                  </span>
                </div>
                <span
                  className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                    isSelected
                      ? 'bg-[#263D32] text-[#FFFDF9]'
                      : 'bg-[#F5F0E6] border border-[#D9CCB8]'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Outdoor & Property Experiences */}
      <section className="space-y-3 pt-4 border-t border-[#D9CCB8]">
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-[#C55B23]" />
          <h2 className="font-serif text-xl font-bold text-[#29251F]">
            Outdoor &amp; Local Experiences
          </h2>
        </div>
        <p className="text-xs text-[#5C5449]">
          Select activities or guided experiences hosts can arrange for guests.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {OUTDOOR_EXPERIENCE_OPTIONS.map((item) => {
            const isSelected = outdoorExperiences.includes(item.label);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() =>
                  toggleItem(
                    outdoorExperiences,
                    item.label,
                    onChangeOutdoorExperiences
                  )
                }
                className={`text-left p-3.5 rounded-xl border transition-all flex items-start justify-between gap-3 cursor-pointer ${
                  isSelected
                    ? 'bg-[#FFFDF9] border-2 border-[#263D32] shadow-2xs'
                    : 'bg-[#FFFDF9] border-[#D9CCB8] hover:border-[#263D32]/50'
                }`}
              >
                <div className="space-y-0.5">
                  <span className="block text-xs sm:text-sm font-semibold text-[#29251F]">
                    {item.label}
                  </span>
                  <span className="block text-xs text-[#5C5449] leading-relaxed">
                    {item.description}
                  </span>
                </div>
                <span
                  className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                    isSelected
                      ? 'bg-[#263D32] text-[#FFFDF9]'
                      : 'bg-[#F5F0E6] border border-[#D9CCB8]'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Custom Additional Facility Input */}
      <section className="space-y-3 pt-4 border-t border-[#D9CCB8]">
        <label
          htmlFor="custom-amenity-input"
          className="block text-xs font-bold uppercase tracking-wider text-[#263D32]"
        >
          Add Any Other Property-Specific Facility (Optional)
        </label>
        <div className="flex gap-2">
          <input
            id="custom-amenity-input"
            type="text"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddCustom();
              }
            }}
            placeholder="e.g., Traditional wood-fired bukhari, telescope for stargazing, yoga deck..."
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#FFFDF9] border border-[#D9CCB8] text-sm text-[#29251F] focus:outline-none focus:border-[#263D32]"
          />
          <button
            type="button"
            onClick={handleAddCustom}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#263D32] hover:bg-[#1A2B23] text-[#FFFDF9] text-xs font-semibold transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </div>

        {customAmenities.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {customAmenities.map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#FFFDF9] border border-[#263D32]/30 text-xs font-semibold text-[#263D32]"
              >
                <span>{item}</span>
                <button
                  type="button"
                  onClick={() =>
                    onChangeCustomAmenities(
                      customAmenities.filter((i) => i !== item)
                    )
                  }
                  aria-label={`Remove ${item}`}
                  className="text-[#5C5449] hover:text-[#9E3B24]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
