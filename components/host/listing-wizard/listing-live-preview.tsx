'use client';

import React from 'react';
import {
  MapPin,
  BedDouble,
  Users,
  Sparkles,
  Image as ImageIcon,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import {
  getBookingArrangementLabel,
  getExperienceTagLabel,
  getPropertySettingLabel,
  getPropertyTypeLabel,
} from '@/lib/listing/listing-categories';
import type { PropertyDraftData } from '@/lib/listing/listing-schema';
import {
  getAllPropertyGalleryPhotos,
  getCombinedPropertyAmenities,
} from '@/lib/listing/listing-validation';
import { formatINR } from '@/lib/utils';

interface ListingLivePreviewProps {
  data: PropertyDraftData;
}

export function ListingLivePreview({ data }: ListingLivePreviewProps) {
  const galleryPhotos = getAllPropertyGalleryPhotos(data.photo_collections);
  const coverPhoto =
    data.photo_collections.cover_photo || galleryPhotos[0] || null;

  const typeLabel = data.property_type
    ? getPropertyTypeLabel(data.property_type)
    : 'Property Category';
  const settingLabel = data.property_setting
    ? getPropertySettingLabel(data.property_setting)
    : null;

  const locationParts = [data.village, data.district, data.state]
    .map((p) => (p || '').trim())
    .filter(Boolean);
  const locationText =
    locationParts.length > 0
      ? locationParts.join(', ')
      : 'Village, District, State';

  const activeUnits =
    data.booking_arrangement === 'entire_property'
      ? data.rooms.slice(0, 1)
      : data.rooms;

  const validPrices = activeUnits
    .map((r) => Number(r.base_price))
    .filter((n) => Number.isFinite(n) && n >= 100);
  const lowestRate = validPrices.length > 0 ? Math.min(...validPrices) : null;

  const totalCapacity = activeUnits.reduce(
    (sum, r) => sum + (Number(r.max_guests) || 2),
    0
  );

  const combinedAmenities = getCombinedPropertyAmenities(data);

  return (
    <aside
      aria-label="Contextual Live Property Preview"
      data-testid="studio-live-preview"
      className="hidden xl:block w-80 2xl:w-96 shrink-0 border-l border-[#D9CCB8] bg-[#F5F0E6]/70 p-6"
    >
      <div className="sticky top-24 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#263D32]">
            Guest Card Preview
          </span>
          <span className="text-[11px] font-medium text-[#5C5449]">
            Updates live
          </span>
        </div>

        {/* Live Guest Card */}
        <div className="rounded-2xl bg-[#FFFDF9] border border-[#D9CCB8] shadow-sm overflow-hidden">
          {/* Cover Image Frame */}
          <div className="relative aspect-[16/10] bg-[#1A2B23] overflow-hidden">
            {coverPhoto ? (
              <img
                src={coverPhoto}
                alt={data.name || 'Property cover'}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-[#D9CCB8]/70 p-4 text-center">
                <ImageIcon className="w-8 h-8 mb-1.5 text-[#C55B23]" />
                <span className="text-xs font-medium">
                  Cover photograph will appear here once uploaded in Stage 06
                </span>
              </div>
            )}

            <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
              <span className="px-2.5 py-1 rounded-md bg-[#1A2B23]/90 backdrop-blur-xs text-[#FFFDF9] text-[10px] font-bold uppercase tracking-wider border border-white/15">
                {typeLabel}
              </span>
              {settingLabel && (
                <span className="px-2.5 py-1 rounded-md bg-[#263D32]/90 backdrop-blur-xs text-[#FFFDF9] text-[10px] font-semibold border border-white/15">
                  {settingLabel}
                </span>
              )}
            </div>
          </div>

          {/* Card Content */}
          <div className="p-4 space-y-3">
            <div>
              <div className="flex items-center gap-1 text-[11px] font-semibold text-[#C55B23]">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{locationText}</span>
              </div>
              <h3 className="font-serif text-xl font-bold text-[#29251F] mt-0.5 leading-snug">
                {data.name.trim() || 'Your Property Name'}
              </h3>
            </div>

            <p className="text-xs text-[#5C5449] line-clamp-2 leading-relaxed">
              {data.short_description.trim() ||
                data.description.trim() ||
                'Your short introduction and hospitality story will appear here for travelers browsing Uttarkunth Stays.'}
            </p>

            {/* Accommodation & Capacity Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-[#29251F]">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F5F0E6] border border-[#D9CCB8] font-medium">
                <BedDouble className="w-3.5 h-3.5 text-[#263D32]" />
                <span>
                  {data.booking_arrangement
                    ? getBookingArrangementLabel(data.booking_arrangement)
                    : 'Booking mode'}
                </span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F5F0E6] border border-[#D9CCB8] font-medium">
                <Users className="w-3.5 h-3.5 text-[#263D32]" />
                <span>
                  {activeUnits.length}{' '}
                  {activeUnits.length === 1 ? 'unit' : 'units'} &middot; Up to{' '}
                  {totalCapacity} guests
                </span>
              </span>
            </div>

            {/* Experience Tags */}
            {data.experience_tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {data.experience_tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#263D32]/10 text-[#263D32] text-[10px] font-semibold"
                  >
                    <Sparkles className="w-2.5 h-2.5 text-[#C55B23]" />
                    <span>{getExperienceTagLabel(tag)}</span>
                  </span>
                ))}
              </div>
            )}

            {/* Highlights or Amenities */}
            {combinedAmenities.length > 0 && (
              <div className="pt-2 border-t border-[#D9CCB8]/70 flex flex-wrap gap-1.5">
                {combinedAmenities.slice(0, 4).map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1 text-[11px] text-[#5C5449]"
                  >
                    <CheckCircle2 className="w-3 h-3 text-[#1F6A43] shrink-0" />
                    <span>{item}</span>
                  </span>
                ))}
                {combinedAmenities.length > 4 && (
                  <span className="text-[11px] font-semibold text-[#263D32]">
                    +{combinedAmenities.length - 4} more
                  </span>
                )}
              </div>
            )}

            {/* Starting Rate Footer */}
            <div className="pt-3 border-t border-[#D9CCB8] flex items-center justify-between">
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#5C5449]">
                  Starting From
                </span>
                {lowestRate ? (
                  <div className="flex items-baseline gap-1">
                    <span className="font-serif text-xl font-bold text-[#263D32] tabular-nums">
                      {formatINR(lowestRate)}
                    </span>
                    <span className="text-[11px] text-[#5C5449]">/ night</span>
                  </div>
                ) : (
                  <span className="text-xs font-medium text-[#5C5449]">
                    Set rate in Stage 04
                  </span>
                )}
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-[#263D32] text-[#FFFDF9] text-[10px] font-semibold">
                Direct Host Payment
              </span>
            </div>
          </div>
        </div>

        {/* Privacy & Curation Note */}
        <div className="p-3.5 rounded-xl bg-[#FFFDF9] border border-[#D9CCB8] flex items-start gap-2.5 text-xs text-[#5C5449]">
          <ShieldCheck className="w-4 h-4 text-[#263D32] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-[#29251F]">Privacy Protected:</strong> Your exact street address and Google Maps pin are never shown on public cards—only shared with confirmed guests.
          </p>
        </div>
      </div>
    </aside>
  );
}
