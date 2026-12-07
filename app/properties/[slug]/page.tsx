import React from 'react';
import { PropertyImage } from '@/components/property-image';
import { PropertyPhotoGallery, RoomPhotoCarousel, type PropertyGalleryPhoto } from '@/components/stays/property-photo-gallery';
import { getPropertyPhotoList } from '@/lib/property-images';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createPublicServerSupabaseClient, createServerSupabaseClient } from '@/lib/supabase/server';
import { BRAND, EXISTING_PROPERTIES } from '@/lib/constants';
import { BookingWidget } from '@/components/booking-widget';
import { RoomAvailabilityCalendar } from '@/components/stays/room-availability-calendar';
import { PropertyDetailTransitionShell } from '@/components/stays/property-detail-transition-shell';
import { MapPin, Users, CheckCircle2, Image as ImageIcon, Sparkles } from 'lucide-react';
import {
  getBookingArrangementLabel,
  getExperienceTagLabel,
  getPropertySettingLabel,
  getPropertyTypeLabel,
} from '@/lib/listing/listing-categories';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const property = await getPropertyBySlug(params.slug);
  if (!property) {
    return {
      title: `Stay Not Found — ${BRAND.name}`,
    };
  }
  return {
    title: `${property.name} — Mountain Stay in ${property.village || 'Jari'}, ${property.district || 'Kullu'} — ${BRAND.name}`,
    description: property.description?.slice(0, 160) || `Stay at ${property.name} in Himachal Pradesh. No online payment is currently collected by Uttarkunth. Guests pay their hosts directly at the property.`,
  };
}

interface PropertyDetailPageProps {
  params: {
    slug: string;
  };
  searchParams: {
    checkIn?: string;
    checkOut?: string;
    guests?: string;
  };
}

async function getPropertyBySlug(slug: string) {
  if (slug === 'wonderway-retreat') return null;

  try {
    const supabase = createPublicServerSupabaseClient();
    const { data: property, error } = await supabase
      .from('properties')
      .select('*')
      .eq('slug', slug)
      .eq('published', true)
      .eq('moderation_status', 'approved')
      .single();

    if (error || !property) {
      const fallback = EXISTING_PROPERTIES.find((p: any) => p.slug === slug && p.slug !== 'wonderway-retreat');
      return (fallback as any) || null;
    }

    const { data: rooms } = await supabase
      .from('room_units')
      .select('*')
      .eq('property_id', property.id)
      .eq('active', true)
      .order('sort_order', { ascending: true });

    return {
      ...property,
      rooms: rooms || []
    };
  } catch {
    const fallback = EXISTING_PROPERTIES.find((p: any) => p.slug === slug && p.slug !== 'wonderway-retreat');
    return (fallback as any) || null;
  }
}

async function getRelatedStays(currentId: string) {
  try {
    const supabase = createPublicServerSupabaseClient();
    const { data: properties } = await supabase
      .from('properties')
      .select('*')
      .eq('published', true)
      .eq('moderation_status', 'approved')
      .neq('id', currentId)
      .neq('slug', 'wonderway-retreat')
      .limit(2);

    return (properties || []).filter((p: any) => p.slug !== 'wonderway-retreat');
  } catch {
    return [];
  }
}

export default async function PropertyDetailPage({ params, searchParams }: PropertyDetailPageProps) {
  const property = await getPropertyBySlug(params.slug);

  if (!property) {
    notFound();
  }

  const relatedStays = await getRelatedStays(property.id);

  const amenitiesList = Array.isArray(property.amenities) ? (property.amenities as unknown as string[]) : [];
  const rooms: any[] = property.rooms || [];
  const galleryPhotos: PropertyGalleryPhoto[] = [];
  const seenGalleryUrls = new Set<string>();
  const addGalleryPhotos = (urls: string[], category: PropertyGalleryPhoto['category'], label: string) => {
    urls.forEach((url, index) => {
      if (!url || seenGalleryUrls.has(url)) return;
      seenGalleryUrls.add(url);
      galleryPhotos.push({ url, category, label, alt: `${property.name} — ${label} photo ${index + 1}` });
    });
  };
  addGalleryPhotos(getPropertyPhotoList(property.cover_photo, property.photos), 'property', 'Property');
  rooms.forEach((room: any) => {
    addGalleryPhotos(getPropertyPhotoList(null, room.photos), 'room', room.room_name || 'Room');
    if (room.attached_washroom) addGalleryPhotos(getPropertyPhotoList(null, room.washroom_photos), 'washroom', `${room.room_name || 'Room'} private washroom`);
  });
  if (rooms.some((room: any) => !room.attached_washroom)) addGalleryPhotos(getPropertyPhotoList(null, property.shared_washroom_photos), 'washroom', 'Shared washroom');

  let currentUser = null;
  try {
    const userClient = createServerSupabaseClient();
    const { data: { user } } = await userClient.auth.getUser();
    if (user) {
      currentUser = {
        name: user.user_metadata?.full_name || user.user_metadata?.name || '',
        email: user.email || '',
        phone: user.user_metadata?.phone || user.phone || '',
      };
    }
  } catch {
    currentUser = null;
  }

  return (
    <PropertyDetailTransitionShell
      propertyId={String(property.id || property.slug)}
      propertySlug={String(property.slug || property.id)}
      propertyName={property.name}
    >
      {/* Property Header */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-0.5 bg-forest/10 text-forest text-xs font-bold uppercase rounded-full">
            {getPropertyTypeLabel(property.property_type)}
          </span>
          {property.property_setting && (
            <span className="px-2.5 py-0.5 bg-forest/5 text-forest text-xs font-semibold rounded-full border border-forest/15">
              {getPropertySettingLabel(property.property_setting)}
            </span>
          )}
          {property.booking_arrangement && (
            <span className="px-2.5 py-0.5 bg-ivory-warm text-charcoal text-xs font-semibold rounded-full border border-forest/15">
              {getBookingArrangementLabel(property.booking_arrangement)}
            </span>
          )}
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-ukorange/10 text-ukorange text-xs font-semibold rounded-full">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Approved Local Host
          </span>
        </div>

        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-forest">
          {property.name}
        </h1>

        {property.short_description && (
          <p className="text-sm sm:text-base font-medium text-charcoal">
            {property.short_description}
          </p>
        )}

        <p className="flex items-center gap-1.5 text-sm text-charcoal-muted">
          <MapPin className="w-4 h-4 text-ukorange flex-shrink-0" />
          <span>{`${property.village}, ${property.district}, ${property.state}, India`}</span>
        </p>
      </div>

      {/* Single-frame photo carousel with a full gallery view. */}
      <PropertyPhotoGallery propertyName={property.name} photos={galleryPhotos} />

      {/* Content & Booking Widget Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 pt-4">
        {/* Main Details Column (2 Cols) */}
        <div className="lg:col-span-2 space-y-10">
          {/* Overview */}
          <div className="space-y-4 pb-8 border-b border-forest/10">
            <h2 className="font-serif text-2xl font-bold text-forest">About This Stay</h2>
            {Array.isArray(property.property_highlights) && property.property_highlights.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {property.property_highlights.map((hl: string, idx: number) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 p-3 rounded-xl bg-ivory-warm border border-forest/15 text-xs font-semibold text-forest"
                  >
                    <Sparkles className="w-4 h-4 text-ukorange shrink-0 mt-0.5" />
                    <span>{hl}</span>
                  </div>
                ))}
              </div>
            )}
            <p className="text-sm sm:text-base text-charcoal leading-relaxed whitespace-pre-line font-sans">
              {property.description}
            </p>
            {Array.isArray(property.experience_tags) && property.experience_tags.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {property.experience_tags.map((tag: string) => (
                  <span
                    key={tag}
                    className="px-3 py-1 rounded-full bg-ukorange/10 text-ukorange text-xs font-semibold"
                  >
                    {getExperienceTagLabel(tag)}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Room Units & Accommodations */}
          <div className="space-y-4 pb-8 border-b border-forest/10">
            <h2 className="font-serif text-2xl font-bold text-forest">Room Types &amp; Inventory</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {rooms.map((roomItem: any) => {
                const room = roomItem as any;
                return (
                  <div key={room.id} className="p-5 bg-white rounded-2xl border border-forest/15 shadow-sm space-y-3 flex flex-col justify-between">
                    <RoomPhotoCarousel photos={getPropertyPhotoList(null, room.photos)} alt={room.room_name} />
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-serif text-lg font-bold text-forest">{room.room_name}</h3>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1">
                            <span className="text-[11px] text-charcoal-muted flex items-center gap-1">
                              <Users className="w-3.5 h-3.5 text-ukorange" />
                              Max {room.max_guests} Guests
                            </span>
                            {room.attached_washroom !== undefined && (
                              <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${room.attached_washroom ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-700'}`}>
                                {room.attached_washroom ? 'Private attached washroom' : 'Shared washroom'}
                              </span>
                            )}
                            {room.view_type && room.view_type !== 'none' && (
                              <span className="px-2 py-0.5 text-[10px] font-semibold bg-sky-100 text-sky-800 rounded-full capitalize">
                                {room.view_type} View
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="font-serif text-xl font-bold text-forest whitespace-nowrap">
                          ₹{Number(room.base_price)}
                          <span className="text-xs text-charcoal-muted font-sans font-normal"> / night</span>
                        </span>
                      </div>
                      {room.description && (
                        <p className="text-xs text-charcoal-muted leading-relaxed">
                          {room.description}
                        </p>
                      )}
                    </div>
                    <div className="pt-2 text-[11px] font-medium text-forest flex items-center gap-1 border-t border-forest/5">
                      <CheckCircle2 className="w-3 h-3 text-ukorange" />
                      <span>{room.bed_type || 'Double Bed'} • Clean mountain linens included</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Room Availability Calendar */}
          <RoomAvailabilityCalendar
            propertyId={property.id}
            propertyName={property.name}
            rooms={rooms as any}
            initialCheckIn={searchParams.checkIn}
            initialCheckOut={searchParams.checkOut}
          />

          {/* Amenities */}
          <div className="space-y-4 pb-8 border-b border-forest/10">
            <h2 className="font-serif text-2xl font-bold text-forest">Amenities & Stays Features</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {amenitiesList.map((amenity: any) => (
                <div key={amenity} className="flex items-center gap-2 p-3 bg-white rounded-xl border border-forest/10 text-xs font-medium text-charcoal">
                  <CheckCircle2 className="w-4 h-4 text-ukorange flex-shrink-0" />
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Host Story & Himalayan Hospitality */}
          <div className="p-6 bg-ivory-warm rounded-2xl border border-forest/15 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-forest text-ivory flex items-center justify-center font-serif text-xl font-bold">
                U
              </div>
              <div>
                <h3 className="font-serif text-xl font-bold text-forest">Local Himalayan Host</h3>
                <span className="text-xs text-charcoal-muted">Approved Host Partner of {BRAND.name}</span>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-charcoal leading-relaxed">
              Our hosts in Jari are native mountain residents who take genuine pride in opening their homes to travelers. You will enjoy peaceful valley views, home-cooked local meals, and direct cultural exchange.
            </p>
          </div>

          {/* General Location & Privacy Policy */}
          <div className="space-y-2 pb-8 border-b border-forest/10">
            <h2 className="font-serif text-2xl font-bold text-forest flex items-center gap-2">
              <MapPin className="w-5 h-5 text-ukorange" />
              <span>Location &amp; Arrival Privacy</span>
            </h2>
            <p className="text-sm font-semibold text-charcoal">
              {[property.village, property.district, property.state].filter(Boolean).join(', ')}
            </p>
            <p className="text-xs text-charcoal-muted leading-relaxed">
              To protect host and guest privacy, the exact property address, local landmarks, and direct Google Maps navigation link are shared exclusively inside your trip itinerary once your booking is confirmed.
            </p>
          </div>

          {/* Stay Rules & Cancellation Policy */}
          <div className="space-y-4 pb-8 border-b border-forest/10 text-xs text-charcoal-muted leading-relaxed">
            <h2 className="font-serif text-2xl font-bold text-forest text-charcoal">House Rules & Stay Policy</h2>
            <ul className="space-y-2 list-disc list-inside">
              <li>Check-in: 12:00 PM onwards • Check-out: strictly before 11:00 AM.</li>
              <li>Host Approval: Every booking request is personally reviewed by the host before confirmation.</li>
              <li>Cancellation: Free cancellation for pending requests. For confirmed stays, cancellation is permitted online prior to check-in day.</li>
              <li>Respectful Tourism: The Himalayas are a sacred, fragile mountain ecosystem. Loud outdoor music is prohibited after 9:30 PM.</li>
            </ul>
          </div>
        </div>

        {/* Sticky Booking Widget Column (1 Col) */}
        <div>
          <BookingWidget
            propertyId={property.id}
            propertyName={property.name}
            hostWhatsapp={property.contact_whatsapp}
            hostPhone={property.contact_phone}
            rooms={rooms}
            sharedWashroomPhotos={getPropertyPhotoList(null, property.shared_washroom_photos)}
            initialCheckIn={searchParams.checkIn}
            initialCheckOut={searchParams.checkOut}
            initialGuests={searchParams.guests ? parseInt(searchParams.guests, 10) : 2}
            currentUser={currentUser}
          />
        </div>
      </div>

      {/* Related Real Stays (Directive C) */}
      {relatedStays.length > 0 && (
        <div className="pt-12 border-t border-forest/15 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-ukorange uppercase tracking-wider">
                Explore More in Parvati Valley
              </span>
              <h2 className="font-serif text-3xl font-bold text-forest mt-1">
                Other Authentic Himalayan Stays
              </h2>
            </div>
            <Link
              href="/stays"
              className="text-xs font-bold text-forest hover:text-ukorange transition-colors"
            >
              All Stays →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {relatedStays.map((rel: any) => {
              const relPhoto = getPropertyPhotoList(rel.cover_photo, rel.photos)[0] || null;
              return (
                <div
                  key={rel.id}
                  className="bg-white rounded-3xl border border-forest/15 overflow-hidden shadow-soft hover:shadow-lifted transition-all flex flex-col group"
                >
                  <div className="relative aspect-[3/2] bg-forest-dark overflow-hidden">
                    {relPhoto ? (
                      <PropertyImage
                        src={relPhoto}
                        alt={rel.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        transformWidth={600}
                        transformHeight={400}
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-forest-dark text-ivory/70">
                        <ImageIcon className="w-9 h-9" />
                        <span className="text-xs">Property photographs coming soon</span>
                      </div>
                    )}
                    <span className="absolute top-3 left-3 bg-forest/90 text-ivory text-xs font-semibold px-2.5 py-0.5 rounded-full">
                      {getPropertyTypeLabel(rel.property_type)}
                    </span>
                  </div>
                  <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-xs text-ukorange font-semibold">
                        📍 {rel.village || 'Jari'}, {rel.district || 'Kullu'}
                      </div>
                      <h3 className="font-serif text-xl font-bold text-forest mt-1">
                        {rel.name}
                      </h3>
                      <p className="text-xs text-charcoal-muted line-clamp-2 mt-1">
                        {rel.description}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-forest/10 flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full">
                        Request-Based Booking
                      </span>
                      <Link
                        href={`/stays/${rel.slug}`}
                        className="text-xs font-bold text-forest hover:text-ukorange"
                      >
                        View Stay Details →
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </PropertyDetailTransitionShell>
  );
}
