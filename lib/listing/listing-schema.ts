import { z } from 'zod';
import {
  ALL_ACCEPTED_PROPERTY_TYPE_SLUGS,
  BOOKING_ARRANGEMENT_SLUGS,
  EXPERIENCE_TAG_SLUGS,
  PROPERTY_SETTING_SLUGS,
  ROOM_VIEW_OPTIONS,
  type BookingArrangementSlug,
  type ExperienceTagSlug,
  type PropertySettingSlug,
  type PropertyTypeSlug,
  type RoomViewSlug,
} from './listing-categories';

export const ROOM_VIEW_SLUGS = ROOM_VIEW_OPTIONS.map((o) => o.slug) as [
  RoomViewSlug,
  ...RoomViewSlug[],
];

export interface DraftRoomUnit {
  id: string;
  room_name: string;
  description: string;
  max_guests: number;
  base_price: number | '';
  bed_type: string;
  custom_bed_notes: string;
  attached_washroom: boolean;
  view_type: RoomViewSlug;
  features: string[];
  photos: string[];
  washroom_photos: string[];
}

export interface DraftPhotoCollections {
  cover_photo: string;
  exterior_photos: string[];
  common_area_photos: string[];
  dining_outdoor_photos: string[];
  shared_washroom_photos: string[];
}

export interface DraftStructuredHouseRules {
  smoking: string;
  pets: string;
  quiet_hours: string;
  visitors: string;
  events: string;
  additional_rules: string;
}

export interface PropertyDraftData {
  // Stage 01 — Your Place
  name: string;
  property_type: PropertyTypeSlug | '';
  other_property_type_details: string;
  property_setting: PropertySettingSlug | '';

  // Stage 02 — Location & Surroundings
  country: string;
  state: string;
  district: string;
  village: string;
  locality: string;
  exact_address: string;
  landmark: string;
  google_maps_url: string;
  location_confirmed: boolean;

  // Stage 03 — How Guests Can Stay
  booking_arrangement: BookingArrangementSlug | '';

  // Stage 04 — Accommodation Setup
  rooms: DraftRoomUnit[];

  // Stage 05 — Facilities & Experiences
  property_amenities: string[];
  dining_facilities: string[];
  outdoor_experiences: string[];
  custom_amenities: string[];
  experience_tags: ExperienceTagSlug[];

  // Stage 06 — Photography
  photo_collections: DraftPhotoCollections;

  // Stage 07 — Your Property's Story
  short_description: string;
  description: string;
  property_highlights: string[];

  // Stage 08 — Hosting Preferences
  contact_phone: string;
  contact_whatsapp: string;
  whatsapp_same_as_phone: boolean;
  contact_email: string;
  notify_whatsapp: boolean;
  notify_email: boolean;
  check_in_time: string;
  check_out_time: string;
  structured_house_rules: DraftStructuredHouseRules;

  // Stage 09 — Preview & Submit
  host_declaration_accepted: boolean;
}

export interface PropertyListingDraftRecord {
  id: string;
  host_id: string;
  status: 'draft' | 'submitted' | 'archived';
  current_step: number;
  completed_steps: number[];
  draft_data: PropertyDraftData;
  submitted_property_id?: string | null;
  created_at: string;
  updated_at: string;
}

export function createEmptyDraftRoomUnit(index = 1, isEntireProperty = false): DraftRoomUnit {
  return {
    id: `unit-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    room_name: isEntireProperty ? '' : '',
    description: '',
    max_guests: isEntireProperty ? 4 : 2,
    base_price: '',
    bed_type: 'King / Double Bed',
    custom_bed_notes: '',
    attached_washroom: true,
    view_type: 'mountain',
    features: [],
    photos: [],
    washroom_photos: [],
  };
}

/**
 * Creates a completely clean, un-prefilled PropertyDraftData object.
 * Rule (Part 18): No misleading fake data (like "Uttarkashi", preselected amenities,
 * or example room titles/prices) is ever prefilled into actual values.
 */
export function createEmptyPropertyDraftData(defaultUserEmail = ''): PropertyDraftData {
  return {
    name: '',
    property_type: '',
    other_property_type_details: '',
    property_setting: '',

    country: 'India',
    state: '',
    district: '',
    village: '',
    locality: '',
    exact_address: '',
    landmark: '',
    google_maps_url: '',
    location_confirmed: false,

    booking_arrangement: '',

    rooms: [createEmptyDraftRoomUnit(1, false)],

    property_amenities: [],
    dining_facilities: [],
    outdoor_experiences: [],
    custom_amenities: [],
    experience_tags: [],

    photo_collections: {
      cover_photo: '',
      exterior_photos: [],
      common_area_photos: [],
      dining_outdoor_photos: [],
      shared_washroom_photos: [],
    },

    short_description: '',
    description: '',
    property_highlights: [],

    contact_phone: '',
    contact_whatsapp: '',
    whatsapp_same_as_phone: false,
    contact_email: defaultUserEmail ? defaultUserEmail.trim() : '',
    notify_whatsapp: true,
    notify_email: true,
    check_in_time: '12:00 PM',
    check_out_time: '11:00 AM',
    structured_house_rules: {
      smoking: '',
      pets: '',
      quiet_hours: '',
      visitors: '',
      events: '',
      additional_rules: '',
    },

    host_declaration_accepted: false,
  };
}

function cleanStringArray(val: unknown, maxItems = 50): string[] {
  if (!Array.isArray(val)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of val) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
    if (out.length >= maxItems) break;
  }
  return out;
}

export function normalizeDraftData(
  raw: unknown,
  defaultUserEmail = ''
): PropertyDraftData {
  const base = createEmptyPropertyDraftData(defaultUserEmail);
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, any>;

  const rawType = typeof obj.property_type === 'string' ? obj.property_type.trim().toLowerCase() : '';
  const property_type = (ALL_ACCEPTED_PROPERTY_TYPE_SLUGS as readonly string[]).includes(rawType)
    ? (rawType as PropertyTypeSlug)
    : '';

  const rawSetting =
    typeof obj.property_setting === 'string' ? obj.property_setting.trim().toLowerCase() : '';
  const property_setting = (PROPERTY_SETTING_SLUGS as readonly string[]).includes(rawSetting)
    ? (rawSetting as PropertySettingSlug)
    : '';

  const rawArrangement =
    typeof obj.booking_arrangement === 'string'
      ? obj.booking_arrangement.trim().toLowerCase()
      : '';
  const booking_arrangement = (BOOKING_ARRANGEMENT_SLUGS as readonly string[]).includes(
    rawArrangement
  )
    ? (rawArrangement as BookingArrangementSlug)
    : '';

  const rawRooms = Array.isArray(obj.rooms) ? obj.rooms : [];
  const rooms: DraftRoomUnit[] =
    rawRooms.length > 0
      ? rawRooms.slice(0, 30).map((r: any, idx: number) => {
          const rawView =
            typeof r?.view_type === 'string' ? r.view_type.trim().toLowerCase() : 'mountain';
          const view_type: RoomViewSlug = (ROOM_VIEW_SLUGS as readonly string[]).includes(rawView)
            ? (rawView as RoomViewSlug)
            : 'mountain';

          const parsedPrice =
            r?.base_price === '' || r?.base_price === null || r?.base_price === undefined
              ? ''
              : Number.isFinite(Number(r.base_price)) && Number(r.base_price) > 0
                ? Number(r.base_price)
                : '';

          const attached =
            typeof r?.attached_washroom === 'boolean' ? r.attached_washroom : true;

          return {
            id:
              typeof r?.id === 'string' && r.id.trim()
                ? r.id.trim()
                : `unit-${idx + 1}`,
            room_name: typeof r?.room_name === 'string' ? r.room_name : '',
            description: typeof r?.description === 'string' ? r.description : '',
            max_guests: Math.min(30, Math.max(1, Number(r?.max_guests) || 2)),
            base_price: parsedPrice,
            bed_type:
              typeof r?.bed_type === 'string' && r.bed_type.trim()
                ? r.bed_type
                : 'King / Double Bed',
            custom_bed_notes:
              typeof r?.custom_bed_notes === 'string' ? r.custom_bed_notes : '',
            attached_washroom: attached,
            view_type,
            features: cleanStringArray(r?.features, 25),
            photos: cleanStringArray(r?.photos, 20),
            washroom_photos: attached ? cleanStringArray(r?.washroom_photos, 12) : [],
          };
        })
      : [createEmptyDraftRoomUnit(1, booking_arrangement === 'entire_property')];

  const rawPhotoCollections =
    obj.photo_collections && typeof obj.photo_collections === 'object'
      ? obj.photo_collections
      : {};

  const exterior_photos = cleanStringArray(rawPhotoCollections.exterior_photos, 20);
  const common_area_photos = cleanStringArray(rawPhotoCollections.common_area_photos, 20);
  const dining_outdoor_photos = cleanStringArray(rawPhotoCollections.dining_outdoor_photos, 20);
  const shared_washroom_photos = cleanStringArray(
    rawPhotoCollections.shared_washroom_photos,
    12
  );
  const rawCover =
    typeof rawPhotoCollections.cover_photo === 'string'
      ? rawPhotoCollections.cover_photo.trim()
      : '';

  const allPropertyPhotos = [
    ...exterior_photos,
    ...common_area_photos,
    ...dining_outdoor_photos,
  ];
  const cover_photo =
    rawCover && allPropertyPhotos.includes(rawCover)
      ? rawCover
      : allPropertyPhotos[0] || rawCover || '';

  const rawExpTags = cleanStringArray(obj.experience_tags, 12).filter((tag) =>
    (EXPERIENCE_TAG_SLUGS as readonly string[]).includes(tag)
  ) as ExperienceTagSlug[];

  const rawRules =
    obj.structured_house_rules && typeof obj.structured_house_rules === 'object'
      ? obj.structured_house_rules
      : {};

  const phone = typeof obj.contact_phone === 'string' ? obj.contact_phone : '';
  const sameAsPhone = Boolean(obj.whatsapp_same_as_phone);
  const whatsapp = sameAsPhone
    ? phone
    : typeof obj.contact_whatsapp === 'string'
      ? obj.contact_whatsapp
      : '';

  return {
    name: typeof obj.name === 'string' ? obj.name : '',
    property_type,
    other_property_type_details:
      typeof obj.other_property_type_details === 'string'
        ? obj.other_property_type_details
        : '',
    property_setting,

    country:
      typeof obj.country === 'string' && obj.country.trim() ? obj.country : 'India',
    state: typeof obj.state === 'string' ? obj.state : '',
    district: typeof obj.district === 'string' ? obj.district : '',
    village: typeof obj.village === 'string' ? obj.village : '',
    locality: typeof obj.locality === 'string' ? obj.locality : '',
    exact_address: typeof obj.exact_address === 'string' ? obj.exact_address : '',
    landmark: typeof obj.landmark === 'string' ? obj.landmark : '',
    google_maps_url: typeof obj.google_maps_url === 'string' ? obj.google_maps_url : '',
    location_confirmed: Boolean(obj.location_confirmed),

    booking_arrangement,
    rooms,

    property_amenities: cleanStringArray(obj.property_amenities, 30),
    dining_facilities: cleanStringArray(obj.dining_facilities, 15),
    outdoor_experiences: cleanStringArray(obj.outdoor_experiences, 15),
    custom_amenities: cleanStringArray(obj.custom_amenities, 20),
    experience_tags: rawExpTags,

    photo_collections: {
      cover_photo,
      exterior_photos,
      common_area_photos,
      dining_outdoor_photos,
      shared_washroom_photos,
    },

    short_description:
      typeof obj.short_description === 'string' ? obj.short_description : '',
    description: typeof obj.description === 'string' ? obj.description : '',
    property_highlights: cleanStringArray(obj.property_highlights, 12),

    contact_phone: phone,
    contact_whatsapp: whatsapp,
    whatsapp_same_as_phone: sameAsPhone,
    contact_email:
      typeof obj.contact_email === 'string' && obj.contact_email.trim()
        ? obj.contact_email
        : defaultUserEmail || '',
    notify_whatsapp:
      typeof obj.notify_whatsapp === 'boolean' ? obj.notify_whatsapp : true,
    notify_email: typeof obj.notify_email === 'boolean' ? obj.notify_email : true,
    check_in_time:
      typeof obj.check_in_time === 'string' && obj.check_in_time.trim()
        ? obj.check_in_time
        : '12:00 PM',
    check_out_time:
      typeof obj.check_out_time === 'string' && obj.check_out_time.trim()
        ? obj.check_out_time
        : '11:00 AM',
    structured_house_rules: {
      smoking: typeof rawRules.smoking === 'string' ? rawRules.smoking : '',
      pets: typeof rawRules.pets === 'string' ? rawRules.pets : '',
      quiet_hours: typeof rawRules.quiet_hours === 'string' ? rawRules.quiet_hours : '',
      visitors: typeof rawRules.visitors === 'string' ? rawRules.visitors : '',
      events: typeof rawRules.events === 'string' ? rawRules.events : '',
      additional_rules:
        typeof rawRules.additional_rules === 'string' ? rawRules.additional_rules : '',
    },

    host_declaration_accepted: Boolean(obj.host_declaration_accepted),
  };
}

// ============================================================================
// ZOD SCHEMA FOR PARTIAL DRAFT SAVES (PATCH /api/host/property-drafts/[id])
// ============================================================================

export const DraftPatchPayloadSchema = z.object({
  current_step: z.number().int().min(1).max(9).optional(),
  completed_steps: z.array(z.number().int().min(1).max(9)).max(9).optional(),
  draft_data: z.record(z.string(), z.any()),
});
