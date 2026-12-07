'use client';

import React, { useState } from 'react';
import {
  Plus,
  Copy,
  Trash2,
  ChevronDown,
  ChevronUp,
  BedDouble,
  Users,
  Bath,
  Mountain,
  IndianRupee,
  Check,
} from 'lucide-react';
import {
  BED_CONFIGURATION_OPTIONS,
  ROOM_FEATURE_OPTIONS,
  ROOM_VIEW_OPTIONS,
  type BookingArrangementSlug,
  type RoomViewSlug,
} from '@/lib/listing/listing-categories';
import {
  createEmptyDraftRoomUnit,
  type DraftRoomUnit,
} from '@/lib/listing/listing-schema';
import { formatINR } from '@/lib/utils';

interface AccommodationUnitBuilderProps {
  bookingArrangement: BookingArrangementSlug | '';
  rooms: DraftRoomUnit[];
  onChangeRooms: (nextRooms: DraftRoomUnit[]) => void;
  errors: Record<string, string>;
}

export function AccommodationUnitBuilder({
  bookingArrangement,
  rooms,
  onChangeRooms,
  errors,
}: AccommodationUnitBuilderProps) {
  const isEntireProperty = bookingArrangement === 'entire_property';
  const [expandedUnitIds, setExpandedUnitIds] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    rooms.forEach((r, idx) => {
      init[r.id] = idx === 0;
    });
    return init;
  });

  const displayUnits = isEntireProperty ? rooms.slice(0, 1) : rooms;

  const toggleExpand = (id: string) => {
    setExpandedUnitIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const updateUnit = (index: number, patch: Partial<DraftRoomUnit>) => {
    const next = rooms.map((unit, idx) => {
      if (idx !== index) return unit;
      const updated = { ...unit, ...patch };
      if (patch.attached_washroom === false) {
        updated.washroom_photos = [];
      }
      return updated;
    });
    onChangeRooms(next);
  };

  const handleAddUnit = () => {
    const newUnit = createEmptyDraftRoomUnit(rooms.length + 1, false);
    onChangeRooms([...rooms, newUnit]);
    setExpandedUnitIds((prev) => ({ ...prev, [newUnit.id]: true }));
  };

  const handleDuplicateUnit = (index: number) => {
    const source = rooms[index];
    if (!source) return;
    const duplicate: DraftRoomUnit = {
      ...source,
      id: `unit-${Date.now()}-${rooms.length + 1}-${Math.random()
        .toString(36)
        .slice(2, 6)}`,
      room_name: source.room_name.trim()
        ? `${source.room_name.trim()} (Copy)`
        : '',
    };
    const next = [...rooms];
    next.splice(index + 1, 0, duplicate);
    onChangeRooms(next);
    setExpandedUnitIds((prev) => ({ ...prev, [duplicate.id]: true }));
  };

  const handleRemoveUnit = (index: number) => {
    if (rooms.length <= 1) return;
    const next = rooms.filter((_, idx) => idx !== index);
    onChangeRooms(next);
  };

  const toggleUnitFeature = (unitIndex: number, featureLabel: string) => {
    const current = rooms[unitIndex]?.features || [];
    const nextFeatures = current.includes(featureLabel)
      ? current.filter((f) => f !== featureLabel)
      : [...current, featureLabel];
    updateUnit(unitIndex, { features: nextFeatures });
  };

  return (
    <div className="space-y-6">
      {/* Summary Header Bar */}
      <div className="p-4 rounded-2xl bg-[#FFFDF9] border border-[#D9CCB8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#C55B23]">
            {isEntireProperty
              ? 'Entire Property Booking Setup'
              : 'Individual Room & Unit Inventory'}
          </span>
          <h2 className="font-serif text-xl font-bold text-[#29251F] mt-0.5">
            {isEntireProperty
              ? 'Configure Your Complete Private Property'
              : `${displayUnits.length} Bookable ${
                  displayUnits.length === 1 ? 'Accommodation Unit' : 'Accommodation Units'
                }`}
          </h2>
          <p className="text-xs text-[#5C5449]">
            {isEntireProperty
              ? 'Set the title, total guest capacity, sleeping layout, bathroom setup and nightly rate for booking the entire place.'
              : 'Add each private room, suite or cottage guests can reserve individually. You can duplicate similar rooms to save time.'}
          </p>
        </div>

        {!isEntireProperty && (
          <button
            type="button"
            onClick={handleAddUnit}
            data-testid="add-accommodation-unit-btn"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#263D32] hover:bg-[#1A2B23] text-[#FFFDF9] text-xs font-semibold shadow-2xs transition-colors shrink-0 self-start sm:self-auto cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#C55B23]" />
            <span>Add Another Room / Unit</span>
          </button>
        )}
      </div>

      {/* Unit Cards */}
      <div className="space-y-4">
        {displayUnits.map((unit, idx) => {
          const isExpanded =
            isEntireProperty || expandedUnitIds[unit.id] !== false;
          const nameError = errors[`room_${idx}_name`];
          const priceError = errors[`room_${idx}_price`];
          const hasUnitError = Boolean(nameError || priceError);

          return (
            <div
              key={unit.id}
              data-testid={`accommodation-unit-card-${idx}`}
              className={`rounded-2xl bg-[#FFFDF9] border transition-all overflow-hidden ${
                hasUnitError
                  ? 'border-[#9E3B24]'
                  : 'border-[#D9CCB8] shadow-2xs'
              }`}
            >
              {/* Unit Card Header */}
              <div className="p-4 sm:px-5 bg-[#F5F0E6]/75 border-b border-[#D9CCB8] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => !isEntireProperty && toggleExpand(unit.id)}
                  className="flex items-center gap-3 text-left min-w-0 flex-1 cursor-pointer"
                >
                  <span className="w-7 h-7 rounded-lg bg-[#263D32] text-[#FFFDF9] text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-serif text-lg font-bold text-[#29251F] truncate">
                      {unit.room_name.trim() ||
                        (isEntireProperty
                          ? 'Untitled Entire Property Unit'
                          : `Untitled Room / Unit #${idx + 1}`)}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#5C5449]">
                      <span>Up to {unit.max_guests} guests</span>
                      <span>&bull;</span>
                      <span>{unit.bed_type || 'Bed configuration'}</span>
                      <span>&bull;</span>
                      <span>
                        {unit.attached_washroom
                          ? 'Private attached bathroom'
                          : 'Shared bathroom'}
                      </span>
                      {Number(unit.base_price) >= 100 && (
                        <>
                          <span>&bull;</span>
                          <strong className="text-[#263D32]">
                            {formatINR(Number(unit.base_price))} / night
                          </strong>
                        </>
                      )}
                    </div>
                  </div>
                </button>

                {!isEntireProperty && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleDuplicateUnit(idx)}
                      title="Duplicate this unit"
                      data-testid={`duplicate-unit-btn-${idx}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFFDF9] hover:bg-[#EAE2D3] text-[#29251F] border border-[#D9CCB8] text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5 text-[#263D32]" />
                      <span className="hidden sm:inline">Duplicate</span>
                    </button>

                    {rooms.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveUnit(idx)}
                        title="Remove this unit"
                        data-testid={`remove-unit-btn-${idx}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFFDF9] hover:bg-[#FCECE8] text-[#9E3B24] border border-[#D9CCB8] text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Remove</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleExpand(unit.id)}
                      aria-label={isExpanded ? 'Collapse unit' : 'Expand unit'}
                      className="p-1.5 rounded-lg bg-[#FFFDF9] border border-[#D9CCB8] text-[#29251F] hover:bg-[#EAE2D3] cursor-pointer"
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* Unit Configuration Body */}
              {isExpanded && (
                <div className="p-5 sm:p-6 space-y-6">
                  {/* Row 1: Title & Nightly Rate & Max Guests */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-1 space-y-1.5">
                      <label
                        htmlFor={`unit-name-${idx}`}
                        className="block text-xs font-bold uppercase tracking-wider text-[#263D32]"
                      >
                        {isEntireProperty
                          ? 'Accommodation Title *'
                          : 'Room or Unit Name *'}
                      </label>
                      <input
                        id={`unit-name-${idx}`}
                        data-testid={`unit-name-input-${idx}`}
                        type="text"
                        value={unit.room_name}
                        onChange={(e) =>
                          updateUnit(idx, { room_name: e.target.value })
                        }
                        placeholder={
                          isEntireProperty
                            ? 'e.g., Complete 3-Bedroom Cedar Cottage'
                            : 'e.g., Deodar Valley View Suite'
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] text-sm text-[#29251F] focus:outline-none focus:border-[#263D32]"
                      />
                      {nameError && (
                        <p className="text-xs font-semibold text-[#9E3B24]">
                          {nameError}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor={`unit-price-${idx}`}
                        className="block text-xs font-bold uppercase tracking-wider text-[#263D32]"
                      >
                        Base Price Per Night (INR) *
                      </label>
                      <div className="relative">
                        <IndianRupee className="w-4 h-4 text-[#5C5449] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          id={`unit-price-${idx}`}
                          data-testid={`unit-price-input-${idx}`}
                          type="number"
                          min={100}
                          max={200000}
                          step={50}
                          value={unit.base_price}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateUnit(idx, {
                              base_price: val === '' ? '' : Number(val),
                            });
                          }}
                          placeholder="e.g., 2800"
                          className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] text-sm text-[#29251F] focus:outline-none focus:border-[#263D32]"
                        />
                      </div>
                      {priceError && (
                        <p className="text-xs font-semibold text-[#9E3B24]">
                          {priceError}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor={`unit-guests-${idx}`}
                        className="block text-xs font-bold uppercase tracking-wider text-[#263D32]"
                      >
                        Maximum Guests *
                      </label>
                      <div className="relative">
                        <Users className="w-4 h-4 text-[#5C5449] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          id={`unit-guests-${idx}`}
                          data-testid={`unit-guests-input-${idx}`}
                          type="number"
                          min={1}
                          max={30}
                          value={unit.max_guests}
                          onChange={(e) =>
                            updateUnit(idx, {
                              max_guests: Math.max(
                                1,
                                Math.min(30, Number(e.target.value) || 1)
                              ),
                            })
                          }
                          className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] text-sm text-[#29251F] focus:outline-none focus:border-[#263D32]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Row 2: Unit Description */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor={`unit-desc-${idx}`}
                      className="block text-xs font-bold uppercase tracking-wider text-[#263D32]"
                    >
                      Unit Description &amp; Character
                    </label>
                    <textarea
                      id={`unit-desc-${idx}`}
                      rows={2}
                      value={unit.description}
                      onChange={(e) =>
                        updateUnit(idx, { description: e.target.value })
                      }
                      placeholder="Describe the layout, woodwork, natural light, balcony or what makes this unit comfortable..."
                      className="w-full p-3.5 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] text-sm text-[#29251F] focus:outline-none focus:border-[#263D32]"
                    />
                  </div>

                  {/* Row 3: Bed Configuration Visual Options */}
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-1.5">
                      <BedDouble className="w-4 h-4 text-[#C55B23]" />
                      <span className="text-xs font-bold uppercase tracking-wider text-[#263D32]">
                        Bed Configuration *
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {BED_CONFIGURATION_OPTIONS.map((bedOpt) => {
                        const isSelected = unit.bed_type === bedOpt.value;
                        return (
                          <button
                            key={bedOpt.value}
                            type="button"
                            onClick={() =>
                              updateUnit(idx, { bed_type: bedOpt.value })
                            }
                            className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-[#FFFDF9] border-2 border-[#C55B23] shadow-2xs'
                                : 'bg-[#F5F0E6]/60 border-[#D9CCB8] hover:border-[#263D32]/50'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#29251F]">
                                {bedOpt.label}
                              </span>
                              {isSelected && (
                                <Check className="w-3.5 h-3.5 text-[#C55B23] stroke-[2.5]" />
                              )}
                            </div>
                            <span className="block text-[11px] text-[#5C5449] mt-0.5">
                              {bedOpt.description}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {unit.bed_type === 'Other / Custom configuration' && (
                      <input
                        type="text"
                        value={unit.custom_bed_notes}
                        onChange={(e) =>
                          updateUnit(idx, { custom_bed_notes: e.target.value })
                        }
                        placeholder="Describe the exact beds (e.g., 2 Queen beds + 2 floor mattresses across 2 rooms)"
                        className="w-full mt-2 px-3.5 py-2.5 rounded-xl bg-[#F5F0E6] border border-[#C55B23] text-sm text-[#29251F] focus:outline-none"
                      />
                    )}
                  </div>

                  {/* Row 4: Bathroom Arrangement & Primary View */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#D9CCB8]/70">
                    {/* Bathroom Arrangement */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5">
                        <Bath className="w-4 h-4 text-[#C55B23]" />
                        <span className="text-xs font-bold uppercase tracking-wider text-[#263D32]">
                          Bathroom Arrangement *
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateUnit(idx, { attached_washroom: true })
                          }
                          className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                            unit.attached_washroom
                              ? 'bg-[#FFFDF9] border-2 border-[#263D32] font-semibold'
                              : 'bg-[#F5F0E6]/60 border-[#D9CCB8]'
                          }`}
                        >
                          <span className="block text-xs font-bold text-[#29251F]">
                            Private Attached Bathroom
                          </span>
                          <span className="block text-[11px] text-[#5C5449] mt-0.5">
                            En-suite washroom exclusively for this unit
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            updateUnit(idx, { attached_washroom: false })
                          }
                          className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                            !unit.attached_washroom
                              ? 'bg-[#FFFDF9] border-2 border-[#263D32] font-semibold'
                              : 'bg-[#F5F0E6]/60 border-[#D9CCB8]'
                          }`}
                        >
                          <span className="block text-xs font-bold text-[#29251F]">
                            Shared Common Bathroom
                          </span>
                          <span className="block text-[11px] text-[#5C5449] mt-0.5">
                            Clean shared washroom on the property
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Room View */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5">
                        <Mountain className="w-4 h-4 text-[#C55B23]" />
                        <label
                          htmlFor={`unit-view-${idx}`}
                          className="text-xs font-bold uppercase tracking-wider text-[#263D32]"
                        >
                          Primary View from Unit
                        </label>
                      </div>
                      <select
                        id={`unit-view-${idx}`}
                        value={unit.view_type}
                        onChange={(e) =>
                          updateUnit(idx, {
                            view_type: e.target.value as RoomViewSlug,
                          })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] text-sm text-[#29251F] focus:outline-none focus:border-[#263D32]"
                      >
                        {ROOM_VIEW_OPTIONS.map((v) => (
                          <option key={v.slug} value={v.slug}>
                            {v.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Row 5: Unit-Specific Features */}
                  <div className="space-y-2 pt-2 border-t border-[#D9CCB8]/70">
                    <span className="block text-xs font-bold uppercase tracking-wider text-[#263D32]">
                      In-Room Features &amp; Comforts (Optional)
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {ROOM_FEATURE_OPTIONS.map((feat) => {
                        const hasFeat = unit.features.includes(feat);
                        return (
                          <button
                            key={feat}
                            type="button"
                            onClick={() => toggleUnitFeature(idx, feat)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                              hasFeat
                                ? 'bg-[#263D32] text-[#FFFDF9] border-[#263D32]'
                                : 'bg-[#F5F0E6] text-[#29251F] border-[#D9CCB8] hover:border-[#263D32]/50'
                            }`}
                          >
                            {hasFeat && <Check className="w-3 h-3 stroke-[2.5]" />}
                            <span>{feat}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
