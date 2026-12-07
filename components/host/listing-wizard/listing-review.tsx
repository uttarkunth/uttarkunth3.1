'use client';

import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Edit3,
  MapPin,
  BedDouble,
  Users,
  Sparkles,
  ShieldCheck,
  Clock,
  Phone,
  ExternalLink,
} from 'lucide-react';
import {
  getBookingArrangementLabel,
  getExperienceTagLabel,
  getPropertySettingLabel,
  getPropertyTypeLabel,
  getRoomViewLabel,
} from '@/lib/listing/listing-categories';
import type { PropertyDraftData } from '@/lib/listing/listing-schema';
import {
  PROPERTY_STUDIO_STAGES,
  type StudioStageNumber,
} from '@/lib/listing/listing-step-config';
import {
  composeHouseRulesText,
  getAllPropertyGalleryPhotos,
  getCombinedPropertyAmenities,
  type StageValidationResult,
} from '@/lib/listing/listing-validation';
import { formatINR } from '@/lib/utils';

interface ListingReviewProps {
  data: PropertyDraftData;
  stageEvaluations: Record<StudioStageNumber, StageValidationResult>;
  onJumpToStage: (stageNumber: StudioStageNumber) => void;
  onToggleDeclaration: (accepted: boolean) => void;
  declarationError?: string;
}

export function ListingReview({
  data,
  stageEvaluations,
  onJumpToStage,
  onToggleDeclaration,
  declarationError,
}: ListingReviewProps) {
  const galleryPhotos = getAllPropertyGalleryPhotos(data.photo_collections);
  const coverPhoto =
    data.photo_collections.cover_photo || galleryPhotos[0] || null;
  const combinedAmenities = getCombinedPropertyAmenities(data);
  const houseRulesText = composeHouseRulesText(data.structured_house_rules);

  const activeUnits =
    data.booking_arrangement === 'entire_property'
      ? data.rooms.slice(0, 1)
      : data.rooms;

  const incompleteStages = ([1, 2, 3, 4, 5, 6, 7, 8] as const).filter(
    (s) => !stageEvaluations[s].isValid
  );

  return (
    <div className="space-y-8">
      {/* 1. Completion Readiness Banner */}
      {incompleteStages.length > 0 ? (
        <div
          data-testid="studio-review-missing-alert"
          className="p-5 rounded-2xl bg-[#FFF6E8] border border-[#B76E1D]/40 space-y-3"
        >
          <div className="flex items-center gap-2 text-[#B76E1D]">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <h2 className="font-serif text-lg font-bold text-[#29251F]">
              A few details still need your attention before submitting
            </h2>
          </div>
          <p className="text-xs text-[#5C5449]">
            Click any stage below to jump directly there and complete the required fields:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {incompleteStages.map((sNum) => {
              const st = PROPERTY_STUDIO_STAGES.find((x) => x.stageNumber === sNum)!;
              const ev = stageEvaluations[sNum];
              return (
                <button
                  key={sNum}
                  type="button"
                  onClick={() => onJumpToStage(sNum)}
                  className="text-left p-3 rounded-xl bg-[#FFFDF9] border border-[#B76E1D]/30 hover:border-[#C55B23] flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div className="min-w-0">
                    <span className="block text-xs font-bold text-[#29251F]">
                      Stage {st.code}: {st.shortTitle}
                    </span>
                    <span className="block text-[11px] text-[#9E3B24] truncate">
                      Missing: {ev.missingItems.join(', ')}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-[#C55B23] shrink-0">
                    Fix &rarr;
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div
          data-testid="studio-review-ready-banner"
          className="p-4 sm:p-5 rounded-2xl bg-[#E7F3EC] border border-[#1F6A43]/30 flex items-center gap-3"
        >
          <CheckCircle2 className="w-6 h-6 text-[#1F6A43] shrink-0" />
          <div>
            <h2 className="font-serif text-lg font-bold text-[#1F6A43]">
              All 8 setup stages are complete
            </h2>
            <p className="text-xs text-[#263D32]">
              Review your full property profile below, accept the host declaration at the bottom, and submit your listing for curation review.
            </p>
          </div>
        </div>
      )}

      {/* 2. Guest-Facing Property Profile Preview */}
      <div className="rounded-2xl bg-[#FFFDF9] border border-[#D9CCB8] shadow-sm overflow-hidden divide-y divide-[#D9CCB8]">
        {/* Section A: Identity, Classification & Cover Photo */}
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#C55B23]">
              Stage 01 &amp; 03 &middot; Property Identity &amp; Booking Style
            </span>
            <button
              type="button"
              onClick={() => onJumpToStage(1)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#263D32] hover:text-[#C55B23] cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
            <div className="aspect-[16/10] rounded-xl bg-[#1A2B23] overflow-hidden border border-[#D9CCB8]">
              {coverPhoto ? (
                <img
                  src={coverPhoto}
                  alt={data.name || 'Cover'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-[#D9CCB8]/70 p-4 text-center">
                  No cover photo selected yet
                </div>
              )}
            </div>

            <div className="md:col-span-2 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-md bg-[#263D32] text-[#FFFDF9] text-[11px] font-bold uppercase tracking-wider">
                  {data.property_type
                    ? getPropertyTypeLabel(data.property_type)
                    : 'No Category'}
                </span>
                {data.property_setting && (
                  <span className="px-2.5 py-0.5 rounded-md bg-[#F5F0E6] border border-[#D9CCB8] text-[#29251F] text-[11px] font-semibold">
                    {getPropertySettingLabel(data.property_setting)}
                  </span>
                )}
                {data.booking_arrangement && (
                  <span className="px-2.5 py-0.5 rounded-md bg-[#C55B23]/15 text-[#C55B23] text-[11px] font-bold">
                    {getBookingArrangementLabel(data.booking_arrangement)}
                  </span>
                )}
              </div>

              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#29251F]">
                {data.name.trim() || 'Untitled Property'}
              </h3>

              {data.short_description && (
                <p className="text-xs sm:text-sm font-medium text-[#263D32]">
                  {data.short_description}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Section B: Public Location & Private Verified Address */}
        <div className="p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#C55B23]">
              Stage 02 &middot; Location &amp; Private Arrival Details
            </span>
            <button
              type="button"
              onClick={() => onJumpToStage(2)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#263D32] hover:text-[#C55B23] cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#263D32]">
                Public Location (Shown on Listing)
              </span>
              <p className="font-semibold text-[#29251F] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#C55B23]" />
                <span>
                  {[data.village, data.district, data.state, data.country]
                    .filter(Boolean)
                    .join(', ') || 'Not entered'}
                </span>
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#263D32]">
                Private Exact Address &amp; Maps Link (Confirmed Guests &amp; Admin Only)
              </span>
              <p className="font-medium text-[#29251F]">
                {data.exact_address || 'Not entered'}
                {data.landmark ? ` (Landmark: ${data.landmark})` : ''}
              </p>
              {data.google_maps_url && (
                <a
                  href={data.google_maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#263D32] underline pt-0.5"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>Test Google Maps Pin</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Section C: Accommodation Units */}
        <div className="p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#C55B23]">
              Stage 04 &middot; Accommodation Setup ({activeUnits.length}{' '}
              {activeUnits.length === 1 ? 'Unit' : 'Units'})
            </span>
            <button
              type="button"
              onClick={() => onJumpToStage(4)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#263D32] hover:text-[#C55B23] cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeUnits.map((u, idx) => (
              <div
                key={u.id}
                className="p-4 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] space-y-2 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <strong className="font-serif text-base font-bold text-[#29251F]">
                    {u.room_name.trim() || `Unit #${idx + 1}`}
                  </strong>
                  <span className="font-bold text-[#263D32]">
                    {Number(u.base_price) >= 100
                      ? `${formatINR(Number(u.base_price))} / night`
                      : 'Rate not set'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 text-[11px] text-[#5C5449]">
                  <span>Max {u.max_guests} guests</span>
                  <span>&bull;</span>
                  <span>{u.bed_type}</span>
                  <span>&bull;</span>
                  <span>
                    {u.attached_washroom
                      ? 'Private attached bathroom'
                      : 'Shared bathroom'}
                  </span>
                  <span>&bull;</span>
                  <span>{getRoomViewLabel(u.view_type)}</span>
                </div>
                {u.description && (
                  <p className="text-[#5C5449] line-clamp-2">{u.description}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Section D: Facilities & Experience Tags */}
        <div className="p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#C55B23]">
              Stage 05 &middot; Facilities &amp; Experience Tags
            </span>
            <button
              type="button"
              onClick={() => onJumpToStage(5)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#263D32] hover:text-[#C55B23] cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
          </div>

          {data.experience_tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {data.experience_tags.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#263D32] text-[#FFFDF9] text-xs font-semibold"
                >
                  <Sparkles className="w-3 h-3 text-[#C55B23]" />
                  <span>{getExperienceTagLabel(t)}</span>
                </span>
              ))}
            </div>
          )}

          {combinedAmenities.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {combinedAmenities.map((am) => (
                <span
                  key={am}
                  className="px-2.5 py-1 rounded-lg bg-[#F5F0E6] border border-[#D9CCB8] text-xs text-[#29251F]"
                >
                  {am}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#9E3B24]">No facilities selected yet.</p>
          )}
        </div>

        {/* Section E: Photography Summary */}
        <div className="p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#C55B23]">
              Stage 06 &middot; Photography ({galleryPhotos.length} Property Photos)
            </span>
            <button
              type="button"
              onClick={() => onJumpToStage(6)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#263D32] hover:text-[#C55B23] cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
          </div>

          {galleryPhotos.length > 0 ? (
            <div className="flex gap-2.5 overflow-x-auto py-1">
              {galleryPhotos.map((url, idx) => (
                <div
                  key={url}
                  className="relative w-24 h-16 rounded-lg overflow-hidden border border-[#D9CCB8] shrink-0"
                >
                  <img
                    src={url}
                    alt={`Gallery ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {url === coverPhoto && (
                    <span className="absolute bottom-1 left-1 px-1.5 py-0.2 rounded bg-[#C55B23] text-white text-[9px] font-bold">
                      Cover
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#9E3B24]">
              Please upload at least 3 property photographs.
            </p>
          )}
        </div>

        {/* Section F: Story & Highlights */}
        <div className="p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#C55B23]">
              Stage 07 &middot; Your Property&apos;s Story
            </span>
            <button
              type="button"
              onClick={() => onJumpToStage(7)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#263D32] hover:text-[#C55B23] cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
          </div>

          <p className="text-xs sm:text-sm text-[#29251F] whitespace-pre-line leading-relaxed">
            {data.description.trim() || 'No property story entered yet.'}
          </p>

          {data.property_highlights.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {data.property_highlights.map((hl) => (
                <span
                  key={hl}
                  className="px-3 py-1 rounded-lg bg-[#F5F0E6] border border-[#D9CCB8] text-xs font-medium text-[#263D32]"
                >
                  &ldquo;{hl}&rdquo;
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Section G: Hosting Preferences & House Rules */}
        <div className="p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#C55B23]">
              Stage 08 &middot; Hosting Preferences &amp; House Rules
            </span>
            <button
              type="button"
              onClick={() => onJumpToStage(8)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#263D32] hover:text-[#C55B23] cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-[#29251F]">
                <Phone className="w-3.5 h-3.5 text-[#C55B23]" />
                <span>Host Contacts &amp; Alerts</span>
              </div>
              <p className="text-[#5C5449]">
                Phone: <strong className="text-[#29251F]">{data.contact_phone || '—'}</strong>
              </p>
              <p className="text-[#5C5449]">
                WhatsApp:{' '}
                <strong className="text-[#29251F]">
                  {data.whatsapp_same_as_phone
                    ? data.contact_phone || '—'
                    : data.contact_whatsapp || '—'}
                </strong>
              </p>
              <p className="text-[#5C5449]">
                Email: <strong className="text-[#29251F]">{data.contact_email || '—'}</strong>
              </p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-[#29251F]">
                <Clock className="w-3.5 h-3.5 text-[#C55B23]" />
                <span>Check-In / Check-Out &amp; Rules</span>
              </div>
              <p className="text-[#5C5449]">
                Check-In: <strong className="text-[#29251F]">{data.check_in_time}</strong> &middot; Check-Out:{' '}
                <strong className="text-[#29251F]">{data.check_out_time}</strong>
              </p>
              {houseRulesText && (
                <p className="text-[#5C5449] whitespace-pre-line pt-1">
                  {houseRulesText}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Mandatory Host Declaration Checkbox */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#FFFDF9] border-2 border-[#263D32] space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#263D32]">
          <ShieldCheck className="w-4 h-4 text-[#C55B23]" />
          <span>Host Verification &amp; Authorization Declaration</span>
        </div>

        <label
          htmlFor="host-declaration-checkbox"
          className="flex items-start gap-3 cursor-pointer select-none"
        >
          <input
            id="host-declaration-checkbox"
            data-testid="host-declaration-checkbox"
            type="checkbox"
            checked={data.host_declaration_accepted}
            onChange={(e) => onToggleDeclaration(e.target.checked)}
            className="mt-1 w-4 h-4 rounded border-[#263D32] text-[#263D32] focus:ring-[#263D32]"
          />
          <span className="text-xs sm:text-sm text-[#29251F] leading-relaxed font-medium">
            I confirm that the property information, photographs, facilities and accommodation details submitted here are accurate, and that I am authorized to list this property.
          </span>
        </label>

        {declarationError && (
          <p className="text-xs font-semibold text-[#9E3B24] pl-7">
            {declarationError}
          </p>
        )}
      </div>
    </div>
  );
}
