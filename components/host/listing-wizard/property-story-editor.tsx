'use client';

import React, { useState } from 'react';
import { Plus, X, Sparkles, BookOpen, AlignLeft } from 'lucide-react';

interface PropertyStoryEditorProps {
  shortDescription: string;
  description: string;
  highlights: string[];
  onChangeShortDescription: (val: string) => void;
  onChangeDescription: (val: string) => void;
  onChangeHighlights: (next: string[]) => void;
  errors: Record<string, string>;
}

const EXAMPLE_HIGHLIGHT_GUIDANCE = [
  'Panoramic views of snow peaks from the wooden veranda',
  'Home-cooked meals made from our family orchard & kitchen garden',
  'Quiet deodar forest trail starting 5 minutes from the gate',
  'Warm kath-kuni timber rooms with traditional bukhari heating',
];

export function PropertyStoryEditor({
  shortDescription,
  description,
  highlights,
  onChangeShortDescription,
  onChangeDescription,
  onChangeHighlights,
  errors,
}: PropertyStoryEditorProps) {
  const [highlightInput, setHighlightInput] = useState('');

  const handleAddHighlight = () => {
    const trimmed = highlightInput.trim();
    if (!trimmed) return;
    if (!highlights.includes(trimmed) && highlights.length < 10) {
      onChangeHighlights([...highlights, trimmed]);
    }
    setHighlightInput('');
  };

  const handleRemoveHighlight = (item: string) => {
    onChangeHighlights(highlights.filter((h) => h !== item));
  };

  return (
    <div className="space-y-8">
      {/* A. Short Introduction */}
      <section className="p-5 sm:p-6 rounded-2xl bg-[#FFFDF9] border border-[#D9CCB8] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlignLeft className="w-4 h-4 text-[#C55B23]" />
            <label
              htmlFor="studio-short-description"
              className="font-serif text-xl font-bold text-[#29251F]"
            >
              A. Short Introduction *
            </label>
          </div>
          <span
            className={`text-xs font-semibold tabular-nums ${
              shortDescription.trim().length >= 15 &&
              shortDescription.trim().length <= 180
                ? 'text-[#1F6A43]'
                : 'text-[#5C5449]'
            }`}
          >
            {shortDescription.length} / 180 chars
          </span>
        </div>

        <p className="text-xs text-[#5C5449]">
          A concise 1–2 sentence summary that appears on search cards and previews (15–180 characters).
        </p>

        <textarea
          id="studio-short-description"
          data-testid="studio-short-description-input"
          rows={2}
          maxLength={200}
          value={shortDescription}
          onChange={(e) => onChangeShortDescription(e.target.value)}
          placeholder="e.g., A family-run stone and cedar homestay surrounded by apple orchards, offering warm mountain meals and tranquil valley views."
          className="w-full p-3.5 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] text-sm text-[#29251F] focus:outline-none focus:border-[#263D32]"
        />

        {errors.short_description && (
          <p className="text-xs font-semibold text-[#9E3B24]">
            {errors.short_description}
          </p>
        )}
      </section>

      {/* B. About the Property */}
      <section className="p-5 sm:p-6 rounded-2xl bg-[#FFFDF9] border border-[#D9CCB8] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#C55B23]" />
            <label
              htmlFor="studio-full-description"
              className="font-serif text-xl font-bold text-[#29251F]"
            >
              B. About Your Property &amp; Hospitality *
            </label>
          </div>
          <span
            className={`text-xs font-semibold tabular-nums ${
              description.trim().length >= 20
                ? 'text-[#1F6A43]'
                : 'text-[#5C5449]'
            }`}
          >
            {description.length} / 2000 chars
          </span>
        </div>

        <p className="text-xs text-[#5C5449] leading-relaxed">
          Tell guests what makes your place special: the architecture and surroundings, your hosting style, local food and dining experience, and who this stay is best suited for (families, couples, trekkers, writers or remote workers).
        </p>

        <textarea
          id="studio-full-description"
          data-testid="studio-full-description-input"
          rows={6}
          maxLength={2000}
          value={description}
          onChange={(e) => onChangeDescription(e.target.value)}
          placeholder="Share the story of your property, the atmosphere through the seasons, how you welcome guests, and the nearby trails or cultural landmarks..."
          className="w-full p-4 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] text-sm text-[#29251F] leading-relaxed focus:outline-none focus:border-[#263D32]"
        />

        {errors.description && (
          <p className="text-xs font-semibold text-[#9E3B24]">
            {errors.description}
          </p>
        )}
      </section>

      {/* C. Property Highlights */}
      <section className="p-5 sm:p-6 rounded-2xl bg-[#FFFDF9] border border-[#D9CCB8] space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#C55B23]" />
          <h2 className="font-serif text-xl font-bold text-[#29251F]">
            C. Standout Property Highlights (Optional)
          </h2>
        </div>

        <p className="text-xs text-[#5C5449]">
          Add short, memorable callouts that summarize what guests love most about staying at your place.
        </p>

        <div className="flex gap-2">
          <input
            type="text"
            data-testid="studio-highlight-input"
            value={highlightInput}
            onChange={(e) => setHighlightInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddHighlight();
              }
            }}
            placeholder="Type a highlight and press Add..."
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] text-sm text-[#29251F] focus:outline-none focus:border-[#263D32]"
          />
          <button
            type="button"
            onClick={handleAddHighlight}
            data-testid="studio-add-highlight-btn"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#263D32] hover:bg-[#1A2B23] text-[#FFFDF9] text-xs font-semibold transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Highlight</span>
          </button>
        </div>

        {highlights.length > 0 && (
          <ul className="space-y-2 pt-1">
            {highlights.map((item, idx) => (
              <li
                key={item}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] text-xs sm:text-sm text-[#29251F]"
              >
                <span className="font-medium">
                  <strong className="text-[#C55B23] mr-2">0{idx + 1}.</strong>
                  {item}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveHighlight(item)}
                  aria-label={`Remove highlight ${item}`}
                  className="text-[#5C5449] hover:text-[#9E3B24] p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* Guidance Examples (Never preselected) */}
        <div className="p-3.5 rounded-xl bg-[#F5F0E6]/70 border border-[#D9CCB8]/80 space-y-1.5">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-[#263D32]">
            Writing Inspiration (Examples only — write your own above)
          </span>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-[#5C5449]">
            {EXAMPLE_HIGHLIGHT_GUIDANCE.map((ex) => (
              <li key={ex} className="italic">
                &ldquo;{ex}&rdquo;
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
