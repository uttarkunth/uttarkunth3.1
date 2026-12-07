'use client';

import React from 'react';
import {
  MapPin,
  ShieldCheck,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { HIMALAYAN_STATES_SUGGESTIONS } from '@/lib/listing/listing-categories';
import type { PropertyDraftData } from '@/lib/listing/listing-schema';
import { validateGoogleMapsUrl } from '@/lib/validations';

interface Step02LocationSurroundingsProps {
  data: PropertyDraftData;
  onChange: (patch: Partial<PropertyDraftData>) => void;
  errors: Record<string, string>;
}

export function Step02LocationSurroundings({
  data,
  onChange,
  errors,
}: Step02LocationSurroundingsProps) {
  const mapsValidation = data.google_maps_url.trim()
    ? validateGoogleMapsUrl(data.google_maps_url)
    : null;

  return (
    <div className="space-y-8" data-testid="studio-step-02">
      {/* Public vs Private Location Privacy Explanation */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#FFFDF9] border border-[#D9CCB8] flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#263D32] text-[#FFFDF9] flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5 text-[#C55B23]" />
        </div>
        <div className="space-y-1">
          <h2 className="font-serif text-lg font-bold text-[#29251F]">
            How Uttarkunth Protects Your Property&apos;s Exact Address
          </h2>
          <p className="text-xs text-[#5C5449] leading-relaxed">
            Public browse cards and property pages display only your <strong className="text-[#29251F]">Village or Town, District and State</strong>. Your exact approach road, landmark and verified Google Maps pin are stored privately and shared only with platform curators and guests with a confirmed booking.
          </p>
        </div>
      </div>

      {/* Section 1: Public Region & Settlement */}
      <section className="p-5 sm:p-6 rounded-2xl bg-[#FFFDF9] border border-[#D9CCB8] space-y-5">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#263D32]">
            Part A &middot; Public Region &amp; Settlement
          </span>
          <h3 className="font-serif text-xl font-bold text-[#29251F] mt-0.5">
            Regional Geography
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Country */}
          <div className="space-y-1.5">
            <label
              htmlFor="studio-country"
              className="block text-xs font-bold uppercase tracking-wider text-[#263D32]"
            >
              Country
            </label>
            <input
              id="studio-country"
              type="text"
              value={data.country}
              onChange={(e) => onChange({ country: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] text-sm text-[#29251F] focus:outline-none focus:border-[#263D32]"
            />
          </div>

          {/* State */}
          <div className="space-y-1.5">
            <label
              htmlFor="studio-state"
              className="block text-xs font-bold uppercase tracking-wider text-[#263D32]"
            >
              State / Union Territory *
            </label>
            <input
              id="studio-state"
              data-testid="studio-state-input"
              list="himalayan-states-datalist"
              type="text"
              value={data.state}
              onChange={(e) => onChange({ state: e.target.value })}
              placeholder="e.g., Himachal Pradesh or Uttarakhand"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] text-sm text-[#29251F] focus:outline-none focus:border-[#263D32]"
            />
            <datalist id="himalayan-states-datalist">
              {HIMALAYAN_STATES_SUGGESTIONS.map((st) => (
                <option key={st} value={st} />
              ))}
            </datalist>
            {errors.state && (
              <p className="text-xs font-semibold text-[#9E3B24]">
                {errors.state}
              </p>
            )}
          </div>

          {/* District */}
          <div className="space-y-1.5">
            <label
              htmlFor="studio-district"
              className="block text-xs font-bold uppercase tracking-wider text-[#263D32]"
            >
              District *
            </label>
            <input
              id="studio-district"
              data-testid="studio-district-input"
              type="text"
              value={data.district}
              onChange={(e) => onChange({ district: e.target.value })}
              placeholder="e.g., Kullu, Shimla, Uttarkashi, Chamoli"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] text-sm text-[#29251F] focus:outline-none focus:border-[#263D32]"
            />
            {errors.district && (
              <p className="text-xs font-semibold text-[#9E3B24]">
                {errors.district}
              </p>
            )}
          </div>

          {/* Village or Town */}
          <div className="space-y-1.5">
            <label
              htmlFor="studio-village"
              className="block text-xs font-bold uppercase tracking-wider text-[#263D32]"
            >
              Village or Town *
            </label>
            <input
              id="studio-village"
              data-testid="studio-village-input"
              type="text"
              value={data.village}
              onChange={(e) => onChange({ village: e.target.value })}
              placeholder="e.g., Jari, Kalga, Sankri, Harsil"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] text-sm text-[#29251F] focus:outline-none focus:border-[#263D32]"
            />
            {errors.village && (
              <p className="text-xs font-semibold text-[#9E3B24]">
                {errors.village}
              </p>
            )}
          </div>
        </div>

        {/* Locality / Valley Area */}
        <div className="space-y-1.5">
          <label
            htmlFor="studio-locality"
            className="block text-xs font-bold uppercase tracking-wider text-[#263D32]"
          >
            Valley / Sub-Locality (Optional)
          </label>
          <input
            id="studio-locality"
            type="text"
            value={data.locality}
            onChange={(e) => onChange({ locality: e.target.value })}
            placeholder="e.g., Parvati Valley, Tirthan Valley, Harsil Valley"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] text-sm text-[#29251F] focus:outline-none focus:border-[#263D32]"
          />
        </div>
      </section>

      {/* Section 2: Private Exact Address & Verified Google Maps Link */}
      <section className="p-5 sm:p-6 rounded-2xl bg-[#FFFDF9] border border-[#D9CCB8] space-y-5">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#C55B23]">
            Part B &middot; Private Arrival Details &amp; Verified Map Pin
          </span>
          <h3 className="font-serif text-xl font-bold text-[#29251F] mt-0.5">
            Exact Address, Landmark &amp; Google Maps Share Link
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="studio-exact-address"
              className="block text-xs font-bold uppercase tracking-wider text-[#263D32]"
            >
              Exact Property Address &amp; Approach Directions *
            </label>
            <textarea
              id="studio-exact-address"
              data-testid="studio-exact-address-input"
              rows={3}
              value={data.exact_address}
              onChange={(e) => onChange({ exact_address: e.target.value })}
              placeholder="House/plot name, approach road or trail instructions from the nearest roadhead..."
              className="w-full p-3.5 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] text-sm text-[#29251F] focus:outline-none focus:border-[#263D32]"
            />
            {errors.exact_address && (
              <p className="text-xs font-semibold text-[#9E3B24]">
                {errors.exact_address}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="studio-landmark"
              className="block text-xs font-bold uppercase tracking-wider text-[#263D32]"
            >
              Nearby Landmark (Optional)
            </label>
            <textarea
              id="studio-landmark"
              rows={3}
              value={data.landmark}
              onChange={(e) => onChange({ landmark: e.target.value })}
              placeholder="e.g., 200m uphill from the village temple or beside the wooden suspension bridge..."
              className="w-full p-3.5 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] text-sm text-[#29251F] focus:outline-none focus:border-[#263D32]"
            />
          </div>
        </div>

        {/* Google Maps Share Link + Instructions + Test Button */}
        <div className="p-4 sm:p-5 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] space-y-4">
          <div className="space-y-1">
            <label
              htmlFor="studio-google-maps-url"
              className="block text-xs font-bold uppercase tracking-wider text-[#263D32]"
            >
              Google Maps Share Link *
            </label>
            <p className="text-xs text-[#5C5449] leading-relaxed">
              Open <strong className="text-[#29251F]">Google Maps</strong> on your phone or computer &rarr; drop a pin on your exact property entrance &rarr; tap <strong className="text-[#29251F]">Share</strong> &rarr; copy the link (`https://maps.app.goo.gl/...` or `https://www.google.com/maps/...`) and paste it below.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <MapPin className="w-4 h-4 text-[#C55B23] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="studio-google-maps-url"
                data-testid="studio-google-maps-input"
                type="url"
                value={data.google_maps_url}
                onChange={(e) => {
                  const nextUrl = e.target.value;
                  onChange({
                    google_maps_url: nextUrl,
                    location_confirmed:
                      nextUrl.trim() === data.google_maps_url.trim()
                        ? data.location_confirmed
                        : false,
                  });
                }}
                placeholder="https://maps.app.goo.gl/..."
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#FFFDF9] border border-[#D9CCB8] text-sm text-[#29251F] focus:outline-none focus:border-[#263D32]"
              />
            </div>

            {mapsValidation?.valid && mapsValidation.normalizedUrl && (
              <a
                href={mapsValidation.normalizedUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="studio-test-maps-link"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#263D32] hover:bg-[#1A2B23] text-[#FFFDF9] text-xs font-semibold transition-colors shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#C55B23]" />
                <span>Test Link in Google Maps</span>
              </a>
            )}
          </div>

          {mapsValidation && (
            <div className="flex items-center gap-1.5 text-xs">
              {mapsValidation.valid ? (
                <span className="inline-flex items-center gap-1.5 text-[#1F6A43] font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Valid Google Maps share link detected</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[#9E3B24] font-semibold">
                  <AlertCircle className="w-4 h-4" />
                  <span>{mapsValidation.error}</span>
                </span>
              )}
            </div>
          )}

          {errors.google_maps_url && !mapsValidation?.valid && (
            <p className="text-xs font-semibold text-[#9E3B24]">
              {errors.google_maps_url}
            </p>
          )}

          {/* Explicit Location Confirmation Checkbox */}
          <label
            htmlFor="studio-location-confirmed"
            className="flex items-start gap-2.5 pt-2 border-t border-[#D9CCB8] cursor-pointer select-none"
          >
            <input
              id="studio-location-confirmed"
              data-testid="studio-location-confirmed-checkbox"
              type="checkbox"
              checked={data.location_confirmed}
              onChange={(e) =>
                onChange({ location_confirmed: e.target.checked })
              }
              className="mt-0.5 w-4 h-4 rounded border-[#263D32] text-[#263D32] focus:ring-[#263D32]"
            />
            <span className="text-xs text-[#29251F] font-medium leading-relaxed">
              I have tested this Google Maps link and confirm the pin opens at my actual property location or nearest roadhead approach.
            </span>
          </label>

          {errors.location_confirmed && (
            <p className="text-xs font-semibold text-[#9E3B24]">
              {errors.location_confirmed}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
