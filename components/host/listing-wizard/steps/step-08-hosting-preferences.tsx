'use client';

import React from 'react';
import {
  Phone,
  Bell,
  Clock,
  ShieldCheck,
  CreditCard,
  Check,
} from 'lucide-react';
import {
  CHECK_IN_TIME_OPTIONS,
  CHECK_OUT_TIME_OPTIONS,
  HOUSE_RULE_GROUPS,
} from '@/lib/listing/listing-categories';
import type { PropertyDraftData } from '@/lib/listing/listing-schema';

interface Step08HostingPreferencesProps {
  data: PropertyDraftData;
  onChange: (patch: Partial<PropertyDraftData>) => void;
  errors: Record<string, string>;
}

export function Step08HostingPreferences({
  data,
  onChange,
  errors,
}: Step08HostingPreferencesProps) {
  const updateHouseRule = (
    key: keyof PropertyDraftData['structured_house_rules'],
    value: string
  ) => {
    onChange({
      structured_house_rules: {
        ...data.structured_house_rules,
        [key]:
          data.structured_house_rules[key] === value &&
          key !== 'additional_rules'
            ? ''
            : value,
      },
    });
  };

  return (
    <div className="space-y-8" data-testid="studio-step-08">
      {/* A. Host Contact Information */}
      <section className="p-5 sm:p-6 rounded-2xl bg-[#FFFDF9] border border-[#D9CCB8] space-y-5">
        <div className="flex items-center gap-2">
          <Phone className="w-4 h-4 text-[#C55B23]" />
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#263D32]">
              Section A &middot; Host Contact Details
            </span>
            <h2 className="font-serif text-xl font-bold text-[#29251F]">
              Where should we reach you for booking requests?
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="studio-contact-phone"
              className="block text-xs font-bold uppercase tracking-wider text-[#263D32]"
            >
              Primary Phone Number *
            </label>
            <input
              id="studio-contact-phone"
              data-testid="studio-contact-phone-input"
              type="tel"
              value={data.contact_phone}
              onChange={(e) => {
                const nextPhone = e.target.value;
                onChange({
                  contact_phone: nextPhone,
                  contact_whatsapp: data.whatsapp_same_as_phone
                    ? nextPhone
                    : data.contact_whatsapp,
                });
              }}
              placeholder="+91 98160 XXXXX"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] text-sm text-[#29251F] focus:outline-none focus:border-[#263D32]"
            />
            {errors.contact_phone && (
              <p className="text-xs font-semibold text-[#9E3B24]">
                {errors.contact_phone}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="studio-contact-email"
              className="block text-xs font-bold uppercase tracking-wider text-[#263D32]"
            >
              Host Contact Email
            </label>
            <input
              id="studio-contact-email"
              data-testid="studio-contact-email-input"
              type="email"
              value={data.contact_email}
              onChange={(e) => onChange({ contact_email: e.target.value })}
              placeholder="yourname@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] text-sm text-[#29251F] focus:outline-none focus:border-[#263D32]"
            />
            {errors.contact_email && (
              <p className="text-xs font-semibold text-[#9E3B24]">
                {errors.contact_email}
              </p>
            )}
          </div>
        </div>

        {/* WhatsApp Number & Same-As-Phone Option */}
        <div className="p-4 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="studio-contact-whatsapp"
              className="text-xs font-bold uppercase tracking-wider text-[#263D32]"
            >
              WhatsApp Number for Instant Alerts
            </label>

            <label
              htmlFor="studio-whatsapp-same"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#29251F] cursor-pointer select-none"
            >
              <input
                id="studio-whatsapp-same"
                data-testid="studio-whatsapp-same-checkbox"
                type="checkbox"
                checked={data.whatsapp_same_as_phone}
                onChange={(e) => {
                  const checked = e.target.checked;
                  onChange({
                    whatsapp_same_as_phone: checked,
                    contact_whatsapp: checked
                      ? data.contact_phone
                      : data.contact_whatsapp,
                  });
                }}
                className="w-4 h-4 rounded border-[#263D32] text-[#263D32]"
              />
              <span>Same as primary phone number</span>
            </label>
          </div>

          <input
            id="studio-contact-whatsapp"
            data-testid="studio-contact-whatsapp-input"
            type="tel"
            disabled={data.whatsapp_same_as_phone}
            value={
              data.whatsapp_same_as_phone
                ? data.contact_phone
                : data.contact_whatsapp
            }
            onChange={(e) => onChange({ contact_whatsapp: e.target.value })}
            placeholder="+91 98160 XXXXX"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFDF9] border border-[#D9CCB8] text-sm text-[#29251F] disabled:opacity-65 focus:outline-none focus:border-[#263D32]"
          />

          {errors.contact_whatsapp && (
            <p className="text-xs font-semibold text-[#9E3B24]">
              {errors.contact_whatsapp}
            </p>
          )}
        </div>
      </section>

      {/* B. Booking Notifications */}
      <section className="p-5 sm:p-6 rounded-2xl bg-[#FFFDF9] border border-[#D9CCB8] space-y-4">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#C55B23]" />
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#263D32]">
              Section B &middot; Booking Alert Channels
            </span>
            <h2 className="font-serif text-xl font-bold text-[#29251F]">
              How should we notify you when a guest requests a stay?
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="p-4 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={data.notify_whatsapp}
              onChange={(e) => onChange({ notify_whatsapp: e.target.checked })}
              className="mt-0.5 w-4 h-4 rounded border-[#263D32] text-[#263D32]"
            />
            <div className="space-y-0.5">
              <span className="block text-xs sm:text-sm font-bold text-[#29251F]">
                WhatsApp Booking Alerts
              </span>
              <span className="block text-xs text-[#5C5449]">
                Receive reservation request notifications on WhatsApp (delivered whenever platform WhatsApp messaging is active).
              </span>
            </div>
          </label>

          <label className="p-4 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={data.notify_email}
              onChange={(e) => onChange({ notify_email: e.target.checked })}
              className="mt-0.5 w-4 h-4 rounded border-[#263D32] text-[#263D32]"
            />
            <div className="space-y-0.5">
              <span className="block text-xs sm:text-sm font-bold text-[#29251F]">
                Email Notifications
              </span>
              <span className="block text-xs text-[#5C5449]">
                Receive detailed booking summaries, guest dates and moderation updates by email.
              </span>
            </div>
          </label>
        </div>
      </section>

      {/* C. Check-In & Check-Out Times */}
      <section className="p-5 sm:p-6 rounded-2xl bg-[#FFFDF9] border border-[#D9CCB8] space-y-4">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#C55B23]" />
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#263D32]">
              Section C &middot; Arrival &amp; Departure Schedule
            </span>
            <h2 className="font-serif text-xl font-bold text-[#29251F]">
              Standard Check-In &amp; Check-Out Times
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="studio-checkin-time"
              className="block text-xs font-bold uppercase tracking-wider text-[#263D32]"
            >
              Standard Check-In Time *
            </label>
            <select
              id="studio-checkin-time"
              value={data.check_in_time}
              onChange={(e) => onChange({ check_in_time: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] text-sm text-[#29251F] focus:outline-none focus:border-[#263D32]"
            >
              {CHECK_IN_TIME_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="studio-checkout-time"
              className="block text-xs font-bold uppercase tracking-wider text-[#263D32]"
            >
              Standard Check-Out Time *
            </label>
            <select
              id="studio-checkout-time"
              value={data.check_out_time}
              onChange={(e) => onChange({ check_out_time: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] text-sm text-[#29251F] focus:outline-none focus:border-[#263D32]"
            >
              {CHECK_OUT_TIME_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* D. Structured House Rules */}
      <section className="p-5 sm:p-6 rounded-2xl bg-[#FFFDF9] border border-[#D9CCB8] space-y-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#C55B23]" />
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#263D32]">
              Section D &middot; House Rules &amp; Respectful Guidelines
            </span>
            <h2 className="font-serif text-xl font-bold text-[#29251F]">
              Set Clear Expectations for Visiting Guests
            </h2>
          </div>
        </div>

        <div className="space-y-4">
          {HOUSE_RULE_GROUPS.map((group) => {
            const currentVal = data.structured_house_rules[group.key];
            return (
              <div key={group.key} className="space-y-2">
                <span className="block text-xs font-bold uppercase tracking-wider text-[#263D32]">
                  {group.label}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {group.options.map((opt) => {
                    const isSelected = currentVal === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => updateHouseRule(group.key, opt)}
                        className={`text-left p-3 rounded-xl border text-xs transition-all flex items-center justify-between gap-2 cursor-pointer ${
                          isSelected
                            ? 'bg-[#263D32] text-[#FFFDF9] border-[#263D32] font-semibold'
                            : 'bg-[#F5F0E6] text-[#29251F] border-[#D9CCB8] hover:border-[#263D32]/50'
                        }`}
                      >
                        <span className="leading-snug">{opt}</span>
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-[#C55B23] shrink-0 stroke-[2.5]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="space-y-1.5 pt-2 border-t border-[#D9CCB8]">
          <label
            htmlFor="studio-additional-rules"
            className="block text-xs font-bold uppercase tracking-wider text-[#263D32]"
          >
            Additional Property-Specific Guidelines (Optional)
          </label>
          <textarea
            id="studio-additional-rules"
            rows={3}
            value={data.structured_house_rules.additional_rules}
            onChange={(e) =>
              updateHouseRule('additional_rules', e.target.value)
            }
            placeholder="e.g., Please carry a valid government photo ID for check-in; forest checkpost closes at 8:00 PM; remove outdoor trekking shoes inside wooden rooms..."
            className="w-full p-3.5 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] text-sm text-[#29251F] focus:outline-none focus:border-[#263D32]"
          />
        </div>
      </section>

      {/* E. Booking Model Reminder Note */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#263D32] text-[#FFFDF9] flex items-start gap-3.5">
        <CreditCard className="w-5 h-5 text-[#C55B23] shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs">
          <strong className="block text-sm font-serif">
            Direct Host Payment &amp; Request-Based Autonomy
          </strong>
          <p className="text-[#D9CCB8] leading-relaxed">
            Bookings on Uttarkunth are request-based. You review each reservation request and confirm availability before a booking is finalized. Guests pay you directly at the property upon arrival—no online commission is deducted from guest stay payments.
          </p>
        </div>
      </div>
    </div>
  );
}
