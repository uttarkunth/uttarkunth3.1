// ============================================================================
// UTTARKUNTH 3.1 — CENTRALIZED PROPERTY CLASSIFICATION & LISTING CATEGORIES
// ============================================================================

export type CanonicalPropertyTypeSlug =
  | 'homestay'
  | 'guesthouse'
  | 'hotel'
  | 'cottage'
  | 'villa'
  | 'lodge'
  | 'resort'
  | 'farmstay'
  | 'other';

export type LegacyPropertyTypeSlug = 'estate' | 'cabin' | 'retreat';

export type PropertyTypeSlug = CanonicalPropertyTypeSlug | LegacyPropertyTypeSlug;

export type PropertySettingSlug =
  | 'mountain'
  | 'village'
  | 'orchard'
  | 'riverside'
  | 'forest'
  | 'valley'
  | 'countryside'
  | 'town';

export type BookingArrangementSlug = 'entire_property' | 'individual_rooms';

export type ExperienceTagSlug =
  | 'local_culture'
  | 'nature_retreat'
  | 'adventure'
  | 'wellness'
  | 'slow_living'
  | 'family_stay'
  | 'workation'
  | 'farm_experience';

export type RoomViewSlug =
  | 'mountain'
  | 'valley'
  | 'river'
  | 'garden'
  | 'forest'
  | 'village'
  | 'courtyard'
  | 'none';

export interface PropertyTypeOption {
  slug: CanonicalPropertyTypeSlug;
  label: string;
  shortLabel: string;
  description: string;
  examples: string;
  iconName:
    | 'Home'
    | 'Building'
    | 'Hotel'
    | 'Trees'
    | 'Castle'
    | 'Compass'
    | 'Sparkles'
    | 'Sprout'
    | 'MapPin';
}

export const CANONICAL_PROPERTY_TYPE_SLUGS: readonly CanonicalPropertyTypeSlug[] = [
  'homestay',
  'guesthouse',
  'hotel',
  'cottage',
  'villa',
  'lodge',
  'resort',
  'farmstay',
  'other',
] as const;

export const LEGACY_PROPERTY_TYPE_SLUGS: readonly LegacyPropertyTypeSlug[] = [
  'estate',
  'cabin',
  'retreat',
] as const;

export const ALL_ACCEPTED_PROPERTY_TYPE_SLUGS: readonly PropertyTypeSlug[] = [
  ...CANONICAL_PROPERTY_TYPE_SLUGS,
  ...LEGACY_PROPERTY_TYPE_SLUGS,
] as const;

export const PROPERTY_TYPE_OPTIONS: readonly PropertyTypeOption[] = [
  {
    slug: 'homestay',
    label: 'Homestay',
    shortLabel: 'Homestay',
    description:
      'A lived-in home or family property where guests experience personal hosting and local warmth.',
    examples: 'Family homes, traditional kath-kuni houses, village residences',
    iconName: 'Home',
  },
  {
    slug: 'guesthouse',
    label: 'Guesthouse',
    shortLabel: 'Guesthouse',
    description:
      'A dedicated small hospitality building with multiple guest rooms and welcoming common areas.',
    examples: 'Traveler guesthouses, boutique B&Bs, hillside inns',
    iconName: 'Building',
  },
  {
    slug: 'hotel',
    label: 'Hotel / Boutique Hotel',
    shortLabel: 'Boutique Hotel',
    description:
      'A professionally managed hospitality property with private rooms, full service and dedicated staff.',
    examples: 'Mountain hotels, heritage hotels, boutique stays',
    iconName: 'Hotel',
  },
  {
    slug: 'cottage',
    label: 'Cottage / Chalet',
    shortLabel: 'Cottage',
    description:
      'A standalone or cozy timber-and-stone dwelling designed for intimate, quiet stays.',
    examples: 'Mountain cottages, wood chalets, cabin-style dwellings',
    iconName: 'Trees',
  },
  {
    slug: 'villa',
    label: 'Villa / Private Home',
    shortLabel: 'Private Villa',
    description:
      'A spacious independent residence with private living areas, gardens or panoramic decks.',
    examples: 'Private holiday homes, hillside villas, family estates',
    iconName: 'Castle',
  },
  {
    slug: 'lodge',
    label: 'Lodge / Nature Retreat',
    shortLabel: 'Mountain Lodge',
    description:
      'A nature-immersed lodge built for scenic views, trails, forests or riverside tranquility.',
    examples: 'Forest lodges, trekking base lodges, nature retreats',
    iconName: 'Compass',
  },
  {
    slug: 'resort',
    label: 'Resort',
    shortLabel: 'Resort',
    description:
      'A full-featured property with expansive grounds, dining spaces and recreational facilities.',
    examples: 'Eco-resorts, valley resorts, wellness resorts',
    iconName: 'Sparkles',
  },
  {
    slug: 'farmstay',
    label: 'Farmstay / Orchard Stay',
    shortLabel: 'Farmstay',
    description:
      'A stay set within working orchards, terraced fields or organic farms with rural life.',
    examples: 'Apple orchard stays, organic farm homes, rural retreats',
    iconName: 'Sprout',
  },
  {
    slug: 'other',
    label: 'Other Unique Stay',
    shortLabel: 'Unique Stay',
    description:
      'A distinctive architectural or heritage property that does not fit standard categories.',
    examples: 'Restored heritage structures, artist residencies, eco-dwellings',
    iconName: 'MapPin',
  },
] as const;

export const LEGACY_PROPERTY_TYPE_LABELS: Record<LegacyPropertyTypeSlug, string> = {
  estate: 'Heritage Estate',
  cabin: 'Pine Cabin',
  retreat: 'Mountain Retreat',
};

export interface PropertySettingOption {
  slug: PropertySettingSlug;
  label: string;
  description: string;
  iconName:
    | 'Mountain'
    | 'Home'
    | 'Sprout'
    | 'Waves'
    | 'Trees'
    | 'Sun'
    | 'Compass'
    | 'Building2';
}

export const PROPERTY_SETTING_SLUGS: readonly PropertySettingSlug[] = [
  'mountain',
  'village',
  'orchard',
  'riverside',
  'forest',
  'valley',
  'countryside',
  'town',
] as const;

export const PROPERTY_SETTING_OPTIONS: readonly PropertySettingOption[] = [
  {
    slug: 'mountain',
    label: 'Mountain / Hill',
    description: 'High-altitude ridges, alpine slopes or elevated mountain views.',
    iconName: 'Mountain',
  },
  {
    slug: 'village',
    label: 'Village / Heritage Settlement',
    description: 'Set inside a traditional hamlet with stone lanes and local life.',
    iconName: 'Home',
  },
  {
    slug: 'orchard',
    label: 'Farm / Orchard',
    description: 'Surrounded by apple, plum or apricot orchards and terraced fields.',
    iconName: 'Sprout',
  },
  {
    slug: 'riverside',
    label: 'Riverside / Waterfront',
    description: 'Alongside a mountain river, stream or tranquil glacial valley bank.',
    iconName: 'Waves',
  },
  {
    slug: 'forest',
    label: 'Forest / Nature Edge',
    description: 'Bordering deodar, pine, oak or cedar forests and quiet nature trails.',
    iconName: 'Trees',
  },
  {
    slug: 'valley',
    label: 'Valley / Scenic Overlook',
    description: 'Open panoramic views across a broad Himalayan valley floor.',
    iconName: 'Sun',
  },
  {
    slug: 'countryside',
    label: 'Rural / Countryside',
    description: 'Peaceful pastoral surroundings away from busy road corridors.',
    iconName: 'Compass',
  },
  {
    slug: 'town',
    label: 'Town / Accessible Hub',
    description: 'Conveniently close to market towns, transit hubs and main roads.',
    iconName: 'Building2',
  },
] as const;

export interface BookingArrangementOption {
  slug: BookingArrangementSlug;
  title: string;
  subtitle: string;
  description: string;
  guestExperienceSummary: string;
  setupPreview: string;
}

export const BOOKING_ARRANGEMENT_SLUGS: readonly BookingArrangementSlug[] = [
  'entire_property',
  'individual_rooms',
] as const;

export const BOOKING_ARRANGEMENT_OPTIONS: readonly BookingArrangementOption[] = [
  {
    slug: 'entire_property',
    title: 'Entire Property',
    subtitle: 'One group books the complete place privately',
    description:
      'Guests reserve the entire home, cottage or villa exclusively for their group. No other guests share the property during their stay.',
    guestExperienceSummary:
      'Ideal for private cottages, villas, and independent family homes booked as a single unit.',
    setupPreview: 'Configures 1 complete bookable accommodation unit with total guest capacity and nightly rate.',
  },
  {
    slug: 'individual_rooms',
    title: 'Individual Rooms or Units',
    subtitle: 'Guests book separate private rooms or cottages',
    description:
      'Your property has multiple private bedrooms, suites or cottages that different guests can book individually.',
    guestExperienceSummary:
      'Ideal for homestays, guesthouses, boutique hotels, lodges and multi-cottage properties.',
    setupPreview: 'Configures multiple distinct rooms or units, each with its own rate, bed type, bathroom and photos.',
  },
] as const;

export interface ExperienceTagOption {
  slug: ExperienceTagSlug;
  label: string;
  description: string;
}

export const EXPERIENCE_TAG_SLUGS: readonly ExperienceTagSlug[] = [
  'local_culture',
  'nature_retreat',
  'adventure',
  'wellness',
  'slow_living',
  'family_stay',
  'workation',
  'farm_experience',
] as const;

export const EXPERIENCE_TAG_OPTIONS: readonly ExperienceTagOption[] = [
  {
    slug: 'local_culture',
    label: 'Local Culture & Heritage',
    description: 'Traditional architecture, regional cuisine and authentic village traditions.',
  },
  {
    slug: 'nature_retreat',
    label: 'Nature Retreat',
    description: 'Immersed in quiet forests, mountain ridges, birdsong and starlit skies.',
  },
  {
    slug: 'adventure',
    label: 'Trekking & Adventure',
    description: 'Close to trailheads, mountain passes, day hikes and outdoor exploration.',
  },
  {
    slug: 'wellness',
    label: 'Rest & Wellness',
    description: 'Peaceful spaces for meditation, reading, yoga and unhurried restoration.',
  },
  {
    slug: 'slow_living',
    label: 'Slow Mountain Living',
    description: 'Unhurried mornings, sunny verandas and long stays in a calm rhythm.',
  },
  {
    slug: 'family_stay',
    label: 'Family Friendly',
    description: 'Safe open spaces, family rooms and welcoming hospitality for all ages.',
  },
  {
    slug: 'workation',
    label: 'Remote Work & Long Stays',
    description: 'Reliable Wi-Fi, power backup and quiet work corners with inspiring views.',
  },
  {
    slug: 'farm_experience',
    label: 'Orchard & Farm Life',
    description: 'Seasonal harvests, kitchen gardens and farm-to-table mountain produce.',
  },
] as const;

export const BED_CONFIGURATION_OPTIONS: readonly {
  value: string;
  label: string;
  description: string;
}[] = [
  {
    value: 'King / Double Bed',
    label: 'King / Double Bed',
    description: 'Spacious double bed for up to 2 adults',
  },
  {
    value: 'Queen Bed',
    label: 'Queen Bed',
    description: 'Comfortable queen bed for solo travelers or couples',
  },
  {
    value: 'Twin Single Beds',
    label: 'Twin Single Beds',
    description: 'Two separate single beds in the same room',
  },
  {
    value: 'King Bed + Single Bed',
    label: 'King Bed + Single Bed',
    description: 'Ideal for small families or groups of 3',
  },
  {
    value: 'Multiple Double Beds',
    label: 'Multiple Double Beds',
    description: 'Two or more double beds for larger groups or entire homes',
  },
  {
    value: 'Other / Custom configuration',
    label: 'Other / Custom configuration',
    description: 'Specify custom bed layout or extra floor mattresses',
  },
] as const;

export const ROOM_VIEW_OPTIONS: readonly {
  slug: RoomViewSlug;
  label: string;
}[] = [
  { slug: 'mountain', label: 'Mountain View' },
  { slug: 'valley', label: 'Valley View' },
  { slug: 'river', label: 'River View' },
  { slug: 'garden', label: 'Garden / Orchard View' },
  { slug: 'forest', label: 'Forest View' },
  { slug: 'village', label: 'Village View' },
  { slug: 'courtyard', label: 'Courtyard View' },
  { slug: 'none', label: 'Standard / Interior' },
] as const;

export const PROPERTY_AMENITY_OPTIONS: readonly {
  label: string;
  category: string;
}[] = [
  { label: 'High-Speed Wi-Fi', category: 'Connectivity & Work' },
  { label: 'Free On-Site Parking', category: 'Arrival & Access' },
  { label: 'Power Backup / Inverter', category: 'Comfort & Utilities' },
  { label: '24x7 Hot Water / Geyser', category: 'Comfort & Utilities' },
  { label: 'Room Heating / Bukhari', category: 'Comfort & Utilities' },
  { label: 'Garden / Open Lawn', category: 'Outdoor Spaces' },
  { label: 'Balcony / Mountain Veranda', category: 'Outdoor Spaces' },
  { label: 'Common Living / Reading Lounge', category: 'Shared Spaces' },
  { label: 'Laundry Service', category: 'Guest Services' },
  { label: 'Pet-Friendly Stay', category: 'Guest Services' },
  { label: 'First-Aid Kit & Fire Extinguisher', category: 'Safety Essentials' },
  { label: 'Filtered Drinking Water', category: 'Comfort & Utilities' },
] as const;

export const DINING_FACILITY_OPTIONS: readonly {
  label: string;
  description: string;
}[] = [
  {
    label: 'Home-Cooked Local Meals',
    description: 'Authentic regional dishes freshly prepared by the host family or kitchen',
  },
  {
    label: 'Breakfast Available',
    description: 'Morning breakfast available on request or as part of stay',
  },
  {
    label: 'Lunch & Dinner Available',
    description: 'Freshly cooked afternoon and evening meals available at the property',
  },
  {
    label: 'Farm-to-Table Organic Produce',
    description: 'Meals prepared with homegrown vegetables, orchard fruits or local grains',
  },
  {
    label: 'Guest Kitchen / Self-Cooking Access',
    description: 'Kitchen access for guests who prefer to prepare their own meals',
  },
  {
    label: 'Custom Meal Plans (MAP / AP)',
    description: 'Flexible half-board or full-board dining arrangements available',
  },
] as const;

export const OUTDOOR_EXPERIENCE_OPTIONS: readonly {
  label: string;
  description: string;
}[] = [
  {
    label: 'Guided Village & Heritage Walks',
    description: 'Walks through local temples, kath-kuni houses and village pathways',
  },
  {
    label: 'Mountain & Forest Trail Hikes',
    description: 'Access to nearby day hikes, ridge trails and local trekking guides',
  },
  {
    label: 'Orchard & Farm Walks',
    description: 'Seasonal walks through apple orchards, terraced farms or step fields',
  },
  {
    label: 'Bonfire & Stargazing Evenings',
    description: 'Outdoor bonfire setup under clear mountain night skies',
  },
  {
    label: 'Riverside Picnics & Nature Spots',
    description: 'Easy access to mountain streams, riverbanks or quiet meadows',
  },
  {
    label: 'Local Cultural & Craft Experiences',
    description: 'Introduction to local wool weaving, folk stories and seasonal festivals',
  },
] as const;

export const ALL_STRUCTURED_AMENITIES: readonly string[] = [
  ...PROPERTY_AMENITY_OPTIONS.map((a) => a.label),
  ...DINING_FACILITY_OPTIONS.map((a) => a.label),
  ...OUTDOOR_EXPERIENCE_OPTIONS.map((a) => a.label),
] as const;

export const ROOM_FEATURE_OPTIONS: readonly string[] = [
  'Attached Private Bathroom',
  'Private Balcony / Sit-Out',
  'Panoramic Mountain View',
  'Room Heater / Extra Blankets',
  'Dedicated Work Desk & Chair',
  'Electric Kettle (Tea / Coffee)',
  '24x7 Hot Water Geyser',
  'Wardrobe & Luggage Rack',
  'Kitchenette',
  'Private Entrance',
] as const;

export const CHECK_IN_TIME_OPTIONS: readonly string[] = [
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '01:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
  'Flexible (Prior Notice)',
] as const;

export const CHECK_OUT_TIME_OPTIONS: readonly string[] = [
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '01:00 PM',
  'Flexible (Prior Notice)',
] as const;

export interface HouseRuleGroupConfig {
  key: 'smoking' | 'pets' | 'quiet_hours' | 'visitors' | 'events';
  label: string;
  options: readonly string[];
}

export const HOUSE_RULE_GROUPS: readonly HouseRuleGroupConfig[] = [
  {
    key: 'smoking',
    label: 'Smoking Policy',
    options: [
      'No smoking inside rooms (outdoor designated areas only)',
      'Strictly non-smoking property',
      'Smoking permitted in outdoor balconies and garden',
    ],
  },
  {
    key: 'pets',
    label: 'Pet Policy',
    options: [
      'Pets welcome with prior notice',
      'No pets permitted',
      'Small well-behaved pets allowed in select units',
    ],
  },
  {
    key: 'quiet_hours',
    label: 'Quiet Hours',
    options: [
      'Quiet hours after 10:00 PM to respect village peace',
      'Quiet hours after 11:00 PM',
      'No loud music or outdoor speakers at any time',
    ],
  },
  {
    key: 'visitors',
    label: 'Unregistered Visitors',
    options: [
      'Only registered overnight guests allowed inside rooms',
      'Day visitors permitted in common areas with host approval',
    ],
  },
  {
    key: 'events',
    label: 'Parties & Gatherings',
    options: [
      'No loud parties or commercial events',
      'Small family gatherings allowed with prior agreement',
    ],
  },
] as const;

export const HIMALAYAN_STATES_SUGGESTIONS: readonly string[] = [
  'Himachal Pradesh',
  'Uttarakhand',
  'Jammu & Kashmir',
  'Ladakh',
  'Sikkim',
  'Arunachal Pradesh',
  'West Bengal',
  'Meghalaya',
] as const;

// ============================================================================
// HUMAN-READABLE DISPLAY HELPERS (WITH LEGACY BACKWARD COMPATIBILITY)
// ============================================================================

export function getPropertyTypeLabel(rawSlug?: string | null): string {
  const cleaned = (rawSlug || '').toLowerCase().trim();
  if (!cleaned) return 'Homestay';

  const canonical = PROPERTY_TYPE_OPTIONS.find((opt) => opt.slug === cleaned);
  if (canonical) return canonical.label;

  if (cleaned in LEGACY_PROPERTY_TYPE_LABELS) {
    return LEGACY_PROPERTY_TYPE_LABELS[cleaned as LegacyPropertyTypeSlug];
  }

  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export function getPropertyTypeShortLabel(rawSlug?: string | null): string {
  const cleaned = (rawSlug || '').toLowerCase().trim();
  if (!cleaned) return 'Homestay';

  const canonical = PROPERTY_TYPE_OPTIONS.find((opt) => opt.slug === cleaned);
  if (canonical) return canonical.shortLabel;

  if (cleaned in LEGACY_PROPERTY_TYPE_LABELS) {
    return LEGACY_PROPERTY_TYPE_LABELS[cleaned as LegacyPropertyTypeSlug];
  }

  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export function getPropertySettingLabel(rawSlug?: string | null): string | null {
  const cleaned = (rawSlug || '').toLowerCase().trim();
  if (!cleaned) return null;

  const found = PROPERTY_SETTING_OPTIONS.find((opt) => opt.slug === cleaned);
  if (found) return found.label;

  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export function getBookingArrangementLabel(rawSlug?: string | null): string {
  const cleaned = (rawSlug || '').toLowerCase().trim();
  if (cleaned === 'entire_property') return 'Entire Property';
  return 'Individual Rooms or Units';
}

export function getExperienceTagLabel(rawSlug?: string | null): string {
  const cleaned = (rawSlug || '').toLowerCase().trim();
  const found = EXPERIENCE_TAG_OPTIONS.find((opt) => opt.slug === cleaned);
  if (found) return found.label;
  return cleaned
    .split('_')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function getRoomViewLabel(rawSlug?: string | null): string {
  const cleaned = (rawSlug || '').toLowerCase().trim();
  const found = ROOM_VIEW_OPTIONS.find((opt) => opt.slug === cleaned);
  if (found) return found.label;
  if (!cleaned || cleaned === 'none') return 'Standard View';
  return `${cleaned.charAt(0).toUpperCase() + cleaned.slice(1)} View`;
}
