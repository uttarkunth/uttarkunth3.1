import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import {
  DraftPatchPayloadSchema,
  normalizeDraftData,
} from '@/lib/listing/listing-schema';
import {
  formatDraftSummaryForHostCatalog,
  normalizeDraftRecord,
} from '@/lib/listing/listing-draft-service';
import { computeDraftCompletion } from '@/lib/listing/listing-validation';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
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
        { ok: false, error: 'Authentication required.' },
        { status: 401 }
      );
    }

    const { data: row, error } = await (supabase as any)
      .from('property_listing_drafts')
      .select('*')
      .eq('id', draftId)
      .eq('host_id', user.id)
      .single();

    if (error || !row) {
      return NextResponse.json(
        { ok: false, error: 'Property draft not found or access denied.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      draft: normalizeDraftRecord(row, user.email || ''),
      summary: formatDraftSummaryForHostCatalog(row),
    });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || 'Failed to fetch property draft.' },
      { status: 500 }
    );
  }
}

export async function PATCH(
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
        { ok: false, error: 'Authentication required to save draft.' },
        { status: 401 }
      );
    }

    const rawBody = await request.json();
    const parsed = DraftPatchPayloadSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || 'Invalid draft payload.',
        },
        { status: 400 }
      );
    }

    const normalizedData = normalizeDraftData(
      parsed.data.draft_data,
      user.email || ''
    );
    const { completedSteps } = computeDraftCompletion(normalizedData);
    const nextStep = parsed.data.current_step
      ? Math.min(9, Math.max(1, parsed.data.current_step))
      : undefined;

    const updatePayload: any = {
      draft_data: normalizedData as any,
      completed_steps: completedSteps,
      updated_at: new Date().toISOString(),
    };
    if (nextStep !== undefined) {
      updatePayload.current_step = nextStep;
    }

    const { data: updated, error: updateErr } = await (supabase as any)
      .from('property_listing_drafts')
      .update(updatePayload)
      .eq('id', draftId)
      .eq('host_id', user.id)
      .eq('status', 'draft')
      .select('*')
      .single();

    if (updateErr || !updated) {
      return NextResponse.json(
        {
          ok: false,
          error:
            updateErr?.message ||
            'Draft could not be updated. It may have already been submitted.',
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      draft: normalizeDraftRecord(updated, user.email || ''),
      summary: formatDraftSummaryForHostCatalog(updated),
      savedAt: updated.updated_at,
    });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || 'Failed to save draft.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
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
        { ok: false, error: 'Authentication required.' },
        { status: 401 }
      );
    }

    // Delete only the draft row; do NOT delete shared deduplicated storage files
    const { error: deleteErr } = await (supabase as any)
      .from('property_listing_drafts')
      .delete()
      .eq('id', draftId)
      .eq('host_id', user.id)
      .eq('status', 'draft');

    if (deleteErr) {
      return NextResponse.json(
        { ok: false, error: deleteErr.message || 'Could not delete draft.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      deletedId: draftId,
    });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || 'Failed to delete draft.' },
      { status: 500 }
    );
  }
}
