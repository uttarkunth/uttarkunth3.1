'use client';

import React from 'react';
import { Home, BedDouble, Check, ArrowRight } from 'lucide-react';
import {
  BOOKING_ARRANGEMENT_OPTIONS,
  type BookingArrangementSlug,
} from '@/lib/listing/listing-categories';

interface BookingArrangementSelectorProps {
  selectedArrangement: BookingArrangementSlug | '';
  onSelectArrangement: (slug: BookingArrangementSlug) => void;
  error?: string;
}

export function BookingArrangementSelector({
  selectedArrangement,
  onSelectArrangement,
  error,
}: BookingArrangementSelectorProps) {
  return (
    <div className="space-y-4">
      {error && (
        <p className="text-xs font-semibold text-[#9E3B24] bg-[#FCECE8] px-3 py-2 rounded-lg border border-[#9E3B24]/30">
          {error}
        </p>
      )}

      <div
        role="radiogroup"
        aria-label="Booking arrangement"
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        {BOOKING_ARRANGEMENT_OPTIONS.map((option) => {
          const isSelected = selectedArrangement === option.slug;
          const isEntire = option.slug === 'entire_property';

          return (
            <button
              key={option.slug}
              type="button"
              role="radio"
              aria-checked={isSelected}
              data-testid={`booking-arrangement-card-${option.slug}`}
              onClick={() => onSelectArrangement(option.slug)}
              className={`text-left p-5 sm:p-6 rounded-2xl border transition-all flex flex-col justify-between gap-4 cursor-pointer ${
                isSelected
                  ? 'bg-[#FFFDF9] border-2 border-[#C55B23] ring-2 ring-[#C55B23]/15 shadow-sm'
                  : 'bg-[#FFFDF9] border-[#D9CCB8] hover:border-[#263D32]/60'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                      isSelected
                        ? 'bg-[#C55B23]/15 text-[#C55B23]'
                        : 'bg-[#F5F0E6] border border-[#D9CCB8] text-[#263D32]'
                    }`}
                  >
                    {isEntire ? (
                      <Home className="w-5 h-5" />
                    ) : (
                      <BedDouble className="w-5 h-5" />
                    )}
                  </div>
                  {isSelected && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#C55B23] text-[#FFFDF9] text-[11px] font-bold">
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>Selected</span>
                    </span>
                  )}
                </div>

                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#C55B23]">
                    {option.subtitle}
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-[#29251F] mt-0.5">
                    {option.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5C5449] leading-relaxed mt-1.5">
                    {option.description}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-[#D9CCB8]">
                <p className="text-xs text-[#29251F]">
                  <strong className="text-[#263D32]">Best for:</strong>{' '}
                  {option.guestExperienceSummary}
                </p>
                <div className="p-2.5 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8]/80 flex items-center gap-2 text-[11px] font-medium text-[#263D32]">
                  <ArrowRight className="w-3.5 h-3.5 text-[#C55B23] shrink-0" />
                  <span>{option.setupPreview}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
