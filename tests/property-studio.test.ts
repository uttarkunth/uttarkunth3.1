import test from 'node:test';
import assert from 'node:assert/strict';

import {
  ALL_ACCEPTED_PROPERTY_TYPE_SLUGS,
  CANONICAL_PROPERTY_TYPE_SLUGS,
  LEGACY_PROPERTY_TYPE_SLUGS,
  getBookingArrangementLabel,
  getExperienceTagLabel,
  getPropertySettingLabel,
  getPropertyTypeLabel,
  getRoomViewLabel,
} from '../lib/listing/listing-categories';
import {
  PROPERTY_STUDIO_CHAPTERS,
  PROPERTY_STUDIO_STAGES,
  getStudioStageConfig,
} from '../lib/listing/listing-step-config';
import {
  createEmptyDraftRoomUnit,
  createEmptyPropertyDraftData,
  normalizeDraftData,
} from '../lib/listing/listing-schema';
import {
  compileDraftToSubmissionPayload,
  computeDraftCompletion,
  evaluateAllStages,
  validateStage,
} from '../lib/listing/listing-validation';
import { formatDraftSummaryForHostCatalog } from '../lib/listing/listing-draft-service';

test('Property Studio: centralized classification labels cover all 9 canonical and 3 legacy property types', () => {
  assert.equal(CANONICAL_PROPERTY_TYPE_SLUGS.length, 9);
  assert.equal(LEGACY_PROPERTY_TYPE_SLUGS.length, 3);
  assert.equal(ALL_ACCEPTED_PROPERTY_TYPE_SLUGS.length, 12);

  assert.equal(getPropertyTypeLabel('homestay'), 'Homestay');
  assert.equal(getPropertyTypeLabel('guesthouse'), 'Guesthouse');
  assert.equal(getPropertyTypeLabel('hotel'), 'Hotel / Boutique Hotel');
  assert.equal(getPropertyTypeLabel('cottage'), 'Cottage / Chalet');
  assert.equal(getPropertyTypeLabel('villa'), 'Villa / Private Home');
  assert.equal(getPropertyTypeLabel('lodge'), 'Lodge / Nature Retreat');
  assert.equal(getPropertyTypeLabel('resort'), 'Resort');
  assert.equal(getPropertyTypeLabel('farmstay'), 'Farmstay / Orchard Stay');
  assert.equal(getPropertyTypeLabel('other'), 'Other Unique Stay');

  // Legacy types must remain backward-compatible
  assert.equal(getPropertyTypeLabel('estate'), 'Heritage Estate');
  assert.equal(getPropertyTypeLabel('cabin'), 'Pine Cabin');
  assert.equal(getPropertyTypeLabel('retreat'), 'Mountain Retreat');

  // Setting, booking arrangement, experience tag, and room view helpers
  assert.equal(getPropertySettingLabel('orchard'), 'Farm / Orchard');
  assert.equal(getBookingArrangementLabel('entire_property'), 'Entire Property');
  assert.equal(getBookingArrangementLabel('individual_rooms'), 'Individual Rooms or Units');
  assert.ok(getExperienceTagLabel('slow_living').length > 0);
  assert.ok(getRoomViewLabel('mountain').length > 0);
});

test('Property Studio: 3 chapters and 9 numbered stages (01..09) are configured', () => {
  assert.equal(PROPERTY_STUDIO_CHAPTERS.length, 3);
  assert.equal(PROPERTY_STUDIO_STAGES.length, 9);

  for (let i = 1; i <= 9; i++) {
    const stage = getStudioStageConfig(i);
    assert.equal(stage.stageNumber, i);
    assert.equal(stage.code, `0${i}`);
    const chapter = PROPERTY_STUDIO_CHAPTERS.find(
      (c) => c.chapterNumber === stage.chapterNumber
    );
    assert.ok(chapter);
  }
});

test('Property Studio: createEmptyPropertyDraftData contains zero misleading prefilled property data', () => {
  const empty = createEmptyPropertyDraftData('host@example.com');

  assert.equal(empty.name, '');
  assert.equal(empty.property_type, '');
  assert.equal(empty.property_setting, '');
  assert.equal(empty.booking_arrangement, '');
  assert.equal(empty.village, '');
  assert.equal(empty.district, '');
  assert.equal(empty.state, '');
  assert.equal(empty.exact_address, '');
  assert.equal(empty.google_maps_url, '');
  assert.equal(empty.location_confirmed, false);
  assert.deepEqual(empty.property_amenities, []);
  assert.deepEqual(empty.experience_tags, []);
  assert.deepEqual(empty.photo_collections.exterior_photos, []);
  assert.equal(empty.rooms.length, 1);
  assert.equal(empty.rooms[0].room_name, '');
  assert.equal(empty.rooms[0].base_price, '');
  assert.equal(empty.host_declaration_accepted, false);
  assert.equal(empty.contact_email, 'host@example.com');
  assert.equal(empty.contact_phone, '');
});

test('Property Studio: stage-by-stage validation enforces all 9 stages and compiles submission payload', () => {
  const draft = createEmptyPropertyDraftData('host@uttarkunth.com');

  // Stage 1: empty fails
  const s1Fail = validateStage(1, draft);
  assert.equal(s1Fail.isValid, false);
  assert.ok(s1Fail.errors.name);
  assert.ok(s1Fail.errors.property_type);
  assert.ok(s1Fail.errors.property_setting);

  draft.name = 'Deodar Ridge Homestay';
  draft.property_type = 'other';
  draft.property_setting = 'forest';
  // Missing other_property_type_details when type === 'other'
  const s1OtherFail = validateStage(1, draft);
  assert.equal(s1OtherFail.isValid, false);
  assert.ok(s1OtherFail.errors.other_property_type_details);

  draft.other_property_type_details = 'Stone-and-deodar mountain sanctuary';
  assert.equal(validateStage(1, draft).isValid, true);

  // Stage 2: Location & Google Maps URL + confirmation
  draft.village = 'Jari';
  draft.district = 'Kullu';
  draft.state = 'Himachal Pradesh';
  draft.exact_address = 'Upper Jari Village Road, near apple orchard trail';
  draft.google_maps_url = 'https://example.com/not-a-maps-link';
  draft.location_confirmed = true;
  assert.equal(validateStage(2, draft).isValid, false);

  draft.google_maps_url = 'https://maps.app.goo.gl/uttarkunthJariStay123';
  draft.location_confirmed = false;
  assert.equal(validateStage(2, draft).isValid, false);

  draft.location_confirmed = true;
  assert.equal(validateStage(2, draft).isValid, true);

  // Stage 3: Booking arrangement
  draft.booking_arrangement = 'individual_rooms';
  assert.equal(validateStage(3, draft).isValid, true);

  // Stage 4: Accommodation units
  draft.rooms = [
    {
      ...createEmptyDraftRoomUnit(1, false),
      room_name: 'Deodar Balcony Suite',
      bed_type: 'King / Double Bed',
      max_guests: 3,
      base_price: 2400,
      attached_washroom: true,
      view_type: 'mountain',
      description: 'Warm timber room with private balcony facing the snow peaks.',
      photos: ['https://example.com/room1.jpg'],
      washroom_photos: ['https://example.com/room1-bath.jpg'],
    },
    {
      ...createEmptyDraftRoomUnit(2, false),
      room_name: 'Orchard Attic Room',
      bed_type: 'Queen Bed',
      max_guests: 2,
      base_price: 1600,
      attached_washroom: false,
      view_type: 'garden',
      description: 'Cozy attic room overlooking the apple trees.',
      photos: ['https://example.com/room2.jpg'],
      washroom_photos: [],
    },
  ];
  assert.equal(validateStage(4, draft).isValid, true);

  // Stage 5: Facilities & Experiences
  draft.property_amenities = ['Free Wi-Fi', 'Hot Water', 'Mountain-view room'];
  draft.experience_tags = ['local_culture', 'slow_living'];
  assert.equal(validateStage(5, draft).isValid, true);

  // Stage 6: Photography (min 3 property photos + cover + bedroom photos + washroom photos + shared washroom photos)
  draft.photo_collections.cover_photo = 'https://example.com/ext1.jpg';
  draft.photo_collections.exterior_photos = [
    'https://example.com/ext1.jpg',
    'https://example.com/ext2.jpg',
  ];
  assert.equal(validateStage(6, draft).isValid, false); // Only 2 property photos & missing shared washroom photo

  draft.photo_collections.common_area_photos = ['https://example.com/ext3.jpg'];
  draft.photo_collections.shared_washroom_photos = ['https://example.com/shared-bath.jpg'];
  assert.equal(validateStage(6, draft).isValid, true);

  // Stage 7: Property Story
  draft.short_description = 'Traditional stone-and-deodar homestay in upper Jari with home-cooked Himachali meals.';
  draft.description =
    'Nestled above Jari village in Parvati Valley, Deodar Ridge Homestay welcomes travelers into our family home with quiet views, organic orchard produce, and warm wood-fired dining.';
  draft.property_highlights = ['5-minute walk from old village trail', 'Home-cooked Pahadi meals'];
  assert.equal(validateStage(7, draft).isValid, true);

  // Stage 8: Hosting Preferences
  draft.contact_phone = '9876543210';
  draft.contact_whatsapp = '9876543210';
  draft.contact_email = 'host@uttarkunth.com';
  draft.check_in_time = '12:00 PM';
  draft.check_out_time = '11:00 AM';
  draft.structured_house_rules.smoking = 'Outdoor areas only';
  draft.structured_house_rules.additional_rules =
    'Please remove outdoor trekking shoes on the wooden porch.';
  assert.equal(validateStage(8, draft).isValid, true);

  // Stage 9: Preview & Submit requires host declaration
  draft.host_declaration_accepted = false;
  assert.equal(validateStage(9, draft).isValid, false);

  draft.host_declaration_accepted = true;
  const all = evaluateAllStages(draft);
  assert.equal(all[9].isValid, true);
  assert.equal(computeDraftCompletion(draft).completionPercent, 100);

  // Compile submission payload
  const compiled = compileDraftToSubmissionPayload(draft);
  assert.equal(compiled.name, 'Deodar Ridge Homestay');
  assert.equal(compiled.property_type, 'other');
  assert.equal(compiled.other_property_type_details, 'Stone-and-deodar mountain sanctuary');
  assert.equal(compiled.property_setting, 'forest');
  assert.equal(compiled.booking_arrangement, 'individual_rooms');
  assert.equal(compiled.rooms.length, 2);
  assert.equal(compiled.rooms[1].washroom_photos.length, 0);
  assert.ok(compiled.house_rules.includes('Please remove outdoor trekking shoes'));

  // Host catalog summary formatting
  const normalized = normalizeDraftData(draft);
  const summary = formatDraftSummaryForHostCatalog({
    id: 'draft-123',
    host_id: 'host-1',
    property_id: null,
    status: 'draft',
    current_step: 9,
    completed_steps: [1, 2, 3, 4, 5, 6, 7, 8, 9],
    draft_data: normalized,
    created_at: '2026-12-04T00:00:00Z',
    updated_at: '2026-12-04T01:00:00Z',
  });
  assert.equal(summary.title, 'Deodar Ridge Homestay');
  assert.equal(summary.propertyTypeLabel, 'Other Unique Stay');
  assert.equal(summary.completionPercent, 100);
});
