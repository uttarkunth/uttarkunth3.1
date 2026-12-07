import {
  getBookingArrangementLabel,
  getPropertySettingLabel,
  getPropertyTypeLabel,
} from './listing-categories';
import {
  normalizeDraftData,
  type PropertyDraftData,
  type PropertyListingDraftRecord,
} from './listing-schema';
import { getStudioStageConfig } from './listing-step-config';
import {
  computeDraftCompletion,
  getAllPropertyGalleryPhotos,
} from './listing-validation';

export interface HostPropertyDraftSummary {
  id: string;
  host_id: string;
  status: 'draft' | 'submitted' | 'archived';
  title: string;
  propertyTypeLabel: string;
  propertySettingLabel: string | null;
  bookingArrangementLabel: string;
  locationLabel: string;
  currentStep: number;
  currentStepCode: string;
  currentStepTitle: string;
  completedSteps: number[];
  completionPercent: number;
  coverPhoto: string | null;
  roomCount: number;
  updatedAt: string;
  createdAt: string;
}

export function formatDraftSummaryForHostCatalog(
  rawRow: Record<string, any>
): HostPropertyDraftSummary {
  const draftData: PropertyDraftData = normalizeDraftData(rawRow?.draft_data);
  const { completedSteps, completionPercent } = computeDraftCompletion(draftData);
  const currentStep = Math.min(9, Math.max(1, Number(rawRow?.current_step) || 1));
  const stageCfg = getStudioStageConfig(currentStep);

  const gallery = getAllPropertyGalleryPhotos(draftData.photo_collections);
  const coverPhoto =
    draftData.photo_collections.cover_photo || gallery[0] || null;

  const locationParts = [draftData.village, draftData.district, draftData.state]
    .map((p) => (p || '').trim())
    .filter(Boolean);

  const activeUnits =
    draftData.booking_arrangement === 'entire_property'
      ? draftData.rooms.slice(0, 1)
      : draftData.rooms;

  return {
    id: String(rawRow?.id || ''),
    host_id: String(rawRow?.host_id || ''),
    status: (rawRow?.status as 'draft' | 'submitted' | 'archived') || 'draft',
    title: draftData.name.trim() || 'Untitled property',
    propertyTypeLabel: draftData.property_type
      ? getPropertyTypeLabel(draftData.property_type)
      : 'Category not selected',
    propertySettingLabel: draftData.property_setting
      ? getPropertySettingLabel(draftData.property_setting)
      : null,
    bookingArrangementLabel: draftData.booking_arrangement
      ? getBookingArrangementLabel(draftData.booking_arrangement)
      : 'Booking style not set',
    locationLabel:
      locationParts.length > 0
        ? locationParts.join(', ')
        : 'Location not entered yet',
    currentStep,
    currentStepCode: stageCfg.code,
    currentStepTitle: stageCfg.shortTitle,
    completedSteps:
      Array.isArray(rawRow?.completed_steps) && rawRow.completed_steps.length > 0
        ? rawRow.completed_steps
        : completedSteps,
    completionPercent,
    coverPhoto,
    roomCount: activeUnits.filter((r) => Boolean(r.room_name.trim())).length,
    updatedAt: String(rawRow?.updated_at || new Date().toISOString()),
    createdAt: String(rawRow?.created_at || new Date().toISOString()),
  };
}

export function normalizeDraftRecord(
  rawRow: Record<string, any>,
  defaultEmail = ''
): PropertyListingDraftRecord {
  const draftData = normalizeDraftData(rawRow?.draft_data, defaultEmail);
  const { completedSteps } = computeDraftCompletion(draftData);
  return {
    id: String(rawRow?.id || ''),
    host_id: String(rawRow?.host_id || ''),
    status: (rawRow?.status as 'draft' | 'submitted' | 'archived') || 'draft',
    current_step: Math.min(9, Math.max(1, Number(rawRow?.current_step) || 1)),
    completed_steps: Array.isArray(rawRow?.completed_steps)
      ? rawRow.completed_steps
      : completedSteps,
    draft_data: draftData,
    submitted_property_id: rawRow?.submitted_property_id || null,
    created_at: String(rawRow?.created_at || new Date().toISOString()),
    updated_at: String(rawRow?.updated_at || new Date().toISOString()),
  };
}
