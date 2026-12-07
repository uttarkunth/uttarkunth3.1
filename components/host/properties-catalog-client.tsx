'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  MapPin,
  BedDouble,
  Users,
  Eye,
  Edit3,
  Plus,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowLeft,
  Calendar,
  FileText,
  Trash2,
  ArrowRight,
} from 'lucide-react';
import { useHostWorkspace } from './host-workspace-shell';
import { PropertyEditor } from './property-editor';
import { formatINR } from '@/lib/utils';
import {
  getBookingArrangementLabel,
  getPropertySettingLabel,
  getPropertyTypeLabel,
} from '@/lib/listing/listing-categories';
import {
  formatDraftSummaryForHostCatalog,
  type HostPropertyDraftSummary,
} from '@/lib/listing/listing-draft-service';

const LOCAL_DRAFT_STORAGE_KEY = 'uttarkunth_property_studio_draft_v3_1';

interface PropertiesCatalogClientProps {
  initialProperties: any[];
  initialDrafts?: HostPropertyDraftSummary[];
  isAdmin: boolean;
}

export function PropertiesCatalogClient({
  initialProperties,
  initialDrafts = [],
  isAdmin,
}: PropertiesCatalogClientProps) {
  const { selectedPropertyId } = useHostWorkspace();
  const [editingProperty, setEditingProperty] = useState<any | null>(null);
  const [drafts, setDrafts] = useState<HostPropertyDraftSummary[]>(initialDrafts);
  const [confirmDeleteDraftId, setConfirmDeleteDraftId] = useState<string | null>(
    null
  );
  const [isDeletingDraftId, setIsDeletingDraftId] = useState<string | null>(
    null
  );

  // Merge any local browser draft backup if not already in server drafts
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(LOCAL_DRAFT_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.draft_data) return;
      const localSummary = formatDraftSummaryForHostCatalog({
        id: parsed.id || 'local-draft',
        host_id: 'current',
        status: 'draft',
        current_step: parsed.current_step || 1,
        completed_steps: parsed.completed_steps || [],
        draft_data: parsed.draft_data,
        updated_at: parsed.updated_at || new Date().toISOString(),
        created_at: parsed.updated_at || new Date().toISOString(),
      });

      setDrafts((prev) => {
        if (prev.some((d) => d.id === localSummary.id)) return prev;
        return [localSummary, ...prev];
      });
    } catch {
      // ignore
    }
  }, []);

  const handleDeleteDraft = async (draftId: string) => {
    setIsDeletingDraftId(draftId);
    try {
      if (typeof window !== 'undefined') {
        const raw = window.localStorage.getItem(LOCAL_DRAFT_STORAGE_KEY);
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            if (!parsed?.id || parsed.id === draftId || draftId === 'local-draft') {
              window.localStorage.removeItem(LOCAL_DRAFT_STORAGE_KEY);
            }
          } catch {
            window.localStorage.removeItem(LOCAL_DRAFT_STORAGE_KEY);
          }
        }
      }

      if (!draftId.startsWith('local-')) {
        await fetch(`/api/host/property-drafts/${encodeURIComponent(draftId)}`, {
          method: 'DELETE',
        });
      }

      setDrafts((prev) => prev.filter((d) => d.id !== draftId));
      setConfirmDeleteDraftId(null);
    } finally {
      setIsDeletingDraftId(null);
    }
  };

  const filteredProperties = useMemo(() => {
    if (selectedPropertyId === 'all') return initialProperties;
    return initialProperties.filter((p) => p.id === selectedPropertyId);
  }, [initialProperties, selectedPropertyId]);

  if (editingProperty) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#D9CCB8]">
          <div>
            <button
              type="button"
              onClick={() => setEditingProperty(null)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#263D32] hover:text-[#1A2B23] mb-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to My Properties</span>
            </button>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#29251F]">
              Editing: {editingProperty.name || editingProperty.title}
            </h1>
          </div>
          {editingProperty.slug && (
            <Link
              href={`/stays/${editingProperty.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FFFDF9] border border-[#D9CCB8] text-xs font-semibold text-[#29251F] hover:border-[#263D32]"
            >
              <Eye className="w-3.5 h-3.5 text-[#C55B23]" />
              <span>View Public Page</span>
            </Link>
          )}
        </div>

        <PropertyEditor
          initialProperty={editingProperty}
          initialProperties={[editingProperty]}
          isAdmin={isAdmin}
        />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#D9CCB8]">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C55B23] block">
            Property Workspace
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#29251F] mt-0.5">
            My Properties
          </h1>
          <p className="text-xs sm:text-sm text-[#5C5449] mt-1">
            Manage property details, room inventory, nightly rates, photos and unfinished Property Studio drafts.
          </p>
        </div>

        <Link
          href="/host/properties/new?new=1"
          data-testid="host-add-property-cta"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#C55B23] hover:bg-[#A84C1C] text-white text-xs font-semibold transition-colors shadow-2xs self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Property</span>
        </Link>
      </div>

      {/* Unfinished Property Studio Drafts Section (Part 13) */}
      {drafts.length > 0 && (
        <section
          data-testid="host-unfinished-drafts-section"
          className="space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#C55B23]" />
              <h2 className="font-serif text-xl font-bold text-[#29251F]">
                Unfinished Property Studio Drafts ({drafts.length})
              </h2>
            </div>
            <span className="text-xs text-[#5C5449]">
              Private until submitted for review
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {drafts.map((draft) => {
              const isConfirmingDelete = confirmDeleteDraftId === draft.id;
              const isDeleting = isDeletingDraftId === draft.id;
              const resumeHref = draft.id.startsWith('local-')
                ? '/host/properties/new'
                : `/host/properties/new?draftId=${encodeURIComponent(draft.id)}`;

              return (
                <div
                  key={draft.id}
                  data-testid={`host-draft-card-${draft.id}`}
                  className="p-5 rounded-xl bg-[#FFFDF9] border-2 border-dashed border-[#C55B23]/45 shadow-2xs flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#FFF6E8] text-[#B76E1D] border border-[#B76E1D]/25 text-[10px] font-bold uppercase tracking-wider">
                          <Clock className="w-3 h-3" />
                          <span>
                            Draft &middot; Stage {draft.currentStepCode} ({draft.currentStepTitle})
                          </span>
                        </span>
                        <h3 className="font-serif text-xl font-bold text-[#29251F] mt-1.5">
                          {draft.title}
                        </h3>
                        <p className="text-xs text-[#5C5449] flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-[#C55B23] shrink-0" />
                          <span>
                            {draft.locationLabel} &middot; {draft.propertyTypeLabel}
                          </span>
                        </p>
                      </div>

                      <span className="font-mono text-xs font-bold text-[#263D32] bg-[#F5F0E6] px-2.5 py-1 rounded-lg border border-[#D9CCB8] shrink-0">
                        {draft.completionPercent}%
                      </span>
                    </div>

                    {/* Progress bar */}
                    <div className="space-y-1">
                      <div className="w-full h-1.5 rounded-full bg-[#F5F0E6] overflow-hidden">
                        <div
                          className="h-full bg-[#C55B23] rounded-full transition-all"
                          style={{
                            width: `${Math.max(8, draft.completionPercent)}%`,
                          }}
                        />
                      </div>
                      <p className="text-[11px] text-[#5C5449]">
                        Last saved:{' '}
                        {new Date(draft.updatedAt).toLocaleString([], {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </p>
                    </div>
                  </div>

                  {/* Actions: Resume Setup | Delete Draft */}
                  {isConfirmingDelete ? (
                    <div className="p-3 rounded-lg bg-[#FCECE8] border border-[#9E3B24]/30 flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#9E3B24]">
                        Delete this unfinished draft?
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteDraftId(null)}
                          className="px-2.5 py-1 rounded bg-white text-[#29251F] border border-[#D9CCB8] font-semibold cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => handleDeleteDraft(draft.id)}
                          data-testid={`confirm-delete-draft-${draft.id}`}
                          className="px-2.5 py-1 rounded bg-[#9E3B24] text-white font-semibold cursor-pointer disabled:opacity-50"
                        >
                          {isDeleting ? 'Deleting...' : 'Yes, Delete'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="pt-3 border-t border-[#D9CCB8]/70 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteDraftId(draft.id)}
                        data-testid={`delete-draft-btn-${draft.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#9E3B24] hover:bg-[#FCECE8] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete draft</span>
                      </button>

                      <Link
                        href={resumeHref}
                        data-testid={`resume-draft-btn-${draft.id}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#263D32] hover:bg-[#1A2B23] text-[#FFFDF9] text-xs font-semibold transition-colors"
                      >
                        <span>Resume setup</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#C55B23]" />
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Property Cards Grid */}
      {filteredProperties.length === 0 ? (
        <div className="rounded-xl bg-[#FFFDF9] border border-[#D9CCB8] p-12 text-center space-y-3">
          <Building2 className="w-10 h-10 text-[#263D32]/40 mx-auto" />
          <h2 className="font-serif text-xl font-semibold text-[#29251F]">
            No submitted properties found
          </h2>
          <p className="text-xs text-[#5C5449] max-w-md mx-auto">
            You do not have any submitted properties under this selection yet. Start your property profile in Uttarkunth Property Studio.
          </p>
          <Link
            href="/host/properties/new?new=1"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#263D32] text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Start Property Studio</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredProperties.map((prop) => {
            const name = prop.name || prop.title || 'Mountain Stay';
            const rooms = prop.room_units || [];
            const activeRooms = rooms.filter(
              (r: any) => r.active !== false && r.is_active !== false
            );
            const totalUnits = activeRooms.reduce(
              (sum: number, r: any) => sum + (Number(r.total_rooms) || 1),
              0
            );
            const maxCapacity = activeRooms.reduce(
              (sum: number, r: any) =>
                sum +
                (Number(r.max_guests || r.capacity || 2) *
                  (Number(r.total_rooms) || 1)),
              0
            );
            const prices = activeRooms
              .map((r: any) => Number(r.base_price || r.price_per_night || 0))
              .filter((n: number) => n > 0);
            const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
            const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;

            const isApproved =
              (prop.moderation_status || prop.approval_status) === 'approved';
            const isPublished = prop.published ?? prop.is_published ?? false;
            const hasStagedChanges =
              prop.pending_changes_status === 'pending' ||
              Boolean(prop.pending_changes);

            const coverUrl =
              prop.cover_photo ||
              (Array.isArray(prop.photos) && prop.photos[0]) ||
              'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=900&q=80';

            const settingLabel = getPropertySettingLabel(prop.property_setting);

            return (
              <div
                key={prop.id}
                data-testid={`host-property-card-${prop.id}`}
                className="rounded-xl bg-[#FFFDF9] border border-[#D9CCB8] shadow-2xs overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Cover Photo Header */}
                  <div className="relative h-48 bg-[#1A2B23] overflow-hidden">
                    <img
                      src={coverUrl}
                      alt={name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                    {/* Status Badges */}
                    <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                      {isApproved && isPublished ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#1A2B23]/90 backdrop-blur-xs text-[#A3E4B8] text-[10px] font-bold uppercase tracking-wider border border-white/10">
                          <CheckCircle2 className="w-3 h-3" />
                          Approved &bull; Live
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-950/90 backdrop-blur-xs text-amber-200 text-[10px] font-bold uppercase tracking-wider border border-amber-400/20">
                          <Clock className="w-3 h-3" />
                          {prop.moderation_status || 'Pending Review'}
                        </span>
                      )}

                      {hasStagedChanges && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#C55B23] text-white text-[10px] font-bold uppercase tracking-wider">
                          <AlertTriangle className="w-3 h-3" />
                          Staged Update Pending
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-3 left-4 right-4 text-white">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#F5A376]">
                        {getPropertyTypeLabel(prop.property_type || prop.type)}
                        {settingLabel ? ` • ${settingLabel}` : ''}
                      </span>
                      <h2 className="font-serif text-xl sm:text-2xl font-semibold leading-tight">
                        {name}
                      </h2>
                      <p className="text-xs text-[#D9CCB8] flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-[#C55B23] shrink-0" />
                        <span className="truncate">
                          {[prop.village, prop.district, prop.state]
                            .filter(Boolean)
                            .join(', ')}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Key Metrics Strip */}
                  <div className="grid grid-cols-3 divide-x divide-[#D9CCB8]/70 border-b border-[#D9CCB8]/70 bg-[#F5F0E6]/50 text-center py-3">
                    <div className="px-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#5C5449] block">
                        Room Types
                      </span>
                      <span className="text-sm font-bold text-[#29251F] inline-flex items-center gap-1 mt-0.5">
                        <BedDouble className="w-3.5 h-3.5 text-[#263D32]" />
                        {activeRooms.length} ({totalUnits} units)
                      </span>
                    </div>
                    <div className="px-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#5C5449] block">
                        Capacity
                      </span>
                      <span className="text-sm font-bold text-[#29251F] inline-flex items-center gap-1 mt-0.5">
                        <Users className="w-3.5 h-3.5 text-[#263D32]" />
                        Up to {maxCapacity} guests
                      </span>
                    </div>
                    <div className="px-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#5C5449] block">
                        Nightly Rate
                      </span>
                      <span className="text-sm font-bold text-[#263D32] block mt-0.5 tabular-nums">
                        {minPrice > 0
                          ? minPrice === maxPrice
                            ? formatINR(minPrice)
                            : `${formatINR(minPrice)}–${formatINR(maxPrice)}`
                          : '—'}
                      </span>
                    </div>
                  </div>

                  {/* Room Units Summary List */}
                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#5C5449]">
                      <span>Active Room Inventory</span>
                      {prop.booking_arrangement && (
                        <span className="text-[10px] font-semibold text-[#263D32]">
                          {getBookingArrangementLabel(prop.booking_arrangement)}
                        </span>
                      )}
                    </div>
                    {activeRooms.length === 0 ? (
                      <p className="text-xs text-[#5C5449] italic">
                        No active room units configured.
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {activeRooms.slice(0, 3).map((room: any) => (
                          <div
                            key={room.id}
                            className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-[#F5F0E6]/60 border border-[#D9CCB8]/60"
                          >
                            <div className="min-w-0 pr-2">
                              <span className="font-semibold text-[#29251F] truncate block">
                                {room.room_name || room.name}
                              </span>
                              <span className="text-[11px] text-[#5C5449]">
                                Max {room.max_guests || room.capacity || 2}{' '}
                                guests
                              </span>
                            </div>
                            <span className="font-bold text-[#263D32] tabular-nums shrink-0">
                              {formatINR(
                                Number(
                                  room.base_price || room.price_per_night || 0
                                )
                              )}
                              <span className="text-[10px] font-normal text-[#5C5449]">
                                {' '}
                                / night
                              </span>
                            </span>
                          </div>
                        ))}
                        {activeRooms.length > 3 && (
                          <p className="text-[11px] text-[#5C5449] pl-1">
                            +{activeRooms.length - 3} more room types
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="p-4 pt-3 border-t border-[#D9CCB8]/70 bg-[#F5F0E6]/30 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {prop.slug && (
                      <Link
                        href={`/stays/${prop.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFDF9] border border-[#D9CCB8] text-xs font-semibold text-[#29251F] hover:border-[#263D32] transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#C55B23]" />
                        <span>Public Page</span>
                      </Link>
                    )}
                    <Link
                      href="/account/stays/host/calendar"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFDF9] border border-[#D9CCB8] text-xs font-semibold text-[#29251F] hover:border-[#263D32] transition-colors"
                    >
                      <Calendar className="w-3.5 h-3.5 text-[#263D32]" />
                      <span>Availability</span>
                    </Link>
                  </div>

                  <button
                    type="button"
                    data-testid={`edit-property-btn-${prop.id}`}
                    onClick={() => setEditingProperty(prop)}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#263D32] hover:bg-[#1A2B23] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-[#C55B23]" />
                    <span>Edit Property &amp; Rooms</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
