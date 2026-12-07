'use client';

import React from 'react';
import {
  Mountain,
  Home,
  Sprout,
  Waves,
  Trees,
  Sun,
  Compass,
  Building2,
  Check,
} from 'lucide-react';
import {
  PROPERTY_SETTING_OPTIONS,
  type PropertySettingOption,
  type PropertySettingSlug,
} from '@/lib/listing/listing-categories';

function SettingIcon({
  iconName,
  isSelected,
}: {
  iconName: PropertySettingOption['iconName'];
  isSelected: boolean;
}) {
  const cls = `w-5 h-5 ${isSelected ? 'text-[#C55B23]' : 'text-[#263D32]'}`;
  switch (iconName) {
    case 'Mountain':
      return <Mountain className={cls} />;
    case 'Home':
      return <Home className={cls} />;
    case 'Sprout':
      return <Sprout className={cls} />;
    case 'Waves':
      return <Waves className={cls} />;
    case 'Trees':
      return <Trees className={cls} />;
    case 'Sun':
      return <Sun className={cls} />;
    case 'Compass':
      return <Compass className={cls} />;
    default:
      return <Building2 className={cls} />;
  }
}

interface PropertySettingSelectorProps {
  selectedSetting: PropertySettingSlug | '';
  onSelectSetting: (slug: PropertySettingSlug) => void;
  error?: string;
}

export function PropertySettingSelector({
  selectedSetting,
  onSelectSetting,
  error,
}: PropertySettingSelectorProps) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#29251F]">
          Where is your property situated?
        </h2>
        <p className="text-xs sm:text-sm text-[#5C5449] mt-0.5">
          Choose the primary landscape or surroundings that guests will experience.
        </p>
      </div>

      {error && (
        <p className="text-xs font-semibold text-[#9E3B24] bg-[#FCECE8] px-3 py-2 rounded-lg border border-[#9E3B24]/30">
          {error}
        </p>
      )}

      <div
        role="radiogroup"
        aria-label="Property setting"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
      >
        {PROPERTY_SETTING_OPTIONS.map((option) => {
          const isSelected = selectedSetting === option.slug;
          return (
            <button
              key={option.slug}
              type="button"
              role="radio"
              aria-checked={isSelected}
              data-testid={`property-setting-card-${option.slug}`}
              onClick={() => onSelectSetting(option.slug)}
              className={`text-left p-4 rounded-xl border transition-all flex flex-col justify-between gap-2.5 cursor-pointer ${
                isSelected
                  ? 'bg-[#FFFDF9] border-2 border-[#C55B23] ring-2 ring-[#C55B23]/15 shadow-sm'
                  : 'bg-[#FFFDF9] border-[#D9CCB8] hover:border-[#263D32]/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    isSelected
                      ? 'bg-[#C55B23]/15'
                      : 'bg-[#F5F0E6] border border-[#D9CCB8]'
                  }`}
                >
                  <SettingIcon
                    iconName={option.iconName}
                    isSelected={isSelected}
                  />
                </div>
                {isSelected && (
                  <span className="w-5 h-5 rounded-full bg-[#C55B23] text-[#FFFDF9] flex items-center justify-center">
                    <Check className="w-3 h-3 stroke-[2.5]" />
                  </span>
                )}
              </div>

              <div>
                <span className="block font-serif text-base font-bold text-[#29251F]">
                  {option.label}
                </span>
                <p className="text-xs text-[#5C5449] leading-relaxed mt-0.5">
                  {option.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
