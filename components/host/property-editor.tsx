'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AMENITIES_LIST, PROPERTY_TYPES } from '@/lib/constants';
import {
  ALL_STRUCTURED_AMENITIES,
  BOOKING_ARRANGEMENT_OPTIONS,
  EXPERIENCE_TAG_OPTIONS,
  PROPERTY_SETTING_OPTIONS,
} from '@/lib/listing/listing-categories';
import { formatINR } from '@/lib/utils';
import {
  Save, AlertTriangle, CheckCircle2, Trash2, PlusCircle,
  Eye, ArrowLeft, Image as ImageIcon, BedDouble, ShieldAlert, Sparkles,
  Phone, MessageSquare, Mail, Clock, MapPin, ChevronDown, ChevronUp, ExternalLink
} from 'lucide-react';
import { PhotoUploader } from '@/components/host/photo-uploader';
import { validateGoogleMapsUrl } from '@/lib/validations';

interface RoomUnit {
  id?: string;
  room_name: string;
  description?: string;
  max_guests: number;
  base_price: number;
  attached_washroom?: boolean;
  view_type?: string;
  bed_type?: string;
  photos?: string[];
  washroom_photos?: string[];
  active: boolean;
  deleted?: boolean;
}

const VIEW_TYPE_OPTIONS = [
  { value: 'mountain', label: 'Snow-Capped Mountain View' },
  { value: 'valley', label: 'Lush Pine Valley View' },
  { value: 'river', label: 'River / Stream View' },
  { value: 'garden', label: 'Apple Orchard / Garden View' },
  { value: 'forest', label: 'Deodar Forest View' },
  { value: 'village', label: 'Traditional Village View' },
  { value: 'courtyard', label: 'Inner Stone Courtyard View' },
  { value: 'none', label: 'Standard Room' },
];

const BED_OPTIONS = [
  'King / Double Bed',
  'Queen Bed',
  'Twin Single Beds',
  'King Bed + Single Bed (Triple)',
  'Traditional Himachali Wooden Bedding',
  'Family Suite (2 Double Beds)',
];

interface PropertyEditorProps {
  initialProperty?: any;
  initialProperties?: any[];
  isAdmin?: boolean;
}

export function PropertyEditor({
  initialProperty: initialPropSingle,
  initialProperties,
}: PropertyEditorProps) {
  const router = useRouter();
  const initialProperty = initialPropSingle || initialProperties?.[0] || {};
  const pendingChanges = initialProperty.pending_changes && typeof initialProperty.pending_changes === 'object' ? initialProperty.pending_changes : {};
  const stagedValue = (key: string, fallback: any) => Object.prototype.hasOwnProperty.call(pendingChanges, key) ? pendingChanges[key] : fallback;
  const stagedLocation = pendingChanges.location && typeof pendingChanges.location === 'object' ? pendingChanges.location : {};
  const roomSource = Array.isArray(pendingChanges.rooms) ? pendingChanges.rooms : initialProperty.room_units;

  // Operational State
  const [shortDescription, setShortDescription] = useState(
    stagedValue('short_description', initialProperty.short_description || '') || ''
  );
  const [description, setDescription] = useState(stagedValue('description', initialProperty.description || '') || '');
  const [propertyHighlights, setPropertyHighlights] = useState<string[]>(
    Array.isArray(stagedValue('property_highlights', initialProperty.property_highlights))
      ? stagedValue('property_highlights', initialProperty.property_highlights)
      : []
  );
  const [highlightInput, setHighlightInput] = useState('');
  const [amenities, setAmenities] = useState<string[]>(
    Array.isArray(stagedValue('amenities', initialProperty.amenities)) ? stagedValue('amenities', initialProperty.amenities) : []
  );
  const [experienceTags, setExperienceTags] = useState<string[]>(
    Array.isArray(stagedValue('experience_tags', initialProperty.experience_tags))
      ? stagedValue('experience_tags', initialProperty.experience_tags)
      : []
  );
  const [photos, setPhotos] = useState<string[]>(
    Array.isArray(stagedValue('photos', initialProperty.photos)) ? stagedValue('photos', initialProperty.photos) : []
  );
  const [sharedWashroomPhotos, setSharedWashroomPhotos] = useState<string[]>(
    Array.isArray(stagedValue('shared_washroom_photos', initialProperty.shared_washroom_photos)) ? stagedValue('shared_washroom_photos', initialProperty.shared_washroom_photos) : []
  );
  const [coverPhoto, setCoverPhoto] = useState<string>(
    stagedValue('cover_photo', initialProperty.cover_photo || (Array.isArray(initialProperty.photos) ? initialProperty.photos[0] : '') || '') || ''
  );

  // Structural & Private Location State
  const [name, setName] = useState(stagedValue('name', initialProperty.name || '') || '');
  const [address, setAddress] = useState(
    stagedLocation.exact_address ?? initialProperty.pending_exact_address ?? initialProperty.exact_address ?? initialProperty.address ?? ''
  );
  const [googleMapsUrl, setGoogleMapsUrl] = useState(
    stagedLocation.google_maps_url ?? initialProperty.pending_google_maps_url ?? initialProperty.google_maps_url ?? ''
  );
  const [locationConfirmed, setLocationConfirmed] = useState(
    Boolean(stagedLocation.location_confirmed ?? (initialProperty.location_confirmed && initialProperty.google_maps_url))
  );
  const [mapsLinkError, setMapsLinkError] = useState<string | null>(null);
  const [village, setVillage] = useState(stagedValue('village', initialProperty.village || '') || '');
  const [district, setDistrict] = useState(stagedValue('district', initialProperty.district || 'Uttarkashi') || '');
  const [state, setState] = useState(stagedValue('state', initialProperty.state || 'Uttarakhand') || '');
  const [propertyType, setPropertyType] = useState(stagedValue('property_type', initialProperty.property_type || 'homestay') || 'homestay');
  const [otherPropertyTypeDetails, setOtherPropertyTypeDetails] = useState(
    stagedValue('other_property_type_details', initialProperty.other_property_type_details || '') || ''
  );
  const [propertySetting, setPropertySetting] = useState(
    stagedValue('property_setting', initialProperty.property_setting || 'mountain') || 'mountain'
  );
  const [bookingArrangement, setBookingArrangement] = useState(
    stagedValue('booking_arrangement', initialProperty.booking_arrangement || 'individual_rooms') || 'individual_rooms'
  );

  // Contact & Notifications State
  const [contactPhone, setContactPhone] = useState(stagedValue('contact_phone', initialProperty.contact_phone || '') || '');
  const [contactWhatsapp, setContactWhatsapp] = useState(stagedValue('contact_whatsapp', initialProperty.contact_whatsapp || '') || '');
  const [contactEmail, setContactEmail] = useState(stagedValue('contact_email', initialProperty.contact_email || '') || '');
  const [notifyEmail, setNotifyEmail] = useState(stagedValue('notify_email', initialProperty.notify_email ?? true));
  const [notifyWhatsapp, setNotifyWhatsapp] = useState(stagedValue('notify_whatsapp', initialProperty.notify_whatsapp ?? false));
  const [houseRules, setHouseRules] = useState(stagedValue('house_rules', initialProperty.house_rules || '') || '');
  const [checkInTime, setCheckInTime] = useState(stagedValue('check_in_time', initialProperty.check_in_time || '12:00 PM') || '');
  const [checkOutTime, setCheckOutTime] = useState(stagedValue('check_out_time', initialProperty.check_out_time || '11:00 AM') || '');

  // Room Units State
  const [rooms, setRooms] = useState<RoomUnit[]>(
    Array.isArray(roomSource) && roomSource.length > 0
      ? roomSource.map((r: any) => ({
          id: r.id,
          room_name: r.room_name || 'Room',
          description: r.description || '',
          max_guests: Number(r.max_guests) || 2,
          base_price: Number(r.base_price) || 1500,
          attached_washroom: Boolean(r.attached_washroom),
          view_type: r.view_type || 'mountain',
          bed_type: r.bed_type || 'King / Double Bed',
          photos: Array.isArray(r.photos) ? r.photos : [],
          washroom_photos: Array.isArray(r.washroom_photos) ? r.washroom_photos : [],
          active: r.active !== undefined ? Boolean(r.active) : true,
          deleted: Boolean(r.deleted),
        }))
      : [
          {
            room_name: 'Room 1 - Mountain View Deluxe',
            description: 'Comfortable Himalayan room with scenic mountain views',
            max_guests: 2,
            base_price: 1500,
            attached_washroom: true,
            view_type: 'mountain',
            bed_type: 'King / Double Bed',
            photos: [],
            washroom_photos: [],
            active: true,
          },
        ]
  );

  // Expanded room indices for inline detail editing
  const [expandedRoomIndices, setExpandedRoomIndices] = useState<number[]>([0]);

  // Saving state
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const toggleAmenity = (item: string) => {
    setAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  const toggleExperienceTag = (slug: string) => {
    setExperienceTags((prev) =>
      prev.includes(slug) ? prev.filter((t) => t !== slug) : [...prev, slug]
    );
  };

  const handleAddHighlight = () => {
    const trimmed = highlightInput.trim();
    if (!trimmed || propertyHighlights.length >= 4 || propertyHighlights.includes(trimmed)) return;
    setPropertyHighlights((prev) => [...prev, trimmed]);
    setHighlightInput('');
  };

  const handleRemoveHighlight = (index: number) => {
    setPropertyHighlights((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleRoomExpand = (idx: number) => {
    setExpandedRoomIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const updateRoomField = (idx: number, field: keyof RoomUnit, value: any) => {
    setRooms((prev) => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [field]: value, ...(field === 'attached_washroom' && !value ? { washroom_photos: [] } : {}) };
      return copy;
    });
  };

  const handleAddRoom = () => {
    const nextIdx = rooms.length + 1;
    setRooms((prev) => [
      ...prev,
      {
        room_name: `Room ${nextIdx} - Mountain View`,
        description: 'Peaceful room with mountain vista.',
        max_guests: 2,
        base_price: 1800,
        attached_washroom: true,
        view_type: 'mountain',
        bed_type: 'King / Double Bed',
        photos: [],
        washroom_photos: [],
        active: true,
      },
    ]);
    setExpandedRoomIndices((prev) => [...prev, rooms.length]);
  };

  const handleDeleteRoom = (idx: number) => {
    const room = rooms[idx];
    if (room.id) {
      // Mark as deleted so backend deletes it from DB
      setRooms((prev) => {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], deleted: true };
        return copy;
      });
    } else {
      // Unsaved new room: just remove from state
      setRooms((prev) => prev.filter((_, i) => i !== idx));
    }
  };

  const handleTestGoogleMapsLink = () => {
    setMapsLinkError(null);
    const check = validateGoogleMapsUrl(googleMapsUrl);
    if (!check.valid || !check.normalizedUrl) {
      setMapsLinkError(
        check.error ||
          'Please enter a valid Google Maps share link (for example, https://maps.app.goo.gl/... or https://www.google.com/maps/...).'
      );
      return;
    }
    window.open(check.normalizedUrl, '_blank', 'noopener,noreferrer');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setMapsLinkError(null);

    const trimmedMapsUrl = googleMapsUrl.trim();
    const initialMapsUrl = (initialProperty.google_maps_url || '').trim();
    const isMapsUrlChanged = trimmedMapsUrl !== initialMapsUrl;

    if (trimmedMapsUrl !== '') {
      const mapsCheck = validateGoogleMapsUrl(trimmedMapsUrl);
      if (!mapsCheck.valid || !mapsCheck.normalizedUrl) {
        const errMsg =
          mapsCheck.error ||
          'Please enter a valid Google Maps share link (for example, https://maps.app.goo.gl/... or https://www.google.com/maps/...).';
        setMapsLinkError(errMsg);
        setMessage({ type: 'error', text: errMsg });
        setSaving(false);
        return;
      }

      if (isMapsUrlChanged && !locationConfirmed) {
        const confirmErr =
          'Please confirm that your Google Maps link points to your actual property location.';
        setMapsLinkError(confirmErr);
        setMessage({ type: 'error', text: confirmErr });
        setSaving(false);
        return;
      }
    }

    try {
      const payload = {
        name,
        short_description: shortDescription.trim() || null,
        description,
        property_highlights: propertyHighlights,
        address,
        village,
        district,
        state,
        google_maps_url: trimmedMapsUrl || undefined,
        location_confirmed: locationConfirmed,
        cover_photo: coverPhoto || photos[0] || null,
        property_type: propertyType,
        other_property_type_details:
          propertyType === 'other' && otherPropertyTypeDetails.trim()
            ? otherPropertyTypeDetails.trim()
            : null,
        property_setting: propertySetting,
        booking_arrangement: bookingArrangement,
        experience_tags: experienceTags,
        amenities,
        photos,
        shared_washroom_photos: sharedWashroomPhotos,
        rooms: rooms.map((r) => ({
          ...r,
          base_price: Number(r.base_price),
          max_guests: Number(r.max_guests),
          photos: r.photos || [],
          washroom_photos: r.attached_washroom ? (r.washroom_photos || []) : [],
        })),
        contact_phone: contactPhone,
        contact_whatsapp: contactWhatsapp,
        contact_email: contactEmail,
        notify_email: notifyEmail,
        notify_whatsapp: notifyWhatsapp,
        house_rules: houseRules,
        check_in_time: checkInTime,
        check_out_time: checkOutTime,
      };

      const res = await fetch(`/api/host/properties/${initialProperty.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Failed to save property changes');
      }

      setMessage({
        type: 'success',
        text: data.staged_for_review
          ? 'Your complete changes are submitted for Uttarkunth approval. The existing live listing has not been changed.'
          : (data.message || 'Unpublished application changes saved. The listing remains hidden until approved.'),
      });
      router.refresh();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Save failed' });
    } finally {
      setSaving(false);
    }
  };

  const visibleRooms = rooms.filter((r) => !r.deleted);
  const getOtherRoomPhotoUrls = (roomIndex: number) => rooms.filter((r, index) => index !== roomIndex && !r.deleted).flatMap((r) => [...(r.photos || []), ...(r.attached_washroom ? (r.washroom_photos || []) : [])]);
  const allRoomPhotoUrls = rooms.filter((r) => !r.deleted).flatMap((r) => [...(r.photos || []), ...(r.attached_washroom ? (r.washroom_photos || []) : [])]);

  return (
    <form onSubmit={handleSave} className="space-y-8">
      {/* Top Banner & Status */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-forest/15 shadow-soft space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-forest/10">
          <div>
            <Link
              href="/account/stays/host/properties"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal-muted hover:text-forest transition-colors mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Properties Catalog</span>
            </Link>
            <h1 className="font-serif text-3xl font-bold text-forest">{initialProperty.name}</h1>
            <p className="text-xs text-charcoal-muted mt-0.5">
              Property ID: <span className="font-mono">{initialProperty.id}</span> • Status:{' '}
              <span className="font-bold uppercase text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                {initialProperty.moderation_status}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/stays/${initialProperty.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-forest bg-warm-canvas hover:bg-forest/10 border border-forest/20 rounded-xl transition-all"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Public Listing</span>
            </Link>

            <button suppressHydrationWarning
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 bg-forest hover:bg-forest-hover text-white text-xs font-semibold rounded-xl shadow-xs transition-all disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save All Changes'}</span>
            </button>
          </div>
        </div>

        {initialProperty.pending_changes_status === 'rejected' && initialProperty.pending_changes && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-900 space-y-2">
            <strong className="block">Administrator corrections requested</strong>
            <p className="leading-relaxed whitespace-pre-wrap">{initialProperty.pending_changes_admin_notes || initialProperty.moderation_notes || 'Please review the administrator feedback and update your proposal.'}</p>
            <p className="font-medium">Your rejected proposal has been kept here for editing. Make the requested corrections and select Save All Changes to send it back for approval. Nothing changes on the live listing until approved.</p>
          </div>
        )}
        {initialProperty.pending_changes_status === 'pending' && initialProperty.pending_changes && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 space-y-1">
            <strong>Changes awaiting Uttarkunth approval</strong>
            <p>Your proposed property, room, rate and photo updates are staged for review. Your currently approved listing remains live and unchanged until approval.</p>
          </div>
        )}

        {message && (
          <div
            className={`p-4 rounded-2xl text-xs flex items-center gap-2 ${
              message.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        )}
      </div>

      {/* Section 1: Room Units & Inventory Management */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-forest/15 shadow-soft space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-forest/10">
          <div>
            <h2 className="font-serif text-2xl font-bold text-forest flex items-center gap-2">
              <BedDouble className="w-5 h-5 text-ukorange" />
              <span>Manage Room Inventory &amp; Nightly Rates ({visibleRooms.length} Rooms)</span>
            </h2>
            <p className="text-xs text-charcoal-muted">
              Edit rates, max guests, attached washrooms, and upload bedroom &amp; washroom photos per room.
            </p>
          </div>

          <button suppressHydrationWarning
            type="button"
            onClick={handleAddRoom}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-forest hover:bg-forest-hover text-white text-xs font-semibold rounded-xl shadow-xs transition-all self-start sm:self-auto"
          >
            <PlusCircle className="w-3.5 h-3.5 text-ukorange" />
            <span>Add New Room Unit</span>
          </button>
        </div>

        <div className="space-y-6">
          {rooms.map((room, idx) => {
            if (room.deleted) {
              return (
                <div key={room.id || idx} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
                  <div>
                    <p className="text-xs font-semibold text-amber-950">{room.room_name} — proposed for removal</p>
                    <p className="mt-1 text-[11px] text-amber-900/80">This room is part of your pending proposal and has not been removed from the live listing. Restore it here if you need to correct the proposal.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateRoomField(idx, 'deleted', false)}
                    className="shrink-0 rounded-lg border border-forest/20 bg-white px-3 py-2 text-xs font-semibold text-forest hover:bg-forest/5"
                  >
                    Restore this room
                  </button>
                </div>
              );
            }
            const isExpanded = expandedRoomIndices.includes(idx);

            return (
              <div
                key={room.id || idx}
                className="p-5 sm:p-6 bg-ivory-warm/60 rounded-2xl border border-forest/20 space-y-4 transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-forest/10">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-forest text-white text-xs font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <div>
                      <h3 className="font-serif text-lg font-bold text-forest">{room.room_name}</h3>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-charcoal-muted mt-0.5">
                        <span className="font-semibold text-emerald-800">
                          ₹{room.base_price.toLocaleString('en-IN')}/night
                        </span>
                        <span>•</span>
                        <span>Max {room.max_guests} Guests</span>
                        <span>•</span>
                        <span className={room.attached_washroom ? 'text-emerald-700 font-medium' : 'text-stone-500'}>
                          {room.attached_washroom ? 'Attached Washroom' : 'Shared Washroom'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <button suppressHydrationWarning
                      type="button"
                      onClick={() => updateRoomField(idx, 'active', !room.active)}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors ${
                        room.active
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-stone-100 text-stone-600 border border-stone-200'
                      }`}
                    >
                      {room.active ? 'Active' : 'Paused'}
                    </button>

                    <button suppressHydrationWarning
                      type="button"
                      onClick={() => toggleRoomExpand(idx)}
                      className="p-1.5 text-stone-600 hover:text-forest bg-white border border-stone-200 rounded-lg transition"
                      title={isExpanded ? 'Collapse' : 'Expand full room editor'}
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>

                    {visibleRooms.length > 1 && (
                      <button suppressHydrationWarning
                        type="button"
                        onClick={() => handleDeleteRoom(idx)}
                        className="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition"
                        title="Delete Room"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Inline Editing Fields (Expanded) */}
                {isExpanded && (
                  <div className="space-y-4 pt-2">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold text-charcoal mb-1">
                          Room Name / Title *
                        </label>
                        <input suppressHydrationWarning
                          type="text"
                          value={room.room_name}
                          onChange={(e) => updateRoomField(idx, 'room_name', e.target.value)}
                          className="w-full p-2.5 text-xs bg-white border border-forest/20 rounded-xl focus:outline-none focus:border-forest font-semibold"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-charcoal mb-1">
                          Nightly Rate (₹) *
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-2.5 text-xs text-charcoal-muted">₹</span>
                          <input suppressHydrationWarning
                            type="number"
                            value={room.base_price}
                            onChange={(e) => updateRoomField(idx, 'base_price', Number(e.target.value))}
                            min={100}
                            className="w-full pl-7 pr-3 py-2.5 text-xs bg-white border border-forest/20 rounded-xl focus:outline-none focus:border-forest font-bold"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-charcoal mb-1">
                          Max Guests
                        </label>
                        <input suppressHydrationWarning
                          type="number"
                          value={room.max_guests}
                          onChange={(e) => updateRoomField(idx, 'max_guests', Number(e.target.value))}
                          min={1}
                          max={16}
                          className="w-full p-2.5 text-xs bg-white border border-forest/20 rounded-xl focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-charcoal mb-1">
                          Himalayan View
                        </label>
                        <select suppressHydrationWarning
                          value={room.view_type || 'mountain'}
                          onChange={(e) => updateRoomField(idx, 'view_type', e.target.value)}
                          className="w-full p-2.5 text-xs bg-white border border-forest/20 rounded-xl focus:outline-none"
                        >
                          {VIEW_TYPE_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-charcoal mb-1">
                          Bedding Setup
                        </label>
                        <select suppressHydrationWarning
                          value={room.bed_type || 'King / Double Bed'}
                          onChange={(e) => updateRoomField(idx, 'bed_type', e.target.value)}
                          className="w-full p-2.5 text-xs bg-white border border-forest/20 rounded-xl focus:outline-none"
                        >
                          {BED_OPTIONS.map((b) => (
                            <option key={b} value={b}>
                              {b}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Washroom type controls whether this room needs a private washroom gallery. */}
                      <div className="sm:col-span-3 rounded-xl border border-forest/15 bg-white p-4 space-y-3">
                        <div>
                          <span className="block text-sm font-bold text-forest">Does this room have a private attached washroom?</span>
                          <span className="mt-1 block text-xs text-charcoal-muted">
                            Choose Yes only when the bathroom is exclusively attached to this room. Choose No when guests use the property’s common washroom.
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <label className={`flex items-start gap-2.5 rounded-lg border p-3 cursor-pointer transition-colors ${room.attached_washroom ? 'border-forest bg-forest/5' : 'border-forest/15 hover:border-forest/35'}`}>
                            <input suppressHydrationWarning
                              type="radio"
                              name={`attached-washroom-${room.id || idx}`}
                              value="yes"
                              checked={Boolean(room.attached_washroom)}
                              onChange={() => updateRoomField(idx, 'attached_washroom', true)}
                              className="mt-0.5 h-4 w-4 text-forest focus:ring-forest"
                            />
                            <span>
                              <span className="block text-xs font-semibold text-forest">Yes — private attached washroom</span>
                              <span className="mt-0.5 block text-[11px] text-charcoal-muted">A private bathroom belongs to this room.</span>
                            </span>
                          </label>
                          <label className={`flex items-start gap-2.5 rounded-lg border p-3 cursor-pointer transition-colors ${!room.attached_washroom ? 'border-forest bg-forest/5' : 'border-forest/15 hover:border-forest/35'}`}>
                            <input suppressHydrationWarning
                              type="radio"
                              name={`attached-washroom-${room.id || idx}`}
                              value="no"
                              checked={!room.attached_washroom}
                              onChange={() => updateRoomField(idx, 'attached_washroom', false)}
                              className="mt-0.5 h-4 w-4 text-forest focus:ring-forest"
                            />
                            <span>
                              <span className="block text-xs font-semibold text-forest">No — shared common washroom</span>
                              <span className="mt-0.5 block text-[11px] text-charcoal-muted">Guests use the shared bathroom shown in the property-level section.</span>
                            </span>
                          </label>
                        </div>
                      </div>

                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-semibold text-charcoal mb-1">
                          Room Description / Key Highlights
                        </label>
                        <input suppressHydrationWarning
                          type="text"
                          value={room.description || ''}
                          onChange={(e) => updateRoomField(idx, 'description', e.target.value)}
                          placeholder="e.g. Balcony, tea kettle, mountain view windows"
                          className="w-full p-2.5 text-xs bg-white border border-forest/20 rounded-xl focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Room Photos & Washroom Photos */}
                    <div className="pt-3 border-t border-forest/10 space-y-4">
                      <PhotoUploader
                        label={`Room #${idx + 1} Bedroom Photos`}
                        description="Direct gallery upload of bedroom space, bed setup, and mountain view windows."
                        photos={room.photos || []}
                        onChange={(urls) => updateRoomField(idx, 'photos', urls)}
                        category="room"
                        maxPhotos={6}
                        excludePhotos={[...photos, ...sharedWashroomPhotos, ...(room.washroom_photos || []), ...getOtherRoomPhotoUrls(idx)]}
                      />

                      {room.attached_washroom && (
                        <PhotoUploader
                          label={`Room #${idx + 1} Private Washroom Photos`}
                          description="Upload photos of this room’s own attached private bathroom, geyser and fittings."
                          photos={room.washroom_photos || []}
                          onChange={(urls) => updateRoomField(idx, 'washroom_photos', urls)}
                          category="washroom"
                          maxPhotos={4}
                          excludePhotos={[...photos, ...sharedWashroomPhotos, ...(room.photos || []), ...getOtherRoomPhotoUrls(idx)]}
                        />
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 2: One property-level gallery for every room that uses a shared washroom. */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-forest/15 shadow-soft space-y-5">
        <div>
          <h2 className="font-serif text-2xl font-bold text-forest">Common Washroom Photos</h2>
          <p className="mt-1 text-xs text-charcoal-muted">
            Upload shared bathroom photos once for the whole property. These photos are used by every room marked “No — shared common washroom”. Do not upload common-washroom photos inside individual room editors.
          </p>
        </div>
        {visibleRooms.some((room) => !room.attached_washroom) ? (
          <PhotoUploader
            label="Upload Common Washroom Photos"
            description="Show the sink, toilet, shower, hot-water facility and the overall shared bathroom. These photos are shared across all rooms without a private attached washroom."
            photos={sharedWashroomPhotos}
            onChange={setSharedWashroomPhotos}
            category="washroom"
            maxPhotos={8}
            excludePhotos={[...photos, ...allRoomPhotoUrls]}
          />
        ) : (
          <div className="rounded-xl border border-dashed border-forest/20 bg-ivory-warm/60 p-4 text-xs text-charcoal-muted">
            No room currently uses a common washroom. Select “No — shared common washroom” in at least one room above to enable this photo uploader.
          </div>
        )}
      </div>

      {/* Section 3: Property Photography Gallery */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-forest/15 shadow-soft space-y-6">
        <div>
          <h2 className="font-serif text-2xl font-bold text-forest flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-ukorange" />
            <span>Other Property Photos — Guest Gallery</span>
          </h2>
          <p className="text-xs text-charcoal-muted">
            Upload exterior, outdoor spaces, mountain views, common areas, dining spaces, gardens and entrance. Guests can browse these in the property photo gallery. Keep bedroom and washroom photos in their dedicated sections.
          </p>
        </div>

        <PhotoUploader
          label="Property Exterior, Views &amp; Common Areas"
          photos={photos}
          onChange={setPhotos}
          coverPhoto={coverPhoto}
          onCoverChange={setCoverPhoto}
          category="general"
          maxPhotos={14}
          showGuidelines={true}
          excludePhotos={[...sharedWashroomPhotos, ...allRoomPhotoUrls]}
        />


      </div>

      {/* Section 5: Operational Details & Amenities */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-forest/15 shadow-soft space-y-6">
        <div>
          <h2 className="font-serif text-2xl font-bold text-forest">
            Operational Details &amp; Guest Amenities
          </h2>
          <p className="text-xs text-charcoal-muted">
            Operational settings update directly without resetting your approved listing status.
          </p>
        </div>

        <div className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-charcoal-muted mb-1.5">
              Short Summary (Guest Card Preview — up to 160 characters)
            </label>
            <input suppressHydrationWarning
              type="text"
              maxLength={160}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              className="w-full p-2.5 text-xs bg-ivory-warm border border-forest/20 rounded-xl focus:outline-none"
              placeholder="e.g. Sunlit wooden homestay overlooking apple orchards and snow peaks in Jari"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-muted mb-1.5">
              Full Property Story &amp; Mountain Experience
            </label>
            <textarea suppressHydrationWarning
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 text-xs bg-ivory-warm border border-forest/20 rounded-xl focus:outline-none leading-relaxed"
              placeholder="Describe your homestay, surroundings, organic meals, and mountain view..."
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-muted mb-1.5">
              Key Highlights (up to 4)
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {propertyHighlights.map((hl, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-forest/10 text-forest text-xs font-semibold"
                >
                  <span>{hl}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveHighlight(idx)}
                    className="text-forest/70 hover:text-red-700 font-bold"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>
            {propertyHighlights.length < 4 && (
              <div className="flex gap-2">
                <input suppressHydrationWarning
                  type="text"
                  maxLength={90}
                  value={highlightInput}
                  onChange={(e) => setHighlightInput(e.target.value)}
                  placeholder="Add a standout highlight (e.g. 5-minute walk to Parvati River)"
                  className="flex-1 p-2.5 text-xs bg-ivory-warm border border-forest/20 rounded-xl focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddHighlight}
                  className="px-4 py-2 rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-hover"
                >
                  Add
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-muted mb-2">
              Verified Amenities &amp; Facilities
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {Array.from(new Set([...AMENITIES_LIST, ...ALL_STRUCTURED_AMENITIES])).map((item) => {
                const checked = amenities.includes(item);
                return (
                  <button suppressHydrationWarning
                    key={item}
                    type="button"
                    onClick={() => toggleAmenity(item)}
                    className={`p-2.5 rounded-xl border text-left text-xs font-medium transition-all flex items-center justify-between ${
                      checked
                        ? 'bg-forest text-white border-forest shadow-xs'
                        : 'bg-ivory-warm text-charcoal-muted border-forest/15 hover:border-forest/30'
                    }`}
                  >
                    <span>{item}</span>
                    <span
                      className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center text-[10px] ${
                        checked ? 'border-white bg-white text-forest' : 'border-forest/30'
                      }`}
                    >
                      {checked ? '✓' : ''}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-muted mb-2">
              Experience Character Tags
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {EXPERIENCE_TAG_OPTIONS.map((tag) => {
                const checked = experienceTags.includes(tag.slug);
                return (
                  <button suppressHydrationWarning
                    key={tag.slug}
                    type="button"
                    onClick={() => toggleExperienceTag(tag.slug)}
                    className={`p-2.5 rounded-xl border text-left text-xs font-medium transition-all flex items-center justify-between ${
                      checked
                        ? 'bg-ukorange text-white border-ukorange shadow-xs'
                        : 'bg-ivory-warm text-charcoal-muted border-forest/15 hover:border-forest/30'
                    }`}
                  >
                    <span>{tag.label}</span>
                    <span className="text-[10px] font-bold">{checked ? '✓' : ''}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Section 5: Contact & Alert Preferences */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-forest/15 shadow-soft space-y-6">
        <div>
          <h2 className="font-serif text-2xl font-bold text-forest flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-ukorange" />
            <span>Contact &amp; Notification Settings</span>
          </h2>
          <p className="text-xs text-charcoal-muted">
            Phone numbers and email addresses where you receive guest reservation requests.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-charcoal mb-1 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-forest" />
              <span>Contact Phone</span>
            </label>
            <input suppressHydrationWarning
              type="tel"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              className="w-full p-2.5 text-xs bg-ivory-warm border border-forest/20 rounded-xl focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal mb-1 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
              <span>WhatsApp Alert Number</span>
            </label>
            <input suppressHydrationWarning
              type="tel"
              value={contactWhatsapp}
              onChange={(e) => setContactWhatsapp(e.target.value)}
              className="w-full p-2.5 text-xs bg-ivory-warm border border-forest/20 rounded-xl focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal mb-1 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-forest" />
              <span>Alert Email</span>
            </label>
            <input suppressHydrationWarning
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="w-full p-2.5 text-xs bg-ivory-warm border border-forest/20 rounded-xl focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal mb-1 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-forest" />
              <span>Check-In Time</span>
            </label>
            <input suppressHydrationWarning
              type="text"
              value={checkInTime}
              onChange={(e) => setCheckInTime(e.target.value)}
              className="w-full p-2.5 text-xs bg-ivory-warm border border-forest/20 rounded-xl focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal mb-1 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-forest" />
              <span>Check-Out Time</span>
            </label>
            <input suppressHydrationWarning
              type="text"
              value={checkOutTime}
              onChange={(e) => setCheckOutTime(e.target.value)}
              className="w-full p-2.5 text-xs bg-ivory-warm border border-forest/20 rounded-xl focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="block text-xs font-semibold text-charcoal mb-1">
              House Rules
            </label>
            <textarea suppressHydrationWarning
              rows={2}
              value={houseRules}
              onChange={(e) => setHouseRules(e.target.value)}
              className="w-full p-2.5 text-xs bg-ivory-warm border border-forest/20 rounded-xl focus:outline-none leading-relaxed"
            />
          </div>
        </div>
      </div>

      {/* Section 6: Structural Identity (Name & Legal Physical Location) */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-300/80 shadow-soft space-y-6">
        <div className="flex items-start gap-3 p-4 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 text-xs">
          <ShieldAlert className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold">Core Structural Identity Notice:</span>
            <p>
              Modifying fundamental property details below (Name, Village, District, State, Address, or Property Type) stages those legal fields for review by platform administrators while keeping your current listing live.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-charcoal-muted mb-1">
              Property Name
            </label>
            <input suppressHydrationWarning
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-2.5 text-xs bg-ivory-warm border border-forest/20 rounded-xl focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-muted mb-1">
              Property Type
            </label>
            <select suppressHydrationWarning
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="w-full p-2.5 text-xs bg-ivory-warm border border-forest/20 rounded-xl focus:outline-none"
            >
              {PROPERTY_TYPES.map((t) => (
                <option key={t.id} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          {propertyType === 'other' && (
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-charcoal-muted mb-1">
                Describe Your Property Category
              </label>
              <input suppressHydrationWarning
                type="text"
                value={otherPropertyTypeDetails}
                onChange={(e) => setOtherPropertyTypeDetails(e.target.value)}
                placeholder="e.g. Mud-and-stone artist residency, eco dome stay"
                className="w-full p-2.5 text-xs bg-ivory-warm border border-forest/20 rounded-xl focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-charcoal-muted mb-1">
              Property Setting
            </label>
            <select suppressHydrationWarning
              value={propertySetting}
              onChange={(e) => setPropertySetting(e.target.value)}
              className="w-full p-2.5 text-xs bg-ivory-warm border border-forest/20 rounded-xl focus:outline-none"
            >
              {PROPERTY_SETTING_OPTIONS.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-muted mb-1">
              Booking Arrangement
            </label>
            <select suppressHydrationWarning
              value={bookingArrangement}
              onChange={(e) => setBookingArrangement(e.target.value)}
              className="w-full p-2.5 text-xs bg-ivory-warm border border-forest/20 rounded-xl focus:outline-none"
            >
              {BOOKING_ARRANGEMENT_OPTIONS.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-muted mb-1">
              Village / Settlement
            </label>
            <input suppressHydrationWarning
              type="text"
              value={village}
              onChange={(e) => setVillage(e.target.value)}
              className="w-full p-2.5 text-xs bg-ivory-warm border border-forest/20 rounded-xl focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-muted mb-1">
              District
            </label>
            <input suppressHydrationWarning
              type="text"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full p-2.5 text-xs bg-ivory-warm border border-forest/20 rounded-xl focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-muted mb-1">
              State
            </label>
            <input suppressHydrationWarning
              type="text"
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="w-full p-2.5 text-xs bg-ivory-warm border border-forest/20 rounded-xl focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-charcoal-muted mb-1">
              Detailed Address
            </label>
            <input suppressHydrationWarning
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. Near Primary School, Upper Village Road"
              className="w-full p-2.5 text-xs bg-ivory-warm border border-forest/20 rounded-xl focus:outline-none"
            />
            {initialProperty.pending_exact_address && (
              <p className="text-[11px] text-amber-800 mt-1">
                Staged address awaiting admin review: <strong>{initialProperty.pending_exact_address}</strong>
              </p>
            )}
          </div>

          <div className="sm:col-span-2 p-4 rounded-2xl bg-ivory-warm border border-forest/15 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="block text-xs font-semibold text-charcoal flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-ukorange" />
                <span>Google Maps Location Link</span>
              </label>
              <button
                type="button"
                onClick={handleTestGoogleMapsLink}
                disabled={!googleMapsUrl.trim()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-forest/20 text-xs font-semibold text-forest hover:bg-forest hover:text-white disabled:opacity-50 transition-colors self-start sm:self-auto"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Test Link</span>
              </button>
            </div>

            <input suppressHydrationWarning
              type="url"
              value={googleMapsUrl}
              onChange={(e) => {
                setGoogleMapsUrl(e.target.value);
                setMapsLinkError(null);
                setLocationConfirmed(false);
              }}
              placeholder="Paste your Google Maps share link here"
              className="w-full p-2.5 text-xs bg-white border border-forest/20 rounded-xl focus:outline-none focus:border-forest font-mono"
            />

            {initialProperty.pending_google_maps_url && (
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-center justify-between gap-2">
                <span className="truncate">
                  Staged Google Maps link awaiting admin review: <strong>{initialProperty.pending_google_maps_url}</strong>
                </span>
                <a
                  href={initialProperty.pending_google_maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-900 underline font-semibold flex-shrink-0"
                >
                  Open Staged
                </a>
              </div>
            )}

            {mapsLinkError && (
              <p className="text-xs text-red-700 font-medium flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{mapsLinkError}</span>
              </p>
            )}

            <div className="text-[11px] text-charcoal-muted space-y-1 bg-white/80 p-3 rounded-xl border border-forest/10">
              <p className="font-semibold text-charcoal">How to update your Google Maps link:</p>
              <ol className="list-decimal list-inside space-y-0.5">
                <li>Open Google Maps on your phone or computer</li>
                <li>Find your exact property location</li>
                <li>Tap <strong>Share</strong></li>
                <li>Copy the link and paste it here</li>
              </ol>
            </div>

            <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={locationConfirmed}
                onChange={(e) => setLocationConfirmed(e.target.checked)}
                className="mt-0.5 rounded border-forest/30 text-forest focus:ring-forest"
              />
              <span className="text-xs font-medium text-charcoal leading-relaxed">
                I have checked this Google Maps link and confirm that it points to my actual property location.
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex items-center justify-end gap-4 pb-12">
        <button suppressHydrationWarning
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-8 py-3 bg-forest hover:bg-forest-hover text-white text-sm font-semibold rounded-2xl shadow-lifted transition-all disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving Changes...' : 'Save All Property & Room Updates'}</span>
        </button>
      </div>
    </form>
  );
}
