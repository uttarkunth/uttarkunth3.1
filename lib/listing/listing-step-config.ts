// ============================================================================
// UTTARKUNTH 3.1 — PROPERTY STUDIO 9-STAGE & 3-CHAPTER CONFIGURATION
// ============================================================================

export type StudioStageNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export interface StudioChapterConfig {
  chapterNumber: 1 | 2 | 3;
  title: string;
  subtitle: string;
  stages: readonly StudioStageConfig[];
}

export interface StudioStageConfig {
  stageNumber: StudioStageNumber;
  code: string;
  chapterNumber: 1 | 2 | 3;
  chapterTitle: string;
  shortTitle: string;
  editorialHeading: string;
  description: string;
}

export const PROPERTY_STUDIO_STAGES: readonly StudioStageConfig[] = [
  {
    stageNumber: 1,
    code: '01',
    chapterNumber: 1,
    chapterTitle: 'Introduce Your Place',
    shortTitle: 'Your Place',
    editorialHeading: "Let's introduce your place.",
    description:
      'Give your property its name, choose the category that best describes it, and tell travelers what kind of setting surrounds it.',
  },
  {
    stageNumber: 2,
    code: '02',
    chapterNumber: 1,
    chapterTitle: 'Introduce Your Place',
    shortTitle: 'Location & Surroundings',
    editorialHeading: 'Where can guests find you?',
    description:
      'Public listings show only your village or town, district and state. Your exact address and verified Google Maps pin remain private until a booking is confirmed.',
  },
  {
    stageNumber: 3,
    code: '03',
    chapterNumber: 1,
    chapterTitle: 'Introduce Your Place',
    shortTitle: 'How Guests Can Stay',
    editorialHeading: 'How would you like to welcome guests?',
    description:
      'Choose whether guests reserve your entire property exclusively or book individual rooms and cottages.',
  },
  {
    stageNumber: 4,
    code: '04',
    chapterNumber: 2,
    chapterTitle: 'Design The Stay',
    shortTitle: 'Accommodation Setup',
    editorialHeading: "Let's configure your accommodation.",
    description:
      'Set up your bookable units with clear capacities, bed arrangements, bathroom privacy, views and nightly rates.',
  },
  {
    stageNumber: 5,
    code: '05',
    chapterNumber: 2,
    chapterTitle: 'Design The Stay',
    shortTitle: 'Facilities & Experiences',
    editorialHeading: 'What facilities & experiences do you offer?',
    description:
      'Select only the amenities, dining arrangements and local experiences genuinely available to guests.',
  },
  {
    stageNumber: 6,
    code: '06',
    chapterNumber: 2,
    chapterTitle: 'Design The Stay',
    shortTitle: 'Photography',
    editorialHeading: 'Give guests a glimpse of your place.',
    description:
      'Upload clear, natural photographs of your property exterior, common spaces, rooms and washrooms. Select a welcoming cover image.',
  },
  {
    stageNumber: 7,
    code: '07',
    chapterNumber: 2,
    chapterTitle: 'Design The Stay',
    shortTitle: "Your Property's Story",
    editorialHeading: 'What makes your place special?',
    description:
      'Write an authentic introduction, tell the story of your hospitality and architecture, and highlight what guests remember most.',
  },
  {
    stageNumber: 8,
    code: '08',
    chapterNumber: 3,
    chapterTitle: 'Prepare To Host',
    shortTitle: 'Hosting Preferences',
    editorialHeading: 'Tell us how you host.',
    description:
      'Provide your contact details for reservation notifications, set check-in and check-out windows, and establish clear house rules.',
  },
  {
    stageNumber: 9,
    code: '09',
    chapterNumber: 3,
    chapterTitle: 'Prepare To Host',
    shortTitle: 'Preview & Submit',
    editorialHeading: 'Your property is ready for its first review.',
    description:
      'Inspect how your property will appear to guests, verify all completion checks, and submit your listing for administrative review.',
  },
] as const;

export const PROPERTY_STUDIO_CHAPTERS: readonly StudioChapterConfig[] = [
  {
    chapterNumber: 1,
    title: 'Chapter 1 — Introduce Your Place',
    subtitle: 'Identity, setting & booking mode',
    stages: PROPERTY_STUDIO_STAGES.filter((s) => s.chapterNumber === 1),
  },
  {
    chapterNumber: 2,
    title: 'Chapter 2 — Design The Stay',
    subtitle: 'Rooms, amenities, photography & story',
    stages: PROPERTY_STUDIO_STAGES.filter((s) => s.chapterNumber === 2),
  },
  {
    chapterNumber: 3,
    title: 'Chapter 3 — Prepare To Host',
    subtitle: 'Contacts, rules & final review',
    stages: PROPERTY_STUDIO_STAGES.filter((s) => s.chapterNumber === 3),
  },
] as const;

export function getStudioStageConfig(stageNumber: number): StudioStageConfig {
  const found = PROPERTY_STUDIO_STAGES.find((s) => s.stageNumber === stageNumber);
  return found || PROPERTY_STUDIO_STAGES[0];
}
