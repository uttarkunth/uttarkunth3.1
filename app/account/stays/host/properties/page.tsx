import React from 'react';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getHostProperties } from '@/lib/host';
import { PropertiesCatalogClient } from '@/components/host/properties-catalog-client';
import {
  formatDraftSummaryForHostCatalog,
  type HostPropertyDraftSummary,
} from '@/lib/listing/listing-draft-service';

export const dynamic = 'force-dynamic';

export default async function HostPropertiesCatalogPage() {
  const supabase = createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { properties, isAdmin } = await getHostProperties(user?.id);

  let initialDrafts: HostPropertyDraftSummary[] = [];
  if (user?.id) {
    try {
      const { data: draftRows } = await (supabase as any)
        .from('property_listing_drafts')
        .select('*')
        .eq('host_id', user.id)
        .eq('status', 'draft')
        .order('updated_at', { ascending: false })
        .limit(20);

      if (Array.isArray(draftRows)) {
        initialDrafts = draftRows.map((row: any) =>
          formatDraftSummaryForHostCatalog(row)
        );
      }
    } catch {
      initialDrafts = [];
    }
  }

  return (
    <PropertiesCatalogClient
      initialProperties={properties}
      initialDrafts={initialDrafts}
      isAdmin={isAdmin}
    />
  );
}
