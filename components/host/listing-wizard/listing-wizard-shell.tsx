'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Clock,
  Sparkles,
  FileCheck,
} from 'lucide-react';
import { ListingHeader } from './listing-header';
import { ListingProgressRail } from './listing-progress-rail';
import { ListingStepHeader } from './listing-step-header';
import { ListingNavigation } from './listing-navigation';
import { ListingLivePreview } from './listing-live-preview';
import type { DraftSaveStatus } from './listing-save-indicator';

import { Step01YourPlace } from './steps/step-01-your-place';
import { Step02LocationSurroundings } from './steps/step-02-location-surroundings';
import { Step03HowGuestsStay } from './steps/step-03-how-guests-stay';
import { Step04AccommodationSetup } from './steps/step-04-accommodation-setup';
import { Step05FacilitiesExperiences } from './steps/step-05-facilities-experiences';
import { Step06Photography } from './steps/step-06-photography';
import { Step07PropertyStory } from './steps/step-07-property-story';
import { Step08HostingPreferences } from './steps/step-08-hosting-preferences';
import { Step09PreviewSubmit } from './steps/step-09-preview-submit';

import {
  createEmptyPropertyDraftData,
  normalizeDraftData,
  type PropertyDraftData,
} from '@/lib/listing/listing-schema';
import type { StudioStageNumber } from '@/lib/listing/listing-step-config';
import {
  computeDraftCompletion,
  evaluateAllStages,
  validateStage,
} from '@/lib/listing/listing-validation';

const LOCAL_DRAFT_STORAGE_KEY = 'uttarkunth_property_studio_draft_v3_1';

interface SubmittedApplicationSummary {
  id: string;
  name: string;
  slug?: string;
  moderation_status: string;
}

export function ListingWizardShell() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedDraftId = searchParams?.get('draftId') || null;

  const [draftId, setDraftId] = useState<string | null>(requestedDraftId);
  const [currentStage, setCurrentStage] = useState<StudioStageNumber>(1);
  const [visitedStages, setVisitedStages] = useState<number[]>([1]);
  const [draftData, setDraftData] = useState<PropertyDraftData>(() =>
    createEmptyPropertyDraftData('')
  );
  const [isPreviewOpen, setIsPreviewOpen] = useState<boolean>(true);
  const [saveStatus, setSaveStatus] = useState<DraftSaveStatus>('idle');
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [showStageValidationErrors, setShowStageValidationErrors] =
    useState<boolean>(false);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submittedProperty, setSubmittedProperty] =
    useState<SubmittedApplicationSummary | null>(null);
  const [isInitializing, setIsInitializing] = useState<boolean>(
    Boolean(requestedDraftId && !requestedDraftId.startsWith('local-'))
  );

  const autosaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasHydratedRef = useRef<boolean>(false);

  const stageEvaluations = useMemo(
    () => evaluateAllStages(draftData),
    [draftData]
  );

  const { completedSteps, completionPercent } = useMemo(
    () => computeDraftCompletion(draftData),
    [draftData]
  );

  const currentStageValidation = stageEvaluations[currentStage];

  // 1. Hydrate existing draft from API (if ?draftId=...) or resume most recent draft or local backup
  useEffect(() => {
    let active = true;

    async function initStudio() {
      try {
        if (requestedDraftId && !requestedDraftId.startsWith('local-')) {
          setIsInitializing(true);
          const res = await fetch(
            `/api/host/property-drafts/${encodeURIComponent(requestedDraftId)}`,
            { cache: 'no-store' }
          );
          if (res.ok) {
            const payload = await res.json();
            if (active && payload.ok && payload.draft) {
              setDraftId(payload.draft.id);
              setDraftData(normalizeDraftData(payload.draft.draft_data));
              const step = Math.min(
                9,
                Math.max(1, Number(payload.draft.current_step) || 1)
              ) as StudioStageNumber;
              setCurrentStage(step);
              setVisitedStages((prev) =>
                Array.from(new Set([...prev, step]))
              );
              setLastSavedAt(payload.draft.updated_at);
              setSaveStatus('saved');
              hasHydratedRef.current = true;
              setIsInitializing(false);
              return;
            }
          }
        }

        // Check if user requested a brand-new draft (?new=1) or if we should load local backup
        const forceNew = searchParams?.get('new') === '1';
        if (!forceNew && typeof window !== 'undefined') {
          const rawLocal = window.localStorage.getItem(LOCAL_DRAFT_STORAGE_KEY);
          if (rawLocal) {
            try {
              const parsedLocal = JSON.parse(rawLocal);
              if (parsedLocal && parsedLocal.draft_data) {
                if (active) {
                  if (parsedLocal.id) setDraftId(parsedLocal.id);
                  setDraftData(normalizeDraftData(parsedLocal.draft_data));
                  const step = Math.min(
                    9,
                    Math.max(1, Number(parsedLocal.current_step) || 1)
                  ) as StudioStageNumber;
                  setCurrentStage(step);
                  setLastSavedAt(parsedLocal.updated_at || null);
                  setSaveStatus('local-only');
                }
              }
            } catch {
              // ignore malformed local storage
            }
          }
        }
      } catch {
        // continue with clean state
      } finally {
        if (active) {
          hasHydratedRef.current = true;
          setIsInitializing(false);
        }
      }
    }

    initStudio();
    return () => {
      active = false;
    };
  }, [requestedDraftId, searchParams]);

  // 2. Persist draft to localStorage & server API
  const persistDraftNow = useCallback(
    async (
      nextData: PropertyDraftData,
      nextStage: StudioStageNumber,
      currentDraftId: string | null
    ): Promise<string | null> => {
      const nowIso = new Date().toISOString();
      const { completedSteps: nextCompleted } = computeDraftCompletion(nextData);

      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(
            LOCAL_DRAFT_STORAGE_KEY,
            JSON.stringify({
              id: currentDraftId || 'local-draft',
              current_step: nextStage,
              completed_steps: nextCompleted,
              draft_data: nextData,
              updated_at: nowIso,
            })
          );
        } catch {
          // ignore quota error
        }
      }

      setSaveStatus('saving');

      try {
        if (!currentDraftId || currentDraftId.startsWith('local-')) {
          const res = await fetch('/api/host/property-drafts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              current_step: nextStage,
              completed_steps: nextCompleted,
              draft_data: nextData,
            }),
          });
          if (res.ok) {
            const data = await res.json();
            if (data.ok && data.draft?.id) {
              setDraftId(data.draft.id);
              setLastSavedAt(data.draft.updated_at || nowIso);
              setSaveStatus('saved');
              return data.draft.id;
            }
          }
          setLastSavedAt(nowIso);
          setSaveStatus('local-only');
          return currentDraftId || 'local-draft';
        } else {
          const res = await fetch(
            `/api/host/property-drafts/${encodeURIComponent(currentDraftId)}`,
            {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                current_step: nextStage,
                completed_steps: nextCompleted,
                draft_data: nextData,
              }),
            }
          );
          if (res.ok) {
            const data = await res.json();
            setLastSavedAt(data.savedAt || nowIso);
            setSaveStatus('saved');
            return currentDraftId;
          }
          setLastSavedAt(nowIso);
          setSaveStatus('local-only');
          return currentDraftId;
        }
      } catch {
        setLastSavedAt(nowIso);
        setSaveStatus('local-only');
        return currentDraftId || 'local-draft';
      }
    },
    []
  );

  // 3. Debounced autosave whenever draftData changes
  const handleUpdateDraftData = useCallback(
    (patch: Partial<PropertyDraftData>) => {
      setBannerError(null);
      setDraftData((prev) => {
        const next = { ...prev, ...patch };
        if (hasHydratedRef.current) {
          if (autosaveTimerRef.current) {
            clearTimeout(autosaveTimerRef.current);
          }
          autosaveTimerRef.current = setTimeout(() => {
            persistDraftNow(next, currentStage, draftId);
          }, 900);
        }
        return next;
      });
    },
    [currentStage, draftId, persistDraftNow]
  );

  const handleSelectStage = useCallback(
    (targetStage: StudioStageNumber) => {
      setShowStageValidationErrors(false);
      setBannerError(null);
      setCurrentStage(targetStage);
      setVisitedStages((prev) =>
        prev.includes(targetStage) ? prev : [...prev, targetStage]
      );
      persistDraftNow(draftData, targetStage, draftId);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [draftData, draftId, persistDraftNow]
  );

  const handleBack = useCallback(() => {
    if (currentStage > 1) {
      handleSelectStage((currentStage - 1) as StudioStageNumber);
    }
  }, [currentStage, handleSelectStage]);

  const handleContinue = useCallback(() => {
    const check = validateStage(currentStage, draftData);
    if (!check.isValid) {
      setShowStageValidationErrors(true);
      setBannerError(
        `Please complete the required fields on this step before continuing: ${check.missingItems.join(', ')}.`
      );
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (currentStage < 9) {
      handleSelectStage((currentStage + 1) as StudioStageNumber);
    }
  }, [currentStage, draftData, handleSelectStage]);

  const handleSaveAndExit = useCallback(async () => {
    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current);
    }
    await persistDraftNow(draftData, currentStage, draftId);
    router.push('/account/stays/host/properties');
  }, [currentStage, draftData, draftId, persistDraftNow, router]);

  const handleSubmitFinal = useCallback(async () => {
    setBannerError(null);
    setShowStageValidationErrors(true);

    const finalCheck = validateStage(9, draftData);
    if (!finalCheck.isValid) {
      setBannerError(
        `Before submitting, please complete: ${finalCheck.missingItems
          .slice(0, 4)
          .join(', ')}.`
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const activeId =
        (await persistDraftNow(draftData, 9, draftId)) || 'local-draft';
      const res = await fetch(
        `/api/host/property-drafts/${encodeURIComponent(activeId)}/submit`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            draft_data: draftData,
          }),
        }
      );

      const payload = await res.json();
      if (!res.ok || !payload.ok) {
        if (payload.firstInvalidStage) {
          setCurrentStage(payload.firstInvalidStage as StudioStageNumber);
        }
        throw new Error(
          payload.error || 'Could not submit your property application.'
        );
      }

      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(LOCAL_DRAFT_STORAGE_KEY);
      }

      setSubmittedProperty({
        id: payload.property?.id || 'pending-review',
        name: payload.property?.name || draftData.name,
        slug: payload.property?.slug,
        moderation_status: payload.property?.moderation_status || 'pending',
      });
    } catch (err: any) {
      setBannerError(
        err?.message || 'Submission failed. Please check your connection and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [draftData, draftId, persistDraftNow]);

  // Post-Submission Confirmation Screen (Part 5 Stage 09)
  if (submittedProperty) {
    return (
      <div
        data-testid="studio-submission-success"
        className="min-h-screen bg-[#F5F0E6] py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center"
      >
        <div className="max-w-2xl w-full bg-[#FFFDF9] rounded-2xl border border-[#D9CCB8] shadow-sm p-6 sm:p-10 space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-[#E7F3EC] border border-[#1F6A43]/25 text-[#1F6A43] flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#263D32]/10 text-[#263D32] text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-[#C55B23]" />
              <span>Application Received &middot; Under Review</span>
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#29251F]">
              {submittedProperty.name} has been submitted for curation review.
            </h1>
            <p className="text-sm text-[#5C5449] leading-relaxed">
              Thank you for preparing your property profile in Uttarkunth Property Studio. Your listing is currently <strong className="text-[#29251F]">unpublished</strong> while our administrative team verifies your details, photographs and Google Maps pin.
            </p>
          </div>

          <div className="p-4 sm:p-5 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-[#D9CCB8] pb-2.5">
              <span className="text-[#5C5449] font-medium">
                Application Reference
              </span>
              <span className="font-mono font-bold text-[#29251F]">
                {submittedProperty.id.slice(0, 12).toUpperCase()}
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-[#D9CCB8] pb-2.5">
              <span className="text-[#5C5449] font-medium">Review Status</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FFF6E8] text-[#B76E1D] font-bold uppercase text-[10px]">
                <Clock className="w-3 h-3" /> Pending Administrative Approval
              </span>
            </div>
            <div className="flex items-start gap-2 text-[#5C5449] pt-1">
              <FileCheck className="w-4 h-4 text-[#263D32] shrink-0 mt-0.5" />
              <span>
                What happens next: Once approved, your property will go live on Uttarkunth Stays and you will be able to manage bookings, availability calendars and guest reviews from your Host Workspace.
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/account/stays/host/properties"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#263D32] hover:bg-[#1A2B23] text-[#FFFDF9] text-xs sm:text-sm font-semibold shadow-sm transition-colors"
            >
              <span>Go to Host Dashboard &middot; My Properties</span>
              <ArrowRight className="w-4 h-4 text-[#C55B23]" />
            </Link>

            <Link
              href="/account/stays/host"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#F5F0E6] hover:bg-[#EAE2D3] text-[#29251F] border border-[#D9CCB8] text-xs sm:text-sm font-semibold transition-colors"
            >
              <span>Host Overview</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const visibleErrors = showStageValidationErrors
    ? currentStageValidation.errors
    : {};

  return (
    <div
      data-testid="uttarkunth-property-studio"
      className="min-h-screen flex flex-col bg-[#F5F0E6] text-[#29251F]"
    >
      {/* Top Studio Header */}
      <ListingHeader
        currentStage={currentStage}
        completionPercent={completionPercent}
        saveStatus={saveStatus}
        lastSavedAt={lastSavedAt}
        isPreviewOpen={isPreviewOpen}
        onTogglePreview={() => setIsPreviewOpen((prev) => !prev)}
        onSaveAndExit={handleSaveAndExit}
        onSelectStage={handleSelectStage}
      />

      {/* 3-Zone Studio Body */}
      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        {/* Zone 1: Left Vertical Journey Navigator */}
        <ListingProgressRail
          currentStage={currentStage}
          stageEvaluations={stageEvaluations}
          visitedStages={visitedStages}
          completionPercent={completionPercent}
          onSelectStage={handleSelectStage}
        />

        {/* Zone 2: Main Focused Stage Workspace */}
        <main className="flex-1 min-w-0 flex flex-col justify-between">
          <div className="max-w-3xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
            <ListingStepHeader stageNumber={currentStage} />

            {bannerError && (
              <div
                data-testid="studio-stage-error-banner"
                className="p-4 rounded-xl bg-[#FCECE8] border border-[#9E3B24]/30 text-[#9E3B24] text-xs font-semibold flex items-start gap-2.5"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{bannerError}</span>
              </div>
            )}

            {isInitializing ? (
              <div className="p-8 rounded-2xl bg-[#FFFDF9] border border-[#D9CCB8] text-center text-xs text-[#5C5449]">
                Preparing Uttarkunth Property Studio...
              </div>
            ) : (
              <>
                {currentStage === 1 && (
                  <Step01YourPlace
                    data={draftData}
                    onChange={handleUpdateDraftData}
                    errors={visibleErrors}
                  />
                )}
                {currentStage === 2 && (
                  <Step02LocationSurroundings
                    data={draftData}
                    onChange={handleUpdateDraftData}
                    errors={visibleErrors}
                  />
                )}
                {currentStage === 3 && (
                  <Step03HowGuestsStay
                    data={draftData}
                    onChange={handleUpdateDraftData}
                    errors={visibleErrors}
                  />
                )}
                {currentStage === 4 && (
                  <Step04AccommodationSetup
                    data={draftData}
                    onChange={handleUpdateDraftData}
                    errors={visibleErrors}
                  />
                )}
                {currentStage === 5 && (
                  <Step05FacilitiesExperiences
                    data={draftData}
                    onChange={handleUpdateDraftData}
                    errors={visibleErrors}
                  />
                )}
                {currentStage === 6 && (
                  <Step06Photography
                    data={draftData}
                    onChange={handleUpdateDraftData}
                    errors={visibleErrors}
                  />
                )}
                {currentStage === 7 && (
                  <Step07PropertyStory
                    data={draftData}
                    onChange={handleUpdateDraftData}
                    errors={visibleErrors}
                  />
                )}
                {currentStage === 8 && (
                  <Step08HostingPreferences
                    data={draftData}
                    onChange={handleUpdateDraftData}
                    errors={visibleErrors}
                  />
                )}
                {currentStage === 9 && (
                  <Step09PreviewSubmit
                    data={draftData}
                    stageEvaluations={stageEvaluations}
                    onJumpToStage={handleSelectStage}
                    onChange={handleUpdateDraftData}
                    errors={visibleErrors}
                  />
                )}
              </>
            )}
          </div>

          {/* Sticky Bottom Navigation */}
          <ListingNavigation
            currentStage={currentStage}
            isSubmitting={isSubmitting}
            canSubmitFinal={stageEvaluations[9].isValid}
            onBack={handleBack}
            onContinue={handleContinue}
            onSubmitFinal={handleSubmitFinal}
          />
        </main>

        {/* Zone 3: Contextual Live Preview Panel (Desktop Collapsible) */}
        {isPreviewOpen && <ListingLivePreview data={draftData} />}
      </div>
    </div>
  );
}
