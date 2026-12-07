import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import {
  createEmptyPropertyDraftData,
  normalizeDraftData,
} from '@/lib/listing/listing-schema';
import {
  formatDraftSummaryForHostCatalog,
  normalizeDraftRecord,
} from '@/lib/listing/listing-draft-service';
import { computeDraftCompletion } from '@/lib/listing/listing-validation';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser();

    if (authErr || !user) {
      return NextResponse.json(
        { ok: false, error: 'Authentication required to access property drafts.' },
        { status: 401 }
      );
    }

    const { data: rows, error } = await (supabase as any)
      .from('property_listing_drafts')
      .select('*')
      .eq('host_id', user.id)
      .eq('status', 'draft')
      .order('updated_at', { ascending: false })
      .limit(25);

    if (error) {
      // Graceful fallback if migration has not yet been applied to remote DB
      return NextResponse.json({
        ok: true,
        drafts: [],
        summaries: [],
        persistenceReady: false,
      });
    }

    const drafts = (rows || []).map((r: any) => normalizeDraftRecord(r, user.email || ''));
    const summaries = (rows || []).map((r: any) => formatDraftSummaryForHostCatalog(r));

    return NextResponse.json({
      ok: true,
      drafts,
      summaries,
      persistenceReady: true,
    });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || 'Failed to load property drafts.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser();

    if (authErr || !user) {
      return NextResponse.json(
        {
          ok: false,
          unauthenticated: true,
          persistenceReady: false,
          error: 'Please sign in to save your draft to your account. Progress is backed up locally in this browser.',
        },
        { status: 200 }
      );
    }

    let body: Record<string, any> = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const initialData = body?.draft_data
      ? normalizeDraftData(body.draft_data, user.email || '')
      : createEmptyPropertyDraftData(user.email || '');

    const { completedSteps } = computeDraftCompletion(initialData);
    const currentStep = Math.min(
      9,
      Math.max(1, Number(body?.current_step) || 1)
    );

    const { data: inserted, error: insertErr } = await (supabase as any)
      .from('property_listing_drafts')
      .insert({
        host_id: user.id,
        status: 'draft',
        current_step: currentStep,
        completed_steps: completedSteps,
        draft_data: initialData as any,
      })
      .select('*')
      .single();

    if (insertErr || !inserted) {
      return NextResponse.json(
        {
          ok: false,
          persistenceReady: false,
          error:
            insertErr?.message ||
            'Could not create server draft. Your progress is still protected locally in this browser.',
        },
        { status: 200 }
      );
    }

    const draft = normalizeDraftRecord(inserted, user.email || '');
    return NextResponse.json({
      ok: true,
      draft,
      summary: formatDraftSummaryForHostCatalog(inserted),
    });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || 'Failed to create property draft.' },
      { status: 500 }
    );
  }
}
