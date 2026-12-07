import { validateGoogleMapsUrl } from '../validations';
import {
  ALL_ACCEPTED_PROPERTY_TYPE_SLUGS,
  BOOKING_ARRANGEMENT_SLUGS,
  PROPERTY_SETTING_SLUGS,
} from './listing-categories';
import {
  type DraftPhotoCollections,
  type DraftStructuredHouseRules,
  type PropertyDraftData,
} from './listing-schema';
import { PROPERTY_STUDIO_STAGES, type StudioStageNumber } from './listing-step-config';

export interface StageValidationResult {
  stageNumber: StudioStageNumber;
  isValid: boolean;
  isTouched: boolean;
  errors: Record<string, string>;
  missingItems: string[];
}

export function getAllPropertyGalleryPhotos(collections: DraftPhotoCollections): string[] {
  const seen = new Set<string>();
  const combined: string[] = [];

  const pushUnique = (url: string) => {
    const trimmed = (url || '').trim();
    if (!trimmed || seen.has(trimmed)) return;
    seen.add(trimmed);
    combined.push(trimmed);
  };

  if (collections.cover_photo) {
    pushUnique(collections.cover_photo);
  }
  for (const url of collections.exterior_photos || []) pushUnique(url);
  for (const url of collections.common_area_photos || []) pushUnique(url);
  for (const url of collections.dining_outdoor_photos || []) pushUnique(url);

  return combined;
}

export function getCombinedPropertyAmenities(data: PropertyDraftData): string[] {
  const seen = new Set<string>();
  const list: string[] = [];

  const addAll = (items: string[]) => {
    for (const item of items || []) {
      const trimmed = (item || '').trim();
      if (!trimmed) continue;
      const key = trimmed.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      list.push(trimmed);
    }
  };

  addAll(data.property_amenities);
  addAll(data.dining_facilities);
  addAll(data.outdoor_experiences);
  addAll(data.custom_amenities);

  return list;
}

export function composeHouseRulesText(rules: DraftStructuredHouseRules): string {
  const lines: string[] = [];
  if (rules.smoking?.trim()) lines.push(`• Smoking: ${rules.smoking.trim()}`);
  if (rules.pets?.trim()) lines.push(`• Pets: ${rules.pets.trim()}`);
  if (rules.quiet_hours?.trim()) lines.push(`• Quiet Hours: ${rules.quiet_hours.trim()}`);
  if (rules.visitors?.trim()) lines.push(`• Visitors: ${rules.visitors.trim()}`);
  if (rules.events?.trim()) lines.push(`• Events & Gatherings: ${rules.events.trim()}`);
  if (rules.additional_rules?.trim()) {
    lines.push(rules.additional_rules.trim());
  }
  return lines.join('\n');
}

export function composeExactPrivateAddress(data: PropertyDraftData): string {
  const parts: string[] = [];
  if (data.exact_address?.trim()) parts.push(data.exact_address.trim());
  if (data.locality?.trim() && !data.exact_address?.includes(data.locality.trim())) {
    parts.push(data.locality.trim());
  }
  if (data.landmark?.trim()) {
    parts.push(`Landmark: ${data.landmark.trim()}`);
  }
  return parts.join(', ');
}

export function validateStage(
  stageNumber: StudioStageNumber,
  data: PropertyDraftData
): StageValidationResult {
  const errors: Record<string, string> = {};
  const missingItems: string[] = [];

  if (stageNumber === 1) {
    const trimmedName = (data.name || '').trim();
    if (trimmedName.length < 3) {
      errors.name = 'Please enter a property name (at least 3 characters).';
      missingItems.push('Property name');
    } else if (trimmedName.length > 100) {
      errors.name = 'Property name cannot exceed 100 characters.';
      missingItems.push('Valid property name');
    }

    if (
      !data.property_type ||
      !(ALL_ACCEPTED_PROPERTY_TYPE_SLUGS as readonly string[]).includes(data.property_type)
    ) {
      errors.property_type = 'Please select the category that best describes your property.';
      missingItems.push('Property category');
    } else if (
      data.property_type === 'other' &&
      (data.other_property_type_details || '').trim().length < 3
    ) {
      errors.other_property_type_details =
        'Please briefly describe your unique property type.';
      missingItems.push('Unique property type description');
    }

    if (
      !data.property_setting ||
      !(PROPERTY_SETTING_SLUGS as readonly string[]).includes(data.property_setting)
    ) {
      errors.property_setting = 'Please select where your property is situated.';
      missingItems.push('Property setting');
    }

    const isTouched = Boolean(
      trimmedName || data.property_type || data.property_setting
    );

    return {
      stageNumber: 1,
      isValid: Object.keys(errors).length === 0,
      isTouched,
      errors,
      missingItems,
    };
  }

  if (stageNumber === 2) {
    if ((data.state || '').trim().length < 2) {
      errors.state = 'Please enter your State.';
      missingItems.push('State');
    }
    if ((data.district || '').trim().length < 2) {
      errors.district = 'Please enter your District.';
      missingItems.push('District');
    }
    if ((data.village || '').trim().length < 2) {
      errors.village = 'Please enter your Village or Town.';
      missingItems.push('Village or town');
    }
    if ((data.exact_address || '').trim().length < 8) {
      errors.exact_address =
        'Please enter the full approach road, street or private property address (at least 8 characters).';
      missingItems.push('Exact property address');
    }

    const mapsCheck = validateGoogleMapsUrl(data.google_maps_url || '');
    if (!mapsCheck.isValid) {
      errors.google_maps_url =
        mapsCheck.error || 'Please paste a valid Google Maps share link.';
      missingItems.push('Google Maps share link');
    }

    if (!data.location_confirmed) {
      errors.location_confirmed =
        'Please test your link and confirm that the Google Maps pin opens at the right location.';
      missingItems.push('Location confirmation checkbox');
    }

    const isTouched = Boolean(
      data.state ||
        data.district ||
        data.village ||
        data.exact_address ||
        data.google_maps_url
    );

    return {
      stageNumber: 2,
      isValid: Object.keys(errors).length === 0,
      isTouched,
      errors,
      missingItems,
    };
  }

  if (stageNumber === 3) {
    if (
      !data.booking_arrangement ||
      !(BOOKING_ARRANGEMENT_SLUGS as readonly string[]).includes(data.booking_arrangement)
    ) {
      errors.booking_arrangement =
        'Please select how guests can book your property (Entire Property or Individual Rooms).';
      missingItems.push('Booking arrangement');
    }

    return {
      stageNumber: 3,
      isValid: Object.keys(errors).length === 0,
      isTouched: Boolean(data.booking_arrangement),
      errors,
      missingItems,
    };
  }

  if (stageNumber === 4) {
    const rooms = Array.isArray(data.rooms) ? data.rooms : [];
    const activeRooms =
      data.booking_arrangement === 'entire_property' ? rooms.slice(0, 1) : rooms;

    if (activeRooms.length === 0) {
      errors.rooms = 'Please configure at least one bookable accommodation unit.';
      missingItems.push('At least 1 accommodation unit');
    } else {
      activeRooms.forEach((unit, idx) => {
        const unitLabel =
          data.booking_arrangement === 'entire_property'
            ? 'Entire property accommodation'
            : `Unit #${idx + 1}`;
        if ((unit.room_name || '').trim().length < 2) {
          errors[`room_${idx}_name`] = `${unitLabel}: Please enter an accommodation title.`;
          missingItems.push(`${unitLabel} title`);
        }
        const priceNum = Number(unit.base_price);
        if (!Number.isFinite(priceNum) || priceNum < 100 || priceNum > 200000) {
          errors[`room_${idx}_price`] =
            `${unitLabel}: Please enter a nightly rate between ₹100 and ₹2,00,000.`;
          missingItems.push(`${unitLabel} nightly rate`);
        }
        if (!unit.max_guests || unit.max_guests < 1 || unit.max_guests > 30) {
          errors[`room_${idx}_guests`] =
            `${unitLabel}: Guest capacity must be between 1 and 30.`;
        }
        if (!unit.bed_type || !unit.bed_type.trim()) {
          errors[`room_${idx}_bed`] = `${unitLabel}: Please select a bed configuration.`;
        }
      });
    }

    const isTouched = activeRooms.some(
      (r) => Boolean((r.room_name || '').trim() || r.base_price !== '')
    );

    return {
      stageNumber: 4,
      isValid: Object.keys(errors).length === 0,
      isTouched,
      errors,
      missingItems,
    };
  }

  if (stageNumber === 5) {
    const combinedAmenities = getCombinedPropertyAmenities(data);
    if (combinedAmenities.length < 1) {
      errors.amenities =
        'Please select at least one property facility or dining option available at your place.';
      missingItems.push('At least 1 property facility');
    }

    const isTouched =
      combinedAmenities.length > 0 || (data.experience_tags || []).length > 0;

    return {
      stageNumber: 5,
      isValid: Object.keys(errors).length === 0,
      isTouched,
      errors,
      missingItems,
    };
  }

  if (stageNumber === 6) {
    const galleryPhotos = getAllPropertyGalleryPhotos(data.photo_collections);
    if (galleryPhotos.length < 3) {
      errors.photos = `Please upload at least 3 property photographs across your exterior, common or dining galleries (currently ${galleryPhotos.length} uploaded).`;
      missingItems.push('Minimum 3 property photographs');
    }

    const cover = (data.photo_collections.cover_photo || '').trim() || galleryPhotos[0] || '';
    if (!cover) {
      errors.cover_photo = 'Please select a cover photograph for your property.';
      missingItems.push('Cover photograph');
    }

    const isTouched =
      galleryPhotos.length > 0 ||
      data.rooms.some((r) => r.photos.length > 0 || r.washroom_photos.length > 0) ||
      data.photo_collections.shared_washroom_photos.length > 0;

    return {
      stageNumber: 6,
      isValid: Object.keys(errors).length === 0,
      isTouched,
      errors,
      missingItems,
    };
  }

  if (stageNumber === 7) {
    const shortDesc = (data.short_description || '').trim();
    if (shortDesc.length < 15) {
      errors.short_description =
        'Please write a short introduction of at least 15 characters.';
      missingItems.push('Short introduction');
    } else if (shortDesc.length > 200) {
      errors.short_description =
        'Short introduction cannot exceed 200 characters.';
      missingItems.push('Short introduction length');
    }

    const fullDesc = (data.description || '').trim();
    if (fullDesc.length < 20) {
      errors.description =
        'Please describe your property in at least 20 characters so guests understand what to expect.';
      missingItems.push('Property story & description');
    } else if (fullDesc.length > 2000) {
      errors.description = 'Property description cannot exceed 2000 characters.';
    }

    const isTouched = Boolean(
      shortDesc || fullDesc || data.property_highlights.length > 0
    );

    return {
      stageNumber: 7,
      isValid: Object.keys(errors).length === 0,
      isTouched,
      errors,
      missingItems,
    };
  }

  if (stageNumber === 8) {
    const phone = (data.contact_phone || '').trim();
    if (phone.length < 10) {
      errors.contact_phone = 'Please enter a valid host contact phone number (at least 10 digits).';
      missingItems.push('Host contact phone');
    }

    const email = (data.contact_email || '').trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.contact_email = 'Please enter a valid email address.';
      missingItems.push('Valid contact email');
    }

    if (data.notify_whatsapp) {
      const wa = data.whatsapp_same_as_phone
        ? phone
        : (data.contact_whatsapp || '').trim();
      if (wa.length < 10) {
        errors.contact_whatsapp =
          'Please provide a valid WhatsApp number or select "Same as primary phone" to receive WhatsApp alerts.';
        missingItems.push('WhatsApp number');
      }
    }

    if (!data.check_in_time?.trim()) {
      errors.check_in_time = 'Please select a standard check-in time.';
      missingItems.push('Check-in time');
    }
    if (!data.check_out_time?.trim()) {
      errors.check_out_time = 'Please select a standard check-out time.';
      missingItems.push('Check-out time');
    }

    const isTouched = Boolean(
      phone ||
        data.contact_whatsapp ||
        data.structured_house_rules.smoking ||
        data.structured_house_rules.additional_rules
    );

    return {
      stageNumber: 8,
      isValid: Object.keys(errors).length === 0,
      isTouched,
      errors,
      missingItems,
    };
  }

  // Stage 9 — Preview & Submit
  for (let s = 1 as StudioStageNumber; s <= 8; s = (s + 1) as StudioStageNumber) {
    const res = validateStage(s, data);
    if (!res.isValid) {
      const stageCfg = PROPERTY_STUDIO_STAGES.find((st) => st.stageNumber === s);
      errors[`stage_${s}`] = `Stage ${stageCfg?.code} (${stageCfg?.shortTitle}): ${res.missingItems.join(', ')}`;
      missingItems.push(`Stage ${stageCfg?.code}: ${stageCfg?.shortTitle}`);
    }
  }

  if (!data.host_declaration_accepted) {
    errors.host_declaration_accepted =
      'Please confirm the host declaration before submitting your property for review.';
    missingItems.push('Host accuracy & authorization declaration');
  }

  return {
    stageNumber: 9,
    isValid: Object.keys(errors).length === 0,
    isTouched: Boolean(data.host_declaration_accepted),
    errors,
    missingItems,
  };
}

export function evaluateAllStages(
  data: PropertyDraftData
): Record<StudioStageNumber, StageValidationResult> {
  return {
    1: validateStage(1, data),
    2: validateStage(2, data),
    3: validateStage(3, data),
    4: validateStage(4, data),
    5: validateStage(5, data),
    6: validateStage(6, data),
    7: validateStage(7, data),
    8: validateStage(8, data),
    9: validateStage(9, data),
  };
}

export function computeDraftCompletion(data: PropertyDraftData): {
  completedSteps: number[];
  completionPercent: number;
} {
  const completedSteps: number[] = [];
  for (let s = 1 as StudioStageNumber; s <= 8; s = (s + 1) as StudioStageNumber) {
    if (validateStage(s, data).isValid) {
      completedSteps.push(s);
    }
  }
  if (completedSteps.length === 8 && data.host_declaration_accepted) {
    completedSteps.push(9);
  }
  const completionPercent = Math.round((completedSteps.filter((s) => s <= 8).length / 8) * 100);
  return { completedSteps, completionPercent };
}

export interface CompiledPropertySubmissionPayload {
  name: string;
  property_type: string;
  other_property_type_details: string | null;
  property_setting: string;
  booking_arrangement: 'entire_property' | 'individual_rooms';
  short_description: string;
  description: string;
  property_highlights: string[];
  experience_tags: string[];
  village: string;
  district: string;
  state: string;
  exact_address: string;
  google_maps_url: string;
  location_confirmed: boolean;
  amenities: string[];
  photos: string[];
  cover_photo: string;
  shared_washroom_photos: string[];
  contact_phone: string;
  contact_whatsapp: string;
  contact_email: string;
  notify_email: boolean;
  notify_whatsapp: boolean;
  check_in_time: string;
  check_out_time: string;
  house_rules: string;
  rooms: Array<{
    room_name: string;
    description: string;
    max_guests: number;
    base_price: number;
    bed_type: string;
    attached_washroom: boolean;
    view_type: string;
    features: string[];
    photos: string[];
    washroom_photos: string[];
    sort_order: number;
  }>;
}

export function compileDraftToSubmissionPayload(
  data: PropertyDraftData
): CompiledPropertySubmissionPayload {
  const galleryPhotos = getAllPropertyGalleryPhotos(data.photo_collections);
  const cover_photo =
    (data.photo_collections.cover_photo || '').trim() &&
    galleryPhotos.includes(data.photo_collections.cover_photo.trim())
      ? data.photo_collections.cover_photo.trim()
      : galleryPhotos[0] || '';

  // Ensure cover photo is first in photos array
  const orderedPhotos = cover_photo
    ? [cover_photo, ...galleryPhotos.filter((u) => u !== cover_photo)]
    : galleryPhotos;

  const activeUnits =
    data.booking_arrangement === 'entire_property'
      ? data.rooms.slice(0, 1)
      : data.rooms;

  const compiledRooms = activeUnits.map((unit, idx) => {
    const bedLabel =
      unit.bed_type === 'Other / Custom configuration' && unit.custom_bed_notes?.trim()
        ? unit.custom_bed_notes.trim()
        : unit.bed_type || 'King / Double Bed';

    return {
      room_name: unit.room_name.trim(),
      description: (unit.description || '').trim(),
      max_guests: Math.min(30, Math.max(1, Number(unit.max_guests) || 2)),
      base_price: Math.max(100, Number(unit.base_price) || 1000),
      bed_type: bedLabel,
      attached_washroom: Boolean(unit.attached_washroom),
      view_type: unit.view_type || 'none',
      features: unit.features || [],
      photos: unit.photos || [],
      washroom_photos: unit.attached_washroom ? unit.washroom_photos || [] : [],
      sort_order: idx,
    };
  });

  const anySharedWashroom = compiledRooms.some((r) => !r.attached_washroom);
  const phone = data.contact_phone.trim();
  const whatsapp = data.whatsapp_same_as_phone
    ? phone
    : (data.contact_whatsapp || '').trim() || phone;

  return {
    name: data.name.trim(),
    property_type: data.property_type || 'homestay',
    other_property_type_details:
      data.property_type === 'other' && data.other_property_type_details?.trim()
        ? data.other_property_type_details.trim()
        : null,
    property_setting: data.property_setting || 'mountain',
    booking_arrangement:
      data.booking_arrangement === 'entire_property'
        ? 'entire_property'
        : 'individual_rooms',
    short_description: data.short_description.trim(),
    description: data.description.trim(),
    property_highlights: data.property_highlights,
    experience_tags: data.experience_tags,
    village: data.village.trim(),
    district: data.district.trim(),
    state: data.state.trim(),
    exact_address: composeExactPrivateAddress(data),
    google_maps_url: data.google_maps_url.trim(),
    location_confirmed: Boolean(data.location_confirmed),
    amenities: getCombinedPropertyAmenities(data),
    photos: orderedPhotos,
    cover_photo,
    shared_washroom_photos: anySharedWashroom
      ? data.photo_collections.shared_washroom_photos
      : [],
    contact_phone: phone,
    contact_whatsapp: whatsapp,
    contact_email: (data.contact_email || '').trim(),
    notify_email: Boolean(data.notify_email),
    notify_whatsapp: Boolean(data.notify_whatsapp),
    check_in_time: data.check_in_time || '12:00 PM',
    check_out_time: data.check_out_time || '11:00 AM',
    house_rules: composeHouseRulesText(data.structured_house_rules),
    rooms: compiledRooms,
  };
}
