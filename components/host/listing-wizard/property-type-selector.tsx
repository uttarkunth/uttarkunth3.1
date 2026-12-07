'use client';

import React from 'react';
import {
  Home,
  Building,
  Hotel,
  Trees,
  Castle,
  Compass,
  Sparkles,
  Sprout,
  MapPin,
  Check,
} from 'lucide-react';
import {
  PROPERTY_TYPE_OPTIONS,
  type PropertyTypeOption,
  type PropertyTypeSlug,
} from '@/lib/listing/listing-categories';

function PropertyTypeIcon({
  iconName,
  isSelected,
}: {
  iconName: PropertyTypeOption['iconName'];
  isSelected: boolean;
}) {
  const cls = `w-5 h-5 ${isSelected ? 'text-[#C55B23]' : 'text-[#263D32]'}`;
  switch (iconName) {
    case 'Home':
      return <Home className={cls} />;
    case 'Building':
      return <Building className={cls} />;
    case 'Hotel':
      return <Hotel className={cls} />;
    case 'Trees':
      return <Trees className={cls} />;
    case 'Castle':
      return <Castle className={cls} />;
    case 'Compass':
      return <Compass className={cls} />;
    case 'Sparkles':
      return <Sparkles className={cls} />;
    case 'Sprout':
      return <Sprout className={cls} />;
    default:
      return <MapPin className={cls} />;
  }
}

interface PropertyTypeSelectorProps {
  selectedType: PropertyTypeSlug | '';
  otherDetails: string;
  onSelectType: (slug: PropertyTypeSlug) => void;
  onChangeOtherDetails: (val: string) => void;
  error?: string;
  otherError?: string;
}

export function PropertyTypeSelector({
  selectedType,
  otherDetails,
  onSelectType,
  onChangeOtherDetails,
  error,
  otherError,
}: PropertyTypeSelectorProps) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#29251F]">
          What kind of property are you listing?
        </h2>
        <p className="text-xs sm:text-sm text-[#5C5449] mt-0.5">
          Select the category that best describes your place.
        </p>
      </div>

      {error && (
        <p className="text-xs font-semibold text-[#9E3B24] bg-[#FCECE8] px-3 py-2 rounded-lg border border-[#9E3B24]/30">
          {error}
        </p>
      )}

      <div
        role="radiogroup"
        aria-label="Property category"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
      >
        {PROPERTY_TYPE_OPTIONS.map((option) => {
          const isSelected = selectedType === option.slug;
          return (
            <button
              key={option.slug}
              type="button"
              role="radio"
              aria-checked={isSelected}
              data-testid={`property-type-card-${option.slug}`}
              onClick={() => onSelectType(option.slug)}
              className={`text-left p-4 rounded-xl border transition-all flex flex-col justify-between gap-3 cursor-pointer ${
                isSelected
                  ? 'bg-[#FFFDF9] border-2 border-[#C55B23] ring-2 ring-[#C55B23]/15 shadow-sm'
                  : 'bg-[#FFFDF9] border-[#D9CCB8] hover:border-[#263D32]/60'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      isSelected
                        ? 'bg-[#C55B23]/15'
                        : 'bg-[#F5F0E6] border border-[#D9CCB8]'
                    }`}
                  >
                    <PropertyTypeIcon
                      iconName={option.iconName}
                      isSelected={isSelected}
                    />
                  </div>
                  {isSelected && (
                    <span className="w-6 h-6 rounded-full bg-[#C55B23] text-[#FFFDF9] flex items-center justify-center">
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    </span>
                  )}
                </div>

                <div>
                  <span className="block font-serif text-lg font-bold text-[#29251F]">
                    {option.label}
                  </span>
                  <p className="text-xs text-[#5C5449] leading-relaxed mt-1">
                    {option.description}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-[#D9CCB8]/60 text-[11px] text-[#5C5449]">
                <strong className="text-[#263D32]">Examples:</strong>{' '}
                {option.examples}
              </div>
            </button>
          );
        })}
      </div>

      {selectedType === 'other' && (
        <div className="p-4 rounded-xl bg-[#FFFDF9] border border-[#C55B23] space-y-2">
          <label
            htmlFor="other-property-type-input"
            className="block text-xs font-bold uppercase tracking-wider text-[#263D32]"
          >
            Describe Your Unique Stay Type *
          </label>
          <input
            id="other-property-type-input"
            type="text"
            value={otherDetails}
            onChange={(e) => onChangeOtherDetails(e.target.value)}
            placeholder="e.g., Restored 19th-century stone watchtower or artist studio residence"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] text-sm text-[#29251F] focus:outline-none focus:border-[#263D32]"
          />
          {otherError && (
            <p className="text-xs font-semibold text-[#9E3B24]">{otherError}</p>
          )}
        </div>
      )}
    </div>
  );
}
