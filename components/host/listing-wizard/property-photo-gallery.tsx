'use client';

import React from 'react';
import {
  Camera,
  Star,
  ArrowLeft,
  ArrowRight,
  Trash2,
  CheckCircle2,
  Info,
  Bath,
  BedDouble,
} from 'lucide-react';
import { PhotoUploader } from '@/components/host/photo-uploader';
import type {
  DraftPhotoCollections,
  DraftRoomUnit,
} from '@/lib/listing/listing-schema';
import { getAllPropertyGalleryPhotos } from '@/lib/listing/listing-validation';
import type { BookingArrangementSlug } from '@/lib/listing/listing-categories';

interface PropertyStudioPhotoManagerProps {
  bookingArrangement: BookingArrangementSlug | '';
  photoCollections: DraftPhotoCollections;
  rooms: DraftRoomUnit[];
  onChangePhotoCollections: (next: DraftPhotoCollections) => void;
  onChangeRooms: (nextRooms: DraftRoomUnit[]) => void;
  errors: Record<string, string>;
}

export function PropertyStudioPhotoManager({
  bookingArrangement,
  photoCollections,
  rooms,
  onChangePhotoCollections,
  onChangeRooms,
  errors,
}: PropertyStudioPhotoManagerProps) {
  const allPropertyPhotos = getAllPropertyGalleryPhotos(photoCollections);
  const currentCover =
    photoCollections.cover_photo &&
    allPropertyPhotos.includes(photoCollections.cover_photo)
      ? photoCollections.cover_photo
      : allPropertyPhotos[0] || '';

  const activeUnits =
    bookingArrangement === 'entire_property' ? rooms.slice(0, 1) : rooms;
  const hasSharedBathroomUnit = activeUnits.some((u) => !u.attached_washroom);

  const updateCollection = (
    key: keyof Omit<DraftPhotoCollections, 'cover_photo'>,
    urls: string[]
  ) => {
    const nextCollections: DraftPhotoCollections = {
      ...photoCollections,
      [key]: urls,
    };
    const combined = getAllPropertyGalleryPhotos(nextCollections);
    if (
      !nextCollections.cover_photo ||
      !combined.includes(nextCollections.cover_photo)
    ) {
      nextCollections.cover_photo = combined[0] || '';
    }
    onChangePhotoCollections(nextCollections);
  };

  const handleSelectCover = (url: string) => {
    onChangePhotoCollections({
      ...photoCollections,
      cover_photo: url,
    });
  };

  const updateUnitPhotos = (
    unitIndex: number,
    field: 'photos' | 'washroom_photos',
    urls: string[]
  ) => {
    const nextRooms = rooms.map((unit, idx) =>
      idx === unitIndex ? { ...unit, [field]: urls } : unit
    );
    onChangeRooms(nextRooms);
  };

  return (
    <div className="space-y-8">
      {/* Photography Guidance Banner */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#FFFDF9] border border-[#D9CCB8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#263D32] text-[#FFFDF9] flex items-center justify-center shrink-0">
            <Camera className="w-5 h-5 text-[#C55B23]" />
          </div>
          <div className="space-y-1">
            <h2 className="font-serif text-lg font-bold text-[#29251F]">
              Photography Checklist &amp; Quality Tips
            </h2>
            <p className="text-xs text-[#5C5449] leading-relaxed">
              Upload at least <strong className="text-[#29251F]">3 property photographs</strong> across your exterior, common areas or dining spaces, and choose your welcoming cover image. Shoot in natural daylight with horizontal (landscape) framing.
            </p>
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] text-xs font-semibold">
          <CheckCircle2
            className={`w-4 h-4 ${
              allPropertyPhotos.length >= 3
                ? 'text-[#1F6A43]'
                : 'text-[#B76E1D]'
            }`}
          />
          <span className="text-[#29251F] tabular-nums">
            {allPropertyPhotos.length} / 3+ Property Photos
          </span>
        </div>
      </div>

      {(errors.photos || errors.cover_photo) && (
        <div className="p-3.5 rounded-xl bg-[#FCECE8] border border-[#9E3B24]/30 text-xs font-semibold text-[#9E3B24] space-y-1">
          {errors.photos && <p>{errors.photos}</p>}
          {errors.cover_photo && <p>{errors.cover_photo}</p>}
        </div>
      )}

      {/* Cover Photo Selector Strip (when at least 1 property photo is uploaded) */}
      {allPropertyPhotos.length > 0 && (
        <section className="p-5 rounded-2xl bg-[#FFFDF9] border border-[#C55B23]/40 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#C55B23]">
                Primary Listing Cover Image
              </span>
              <h3 className="font-serif text-lg font-bold text-[#29251F]">
                Select Which Photograph Appears First on Search Cards
              </h3>
            </div>
            <span className="text-xs text-[#5C5449]">
              Click any photo below to set it as your cover
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {allPropertyPhotos.map((url, idx) => {
              const isCover = url === currentCover;
              return (
                <button
                  key={url}
                  type="button"
                  onClick={() => handleSelectCover(url)}
                  data-testid={`select-cover-photo-${idx}`}
                  className={`group relative aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    isCover
                      ? 'border-[#C55B23] ring-2 ring-[#C55B23]/25 shadow-sm'
                      : 'border-[#D9CCB8] hover:border-[#263D32]'
                  }`}
                >
                  <img
                    src={url}
                    alt={`Property gallery ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-1.5 bg-gradient-to-t from-black/75 via-black/30 to-transparent flex items-center justify-between text-[10px] text-white">
                    <span className="font-semibold">
                      {isCover ? 'Cover Photo' : `Photo #${idx + 1}`}
                    </span>
                    {isCover && (
                      <Star className="w-3.5 h-3.5 fill-[#C55B23] text-[#C55B23]" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Collection 1: Property Exterior & Surroundings */}
      <section className="p-5 rounded-2xl bg-[#FFFDF9] border border-[#D9CCB8] space-y-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#263D32]">
            Collection 1 &middot; Required
          </span>
          <h3 className="font-serif text-xl font-bold text-[#29251F]">
            Property Exterior &amp; Mountain Surroundings
          </h3>
          <p className="text-xs text-[#5C5449]">
            Show the building facade, entrance pathway, garden and the surrounding valley or orchard views.
          </p>
        </div>

        <PhotoUploader
          photos={photoCollections.exterior_photos}
          onChange={(urls) => updateCollection('exterior_photos', urls)}
          coverPhoto={currentCover}
          onCoverChange={handleSelectCover}
          maxPhotos={12}
          label="Upload Exterior & Surroundings Photos"
          description="JPEG, PNG, or WebP up to 8 MB each."
        />
      </section>

      {/* Collection 2: Common Areas & Living Spaces */}
      <section className="p-5 rounded-2xl bg-[#FFFDF9] border border-[#D9CCB8] space-y-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#263D32]">
            Collection 2
          </span>
          <h3 className="font-serif text-xl font-bold text-[#29251F]">
            Common Areas, Verandas &amp; Lounges
          </h3>
          <p className="text-xs text-[#5C5449]">
            Share sitting rooms, sun decks, balconies, reading corners or shared hearth spaces.
          </p>
        </div>

        <PhotoUploader
          photos={photoCollections.common_area_photos}
          onChange={(urls) => updateCollection('common_area_photos', urls)}
          coverPhoto={currentCover}
          onCoverChange={handleSelectCover}
          maxPhotos={10}
          label="Upload Common Area Photos"
          description="Add photos of verandas, lounges or shared guest spaces."
        />
      </section>

      {/* Collection 3: Dining & Outdoor Spaces */}
      <section className="p-5 rounded-2xl bg-[#FFFDF9] border border-[#D9CCB8] space-y-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#263D32]">
            Collection 3
          </span>
          <h3 className="font-serif text-xl font-bold text-[#29251F]">
            Dining Spaces, Kitchen &amp; Outdoor Sit-Outs
          </h3>
          <p className="text-xs text-[#5C5449]">
            Highlight where meals are served, bonfire seating, orchard sit-outs or local thalis.
          </p>
        </div>

        <PhotoUploader
          photos={photoCollections.dining_outdoor_photos}
          onChange={(urls) => updateCollection('dining_outdoor_photos', urls)}
          coverPhoto={currentCover}
          onCoverChange={handleSelectCover}
          maxPhotos={10}
          label="Upload Dining & Outdoor Photos"
          description="Show dining tables, garden sit-outs or home-cooked meals."
        />
      </section>

      {/* Collection 4 & 5: Accommodation Unit Photos & Private Washroom Photos */}
      <section className="space-y-4 pt-2 border-t border-[#D9CCB8]">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#C55B23]">
            Collection 4 &amp; 5 &middot; Unit-Specific Photography
          </span>
          <h3 className="font-serif text-xl font-bold text-[#29251F]">
            Accommodation Units &amp; En-Suite Washrooms
          </h3>
          <p className="text-xs text-[#5C5449]">
            Upload clear interior bedroom photos and private bathroom photos for each bookable unit configured in Stage 04.
          </p>
        </div>

        <div className="space-y-4">
          {activeUnits.map((unit, idx) => (
            <div
              key={unit.id}
              className="p-5 rounded-2xl bg-[#FFFDF9] border border-[#D9CCB8] space-y-5"
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#D9CCB8]/70">
                <div className="flex items-center gap-2">
                  <BedDouble className="w-4 h-4 text-[#C55B23]" />
                  <h4 className="font-serif text-lg font-bold text-[#29251F]">
                    {unit.room_name.trim() || `Unit #${idx + 1}`}
                  </h4>
                </div>
                <span className="text-xs font-medium text-[#5C5449]">
                  {unit.attached_washroom
                    ? 'Private attached bathroom'
                    : 'Uses shared common bathroom'}
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Bedroom / Unit Interior Photos */}
                <div className="space-y-2">
                  <span className="block text-xs font-bold uppercase tracking-wider text-[#263D32]">
                    Bedroom &amp; Interior Photos ({unit.photos.length})
                  </span>
                  <PhotoUploader
                    photos={unit.photos}
                    onChange={(urls) => updateUnitPhotos(idx, 'photos', urls)}
                    category="room"
                    maxPhotos={10}
                    label={`Upload ${unit.room_name.trim() || `Unit #${idx + 1}`} Photos`}
                    description="Show the bed, windows, seating and room layout."
                  />
                </div>

                {/* Private Attached Washroom Photos */}
                {unit.attached_washroom ? (
                  <div className="space-y-2">
                    <span className="block text-xs font-bold uppercase tracking-wider text-[#263D32]">
                      Private Attached Washroom Photos ({unit.washroom_photos.length})
                    </span>
                    <PhotoUploader
                      photos={unit.washroom_photos}
                      onChange={(urls) =>
                        updateUnitPhotos(idx, 'washroom_photos', urls)
                      }
                      category="washroom"
                      maxPhotos={6}
                      label={`Upload ${unit.room_name.trim() || `Unit #${idx + 1}`} Washroom Photos`}
                      description="Guests value seeing clean washroom fittings and geysers."
                    />
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-[#F5F0E6] border border-[#D9CCB8] flex items-start gap-2.5 text-xs text-[#5C5449] self-start">
                    <Info className="w-4 h-4 text-[#263D32] shrink-0 mt-0.5" />
                    <p>
                      This unit is set to <strong className="text-[#29251F]">Shared Common Bathroom</strong>. Upload shared washroom photographs in the dedicated section below.
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Collection 6: Shared Washroom Photos (Conditional) */}
      {hasSharedBathroomUnit && (
        <section className="p-5 rounded-2xl bg-[#FFFDF9] border border-[#D9CCB8] space-y-3">
          <div className="flex items-center gap-2">
            <Bath className="w-4 h-4 text-[#C55B23]" />
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#263D32]">
                Collection 6 &middot; Shared Washroom Facilities
              </span>
              <h3 className="font-serif text-xl font-bold text-[#29251F]">
                Shared Common Bathroom Photographs
              </h3>
            </div>
          </div>
          <p className="text-xs text-[#5C5449]">
            Because one or more of your units use a shared bathroom, upload clear photographs of the shared washroom facilities here.
          </p>

          <PhotoUploader
            photos={photoCollections.shared_washroom_photos}
            onChange={(urls) =>
              updateCollection('shared_washroom_photos', urls)
            }
            category="washroom"
            maxPhotos={8}
            label="Upload Shared Washroom Photos"
            description="Show clean shared bathrooms, hot water geysers and washbasins."
          />
        </section>
      )}
    </div>
  );
}
