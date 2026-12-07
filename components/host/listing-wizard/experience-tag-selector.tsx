'use client';

import React from 'react';
import { Sparkles, Check } from 'lucide-react';
import {
  EXPERIENCE_TAG_OPTIONS,
  type ExperienceTagSlug,
} from '@/lib/listing/listing-categories';

interface ExperienceTagSelectorProps {
  selectedTags: ExperienceTagSlug[];
  onChangeTags: (next: ExperienceTagSlug[]) => void;
}

export function ExperienceTagSelector({
  selectedTags,
  onChangeTags,
}: ExperienceTagSelectorProps) {
  const toggleTag = (slug: ExperienceTagSlug) => {
    if (selectedTags.includes(slug)) {
      onChangeTags(selectedTags.filter((t) => t !== slug));
    } else {
      onChangeTags([...selectedTags, slug]);
    }
  };

  return (
    <section className="space-y-3 pt-4 border-t border-[#D9CCB8]">
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-[#C55B23]" />
        <h2 className="font-serif text-xl font-bold text-[#29251F]">
          Stay Atmosphere &amp; Experience Tags
        </h2>
      </div>
      <p className="text-xs text-[#5C5449]">
        Choose the experience themes that best reflect the character of a stay at your property. (Kept separate from guaranteed physical amenities.)
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {EXPERIENCE_TAG_OPTIONS.map((tag) => {
          const isSelected = selectedTags.includes(tag.slug);
          return (
            <button
              key={tag.slug}
              type="button"
              onClick={() => toggleTag(tag.slug)}
              data-testid={`experience-tag-${tag.slug}`}
              className={`text-left p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-2 cursor-pointer ${
                isSelected
                  ? 'bg-[#FFFDF9] border-2 border-[#C55B23] ring-1 ring-[#C55B23]/20 shadow-2xs'
                  : 'bg-[#FFFDF9] border-[#D9CCB8] hover:border-[#263D32]/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-serif text-base font-bold text-[#29251F]">
                  {tag.label}
                </span>
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                    isSelected
                      ? 'bg-[#C55B23] text-[#FFFDF9]'
                      : 'bg-[#F5F0E6] border border-[#D9CCB8]'
                  }`}
                >
                  {isSelected && <Check className="w-3 h-3 stroke-[2.5]" />}
                </span>
              </div>
              <p className="text-[11px] text-[#5C5449] leading-relaxed">
                {tag.description}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
