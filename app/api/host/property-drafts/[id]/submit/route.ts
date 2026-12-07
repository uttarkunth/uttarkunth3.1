import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { normalizeDraftData } from '@/lib/listing/listing-schema';
import {
  compileDraftToSubmissionPayload,
  evaluateAllStages,
  validateStage,
} from '@/lib/listing/listing-validation';
import { notifyHostPropertySubmitted } from '@/lib/notifications';

export const dynamic = 'force-dynamic';

function slugifyProperty(name: string, village: string): string {
  const base = `${name}-${village}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base || 'mountain-stay'}-${suffix}`;
}

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const draftId = params.id;
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser();

    if (authErr || !user) {
      return NextResponse.json(
        { ok: false, error: 'Authentication required to submit your property.' },
        { status: 401 }
      );
    }

    let body: Record<string, any> = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    // 1. Load existing draft if draftId is not a local-only fallback ID
    let existingRow: any = null;
    if (draftId && !draftId.startsWith('local-')) {
      const { data: row } = await (supabase as any)
        .from('property_listing_drafts')
        .select('*')
        .eq('id', draftId)
        .eq('host_id', user.id)
        .maybeSingle();

      existingRow = row || null;

      if (
        existingRow &&
        existingRow.status === 'submitted' &&
        existingRow.submitted_property_id
      ) {
        return NextResponse.json({
          ok: true,
          alreadySubmitted: true,
          property: {
            id: existingRow.submitted_property_id,
            moderation_status: 'pending',
          },
          message:
            'Your property application has already been submitted and is awaiting administrative review.',
        });
      }
    }

    const mergedRawData = body?.draft_data || existingRow?.draft_data || {};
    const draftData = normalizeDraftData(mergedRawData, user.email || '');

    // 2. Strict server-side validation across all 9 stages
    const finalStageCheck = validateStage(9, draftData);
    if (!finalStageCheck.isValid) {
      const allStageEvaluations = evaluateAllStages(draftData);
      const firstInvalidStage =
        ([1, 2, 3, 4, 5, 6, 7, 8, 9] as const).find(
          (s) => !allStageEvaluations[s].isValid
        ) || 9;

      return NextResponse.json(
        {
          ok: false,
          error:
            finalStageCheck.missingItems.length > 0
              ? `Please complete: ${finalStageCheck.missingItems.slice(0, 4).join(', ')}.`
              : 'Please complete all required fields before submitting.',
          firstInvalidStage,
          stageErrors: finalStageCheck.errors,
        },
        { status: 400 }
      );
    }

    const compiled = compileDraftToSubmissionPayload(draftData);
    const adminSupabase: any = createAdminClient();

    // 3. If we have a persisted server draft, save compiled payload & attempt atomic RPC first
    if (existingRow) {
      await (supabase as any)
        .from('property_listing_drafts')
        .update({
          current_step: 9,
          completed_steps: [1, 2, 3, 4, 5, 6, 7, 8, 9],
          draft_data: {
            ...draftData,
            compiled_submission: compiled,
          },
          updated_at: new Date().toISOString(),
        })
        .eq('id', draftId)
        .eq('host_id', user.id);

      const { data: rpcResult, error: rpcErr } = await adminSupabase.rpc(
        'submit_host_property_draft',
        {
          p_draft_id: draftId,
          p_host_id: user.id,
          p_declaration_version: 'uttarkunth-3.1',
        }
      );

      if (!rpcErr && rpcResult && rpcResult.property_id) {
        try {
          await notifyHostPropertySubmitted({
            hostUserId: user.id,
            propertyName: compiled.name,
            village: compiled.village,
            hostEmail: compiled.contact_email || user.email || '',
            hostPhone: compiled.contact_phone || '',
            hostWhatsapp: compiled.contact_whatsapp || '',
          });
        } catch (notifyErr) {
          console.error('[PropertyStudioSubmit] Notification warning:', notifyErr);
        }

        return NextResponse.json({
          ok: true,
          property: {
            id: rpcResult.property_id,
            name: compiled.name,
            slug: rpcResult.slug,
            moderation_status: rpcResult.moderation_status || 'pending',
          },
          message:
            'Your property application has been submitted! Our administrative team will review your listing and photos before publishing.',
        });
      }
    }

    // 4. Resilient server-side submission path (if RPC migration is not yet applied on remote DB)
    const slug = slugifyProperty(compiled.name, compiled.village);
    const publicLocalityAddress = [
      compiled.village,
      compiled.district,
      compiled.state,
    ]
      .filter(Boolean)
      .join(', ');

    const fullInsertPayload: Record<string, any> = {
      name: compiled.name,
      slug,
      short_description: compiled.short_description,
      description: compiled.description,
      property_highlights: compiled.property_highlights,
      address: publicLocalityAddress,
      village: compiled.village,
      district: compiled.district,
      state: compiled.state,
      cover_photo: compiled.cover_photo,
      property_type: compiled.property_type,
      other_property_type_details: compiled.other_property_type_details,
      property_setting: compiled.property_setting,
      booking_arrangement: compiled.booking_arrangement,
      experience_tags: compiled.experience_tags,
      amenities: compiled.amenities,
      photos: compiled.photos,
      shared_washroom_photos: compiled.shared_washroom_photos,
      host_id: user.id,
      contact_phone: compiled.contact_phone || null,
      contact_whatsapp: compiled.contact_whatsapp || null,
      contact_email: compiled.contact_email || user.email || null,
      notify_email: compiled.notify_email,
      notify_whatsapp: compiled.notify_whatsapp,
      house_rules: compiled.house_rules || null,
      check_in_time: compiled.check_in_time,
      check_out_time: compiled.check_out_time,
      published: false,
      moderation_status: 'pending',
      moderation_notes: 'Submitted via Uttarkunth Property Studio (uttarkunth-3.1)',
    };

    let insertedProperty: any = null;
    let propErr: any = null;

    const firstAttempt = await adminSupabase
      .from('properties')
      .insert(fullInsertPayload)
      .select('id, name, slug, moderation_status')
      .single();

    if (firstAttempt.error) {
      // Fallback if remote DB has not yet added the new columns
      const {
        short_description: _sd,
        property_highlights: _ph,
        other_property_type_details: _opt,
        property_setting: _ps,
        booking_arrangement: _ba,
        experience_tags: _et,
        ...legacyCompatiblePayload
      } = fullInsertPayload;

      const secondAttempt = await adminSupabase
        .from('properties')
        .insert(legacyCompatiblePayload)
        .select('id, name, slug, moderation_status')
        .single();

      insertedProperty = secondAttempt.data;
      propErr = secondAttempt.error;
    } else {
      insertedProperty = firstAttempt.data;
    }

    if (propErr || !insertedProperty) {
      return NextResponse.json(
        {
          ok: false,
          error:
            propErr?.message ||
            'Failed to submit property application. Please try again.',
        },
        { status: 500 }
      );
    }

    const { error: locErr } = await adminSupabase
      .from('property_private_locations')
      .upsert(
        {
          property_id: insertedProperty.id,
          exact_address: compiled.exact_address,
          google_maps_url: compiled.google_maps_url,
          location_confirmed: true,
        },
        { onConflict: 'property_id' }
      );

    if (locErr) {
      await adminSupabase.from('properties').delete().eq('id', insertedProperty.id);
      return NextResponse.json(
        {
          ok: false,
          error: 'Could not save verified private location. Please check your Google Maps link.',
        },
        { status: 500 }
      );
    }

    const roomRows = compiled.rooms.map((r, idx) => ({
      property_id: insertedProperty.id,
      room_name: r.room_name,
      description: r.description,
      max_guests: r.max_guests,
      base_price: r.base_price,
      active: true,
      attached_washroom: r.attached_washroom,
      view_type: r.view_type,
      bed_type: r.bed_type,
      features: r.features,
      photos: r.photos,
      washroom_photos: r.attached_washroom ? r.washroom_photos : [],
      sort_order: idx,
    }));

    const { error: roomsErr } = await adminSupabase.from('room_units').insert(roomRows);
    if (roomsErr) {
      await adminSupabase.from('properties').delete().eq('id', insertedProperty.id);
      return NextResponse.json(
        {
          ok: false,
          error: roomsErr.message || 'Failed to save accommodation units.',
        },
        { status: 500 }
      );
    }

    await adminSupabase
      .from('property_hosts')
      .insert({
        property_id: insertedProperty.id,
        user_id: user.id,
        role: 'owner',
      })
      .select()
      .maybeSingle();

    if (existingRow) {
      await adminSupabase
        .from('property_listing_drafts')
        .update({
          status: 'submitted',
          submitted_property_id: insertedProperty.id,
          current_step: 9,
          completed_steps: [1, 2, 3, 4, 5, 6, 7, 8, 9],
          updated_at: new Date().toISOString(),
        })
        .eq('id', draftId);
    }

    try {
      await notifyHostPropertySubmitted({
        hostUserId: user.id,
        propertyName: insertedProperty.name,
        village: compiled.village,
        hostEmail: compiled.contact_email || user.email || '',
        hostPhone: compiled.contact_phone || '',
        hostWhatsapp: compiled.contact_whatsapp || '',
      });
    } catch (notifyErr) {
      console.error('[PropertyStudioSubmit] Notification warning:', notifyErr);
    }

    return NextResponse.json({
      ok: true,
      property: insertedProperty,
      message:
        'Your property application has been submitted! Our administrative team will review your listing and photos before publishing.',
    });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || 'Internal server error during submission.' },
      { status: 500 }
    );
  }
}
