-- ============================================================================
-- UTTARKUNTH 3.1 — COMPLETE PROPERTY STUDIO, DRAFTS & ATOMIC SUBMISSION RPC
-- ============================================================================
-- 1. Adds structured classification & story columns to `public.properties`:
--    - `property_setting`, `other_property_type_details`, `experience_tags`,
--      `booking_arrangement`, `short_description`, `property_highlights`
-- 2. Creates `public.property_listing_drafts` with strict Row Level Security,
--    indexes, and automatic `updated_at` timestamp maintenance.
-- 3. Creates transactional RPC `public.submit_host_property_draft` locked to
--    `service_role` to atomically submit a validated draft into `properties`,
--    `property_private_locations`, `room_units`, and `property_hosts`.
-- 4. Updates `public.admin_review_property_changes` to apply new classification
--    and story fields when staged property updates are approved by an admin.
-- ============================================================================

-- 1. Add Property Studio columns to `public.properties`
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS property_setting text,
  ADD COLUMN IF NOT EXISTS other_property_type_details text,
  ADD COLUMN IF NOT EXISTS experience_tags jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS booking_arrangement text NOT NULL DEFAULT 'individual_rooms',
  ADD COLUMN IF NOT EXISTS short_description text,
  ADD COLUMN IF NOT EXISTS property_highlights jsonb NOT NULL DEFAULT '[]'::jsonb;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'properties_booking_arrangement_check'
      AND conrelid = 'public.properties'::regclass
  ) THEN
    ALTER TABLE public.properties
      ADD CONSTRAINT properties_booking_arrangement_check
      CHECK (booking_arrangement IN ('entire_property', 'individual_rooms'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'properties_property_setting_check'
      AND conrelid = 'public.properties'::regclass
  ) THEN
    ALTER TABLE public.properties
      ADD CONSTRAINT properties_property_setting_check
      CHECK (
        property_setting IS NULL
        OR property_setting IN (
          'mountain',
          'village',
          'orchard',
          'riverside',
          'forest',
          'valley',
          'countryside',
          'town'
        )
      );
  END IF;
END;
$$;

-- 2. Create `public.property_listing_drafts`
CREATE TABLE IF NOT EXISTS public.property_listing_drafts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  host_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'archived')),
  current_step integer NOT NULL DEFAULT 1 CHECK (current_step BETWEEN 1 AND 9),
  completed_steps jsonb NOT NULL DEFAULT '[]'::jsonb,
  draft_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  submitted_property_id uuid REFERENCES public.properties(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.property_listing_drafts IS
  'Host property studio drafts for the 9-stage Uttarkunth Property Studio onboarding flow. Protected by strict owner-only RLS.';

CREATE INDEX IF NOT EXISTS idx_property_listing_drafts_host_status_updated
  ON public.property_listing_drafts (host_id, status, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_property_listing_drafts_submitted_property
  ON public.property_listing_drafts (submitted_property_id)
  WHERE submitted_property_id IS NOT NULL;

CREATE OR REPLACE FUNCTION public.touch_property_listing_drafts_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO ''
AS $function$
BEGIN
  new.updated_at := now();
  RETURN new;
END;
$function$;

DROP TRIGGER IF EXISTS trg_property_listing_drafts_updated_at ON public.property_listing_drafts;
CREATE TRIGGER trg_property_listing_drafts_updated_at
  BEFORE UPDATE ON public.property_listing_drafts
  FOR EACH ROW
  EXECUTE FUNCTION public.touch_property_listing_drafts_updated_at();

-- 3. Row Level Security for `public.property_listing_drafts`
ALTER TABLE public.property_listing_drafts ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.property_listing_drafts FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.property_listing_drafts TO authenticated;
GRANT ALL ON TABLE public.property_listing_drafts TO service_role;

DROP POLICY IF EXISTS property_listing_drafts_service_all ON public.property_listing_drafts;
CREATE POLICY property_listing_drafts_service_all
  ON public.property_listing_drafts
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS property_listing_drafts_owner_select ON public.property_listing_drafts;
CREATE POLICY property_listing_drafts_owner_select
  ON public.property_listing_drafts
  FOR SELECT
  TO authenticated
  USING (auth.uid() = host_id OR public.is_platform_admin());

DROP POLICY IF EXISTS property_listing_drafts_owner_insert ON public.property_listing_drafts;
CREATE POLICY property_listing_drafts_owner_insert
  ON public.property_listing_drafts
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = host_id AND status = 'draft');

DROP POLICY IF EXISTS property_listing_drafts_owner_update ON public.property_listing_drafts;
CREATE POLICY property_listing_drafts_owner_update
  ON public.property_listing_drafts
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = host_id AND status = 'draft')
  WITH CHECK (auth.uid() = host_id AND status IN ('draft', 'archived'));

DROP POLICY IF EXISTS property_listing_drafts_owner_delete ON public.property_listing_drafts;
CREATE POLICY property_listing_drafts_owner_delete
  ON public.property_listing_drafts
  FOR DELETE
  TO authenticated
  USING (auth.uid() = host_id AND status = 'draft');

-- 4. Atomic Submission RPC: `public.submit_host_property_draft`
CREATE OR REPLACE FUNCTION public.submit_host_property_draft(
  p_draft_id uuid,
  p_host_id uuid,
  p_declaration_version text DEFAULT 'uttarkunth-3.1'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_draft public.property_listing_drafts%rowtype;
  v_payload jsonb;
  v_name text;
  v_property_type text;
  v_other_type_details text;
  v_property_setting text;
  v_booking_arrangement text;
  v_short_description text;
  v_description text;
  v_village text;
  v_district text;
  v_state text;
  v_public_address text;
  v_exact_address text;
  v_google_maps_url text;
  v_location_confirmed boolean;
  v_cover_photo text;
  v_photos jsonb;
  v_shared_washroom_photos jsonb;
  v_amenities jsonb;
  v_experience_tags jsonb;
  v_property_highlights jsonb;
  v_contact_phone text;
  v_contact_whatsapp text;
  v_contact_email text;
  v_notify_email boolean;
  v_notify_whatsapp boolean;
  v_check_in_time text;
  v_check_out_time text;
  v_house_rules text;
  v_rooms jsonb;
  v_room jsonb;
  v_base_slug text;
  v_slug text;
  v_property_id uuid;
  v_existing_slug text;
  v_room_idx integer := 0;
BEGIN
  IF p_draft_id IS NULL OR p_host_id IS NULL THEN
    RAISE EXCEPTION 'Draft ID and Host ID are required.';
  END IF;

  SELECT * INTO v_draft
  FROM public.property_listing_drafts
  WHERE id = p_draft_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Property draft not found.';
  END IF;

  IF v_draft.host_id IS DISTINCT FROM p_host_id THEN
    RAISE EXCEPTION 'Forbidden: You do not own this property draft.';
  END IF;

  -- Idempotency: if already submitted, return the existing property record
  IF v_draft.status = 'submitted' AND v_draft.submitted_property_id IS NOT NULL THEN
    SELECT slug INTO v_existing_slug
    FROM public.properties
    WHERE id = v_draft.submitted_property_id;

    RETURN jsonb_build_object(
      'property_id', v_draft.submitted_property_id,
      'slug', COALESCE(v_existing_slug, ''),
      'moderation_status', 'pending',
      'already_submitted', true
    );
  END IF;

  IF v_draft.status <> 'draft' THEN
    RAISE EXCEPTION 'Only active drafts can be submitted.';
  END IF;

  v_payload := COALESCE(v_draft.draft_data->'compiled_submission', v_draft.draft_data);

  v_name := btrim(COALESCE(v_payload->>'name', ''));
  IF length(v_name) < 3 THEN
    RAISE EXCEPTION 'Property name must be at least 3 characters.';
  END IF;

  v_property_type := COALESCE(NULLIF(btrim(v_payload->>'property_type'), ''), 'homestay');
  v_other_type_details := NULLIF(btrim(COALESCE(v_payload->>'other_property_type_details', '')), '');
  v_property_setting := NULLIF(btrim(COALESCE(v_payload->>'property_setting', '')), '');
  v_booking_arrangement := COALESCE(NULLIF(btrim(v_payload->>'booking_arrangement'), ''), 'individual_rooms');
  IF v_booking_arrangement NOT IN ('entire_property', 'individual_rooms') THEN
    v_booking_arrangement := 'individual_rooms';
  END IF;

  v_short_description := NULLIF(btrim(COALESCE(v_payload->>'short_description', '')), '');
  v_description := btrim(COALESCE(v_payload->>'description', ''));
  IF length(v_description) < 20 THEN
    RAISE EXCEPTION 'Property description must be at least 20 characters.';
  END IF;

  v_village := btrim(COALESCE(v_payload->>'village', ''));
  v_district := btrim(COALESCE(v_payload->>'district', ''));
  v_state := btrim(COALESCE(v_payload->>'state', ''));
  IF length(v_village) < 2 OR length(v_district) < 2 OR length(v_state) < 2 THEN
    RAISE EXCEPTION 'Village, district, and state are required.';
  END IF;

  v_public_address := CONCAT_WS(', ', v_village, v_district, v_state);
  v_exact_address := btrim(COALESCE(v_payload->>'exact_address', ''));
  v_google_maps_url := btrim(COALESCE(v_payload->>'google_maps_url', ''));
  v_location_confirmed := COALESCE((v_payload->>'location_confirmed')::boolean, false);

  IF length(v_exact_address) < 8 THEN
    RAISE EXCEPTION 'Exact property address is required.';
  END IF;

  IF NOT public.is_valid_google_maps_url(v_google_maps_url) OR NOT v_location_confirmed THEN
    RAISE EXCEPTION 'A valid, confirmed Google Maps share URL is required.';
  END IF;

  v_photos := CASE
    WHEN jsonb_typeof(v_payload->'photos') = 'array' THEN v_payload->'photos'
    ELSE '[]'::jsonb
  END;

  IF jsonb_array_length(v_photos) < 3 THEN
    RAISE EXCEPTION 'At least 3 property photographs are required before submission.';
  END IF;

  v_cover_photo := COALESCE(
    NULLIF(btrim(v_payload->>'cover_photo'), ''),
    v_photos->>0
  );

  v_shared_washroom_photos := CASE
    WHEN jsonb_typeof(v_payload->'shared_washroom_photos') = 'array' THEN v_payload->'shared_washroom_photos'
    ELSE '[]'::jsonb
  END;

  v_amenities := CASE
    WHEN jsonb_typeof(v_payload->'amenities') = 'array' THEN v_payload->'amenities'
    ELSE '[]'::jsonb
  END;

  v_experience_tags := CASE
    WHEN jsonb_typeof(v_payload->'experience_tags') = 'array' THEN v_payload->'experience_tags'
    ELSE '[]'::jsonb
  END;

  v_property_highlights := CASE
    WHEN jsonb_typeof(v_payload->'property_highlights') = 'array' THEN v_payload->'property_highlights'
    ELSE '[]'::jsonb
  END;

  v_contact_phone := NULLIF(btrim(COALESCE(v_payload->>'contact_phone', '')), '');
  v_contact_whatsapp := COALESCE(NULLIF(btrim(v_payload->>'contact_whatsapp'), ''), v_contact_phone);
  v_contact_email := NULLIF(btrim(COALESCE(v_payload->>'contact_email', '')), '');
  v_notify_email := COALESCE((v_payload->>'notify_email')::boolean, true);
  v_notify_whatsapp := COALESCE((v_payload->>'notify_whatsapp')::boolean, true);
  v_check_in_time := COALESCE(NULLIF(btrim(v_payload->>'check_in_time'), ''), '12:00 PM');
  v_check_out_time := COALESCE(NULLIF(btrim(v_payload->>'check_out_time'), ''), '11:00 AM');
  v_house_rules := NULLIF(btrim(COALESCE(v_payload->>'house_rules', '')), '');

  v_rooms := CASE
    WHEN jsonb_typeof(v_payload->'rooms') = 'array' THEN v_payload->'rooms'
    ELSE '[]'::jsonb
  END;

  IF jsonb_array_length(v_rooms) < 1 THEN
    RAISE EXCEPTION 'At least one accommodation unit is required.';
  END IF;

  v_base_slug := trim(both '-' from regexp_replace(lower(v_name), '[^a-z0-9]+', '-', 'g'));
  IF length(v_base_slug) < 2 THEN
    v_base_slug := 'mountain-stay';
  END IF;
  v_slug := v_base_slug || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 6);

  INSERT INTO public.properties (
    name,
    slug,
    description,
    short_description,
    property_highlights,
    address,
    village,
    district,
    state,
    cover_photo,
    property_type,
    other_property_type_details,
    property_setting,
    booking_arrangement,
    experience_tags,
    amenities,
    photos,
    shared_washroom_photos,
    host_id,
    contact_phone,
    contact_whatsapp,
    contact_email,
    notify_email,
    notify_whatsapp,
    house_rules,
    check_in_time,
    check_out_time,
    published,
    moderation_status,
    moderation_notes
  )
  VALUES (
    v_name,
    v_slug,
    v_description,
    v_short_description,
    v_property_highlights,
    v_public_address,
    v_village,
    v_district,
    v_state,
    v_cover_photo,
    v_property_type,
    v_other_type_details,
    v_property_setting,
    v_booking_arrangement,
    v_experience_tags,
    v_amenities,
    v_photos,
    v_shared_washroom_photos,
    p_host_id,
    v_contact_phone,
    v_contact_whatsapp,
    v_contact_email,
    v_notify_email,
    v_notify_whatsapp,
    v_house_rules,
    v_check_in_time,
    v_check_out_time,
    false,
    'pending',
    'Submitted via Uttarkunth Property Studio (' || COALESCE(p_declaration_version, 'uttarkunth-3.1') || ')'
  )
  RETURNING id INTO v_property_id;

  INSERT INTO public.property_private_locations (
    property_id,
    exact_address,
    google_maps_url,
    location_confirmed
  )
  VALUES (
    v_property_id,
    v_exact_address,
    v_google_maps_url,
    true
  )
  ON CONFLICT (property_id) DO UPDATE
  SET exact_address = EXCLUDED.exact_address,
      google_maps_url = EXCLUDED.google_maps_url,
      location_confirmed = true,
      updated_at = now();

  FOR v_room IN
    SELECT value FROM jsonb_array_elements(v_rooms)
  LOOP
    INSERT INTO public.room_units (
      property_id,
      room_name,
      description,
      max_guests,
      base_price,
      active,
      attached_washroom,
      view_type,
      bed_type,
      features,
      photos,
      washroom_photos,
      sort_order
    )
    VALUES (
      v_property_id,
      COALESCE(NULLIF(btrim(v_room->>'room_name'), ''), 'Accommodation Unit ' || (v_room_idx + 1)),
      NULLIF(btrim(COALESCE(v_room->>'description', '')), ''),
      GREATEST(1, LEAST(30, COALESCE((v_room->>'max_guests')::integer, 2))),
      GREATEST(100, COALESCE((v_room->>'base_price')::numeric, 1000)),
      true,
      COALESCE((v_room->>'attached_washroom')::boolean, true),
      COALESCE(NULLIF(btrim(v_room->>'view_type'), ''), 'mountain'),
      COALESCE(NULLIF(btrim(v_room->>'bed_type'), ''), 'King / Double Bed'),
      CASE WHEN jsonb_typeof(v_room->'features') = 'array' THEN v_room->'features' ELSE '[]'::jsonb END,
      CASE WHEN jsonb_typeof(v_room->'photos') = 'array' THEN v_room->'photos' ELSE '[]'::jsonb END,
      CASE
        WHEN COALESCE((v_room->>'attached_washroom')::boolean, true)
             AND jsonb_typeof(v_room->'washroom_photos') = 'array'
        THEN v_room->'washroom_photos'
        ELSE '[]'::jsonb
      END,
      v_room_idx
    );
    v_room_idx := v_room_idx + 1;
  END LOOP;

  INSERT INTO public.property_hosts (property_id, user_id, role)
  VALUES (v_property_id, p_host_id, 'owner')
  ON CONFLICT (property_id, user_id) DO NOTHING;

  UPDATE public.property_listing_drafts
  SET status = 'submitted',
      submitted_property_id = v_property_id,
      current_step = 9,
      completed_steps = '[1,2,3,4,5,6,7,8,9]'::jsonb,
      updated_at = now()
  WHERE id = p_draft_id;

  RETURN jsonb_build_object(
    'property_id', v_property_id,
    'slug', v_slug,
    'moderation_status', 'pending',
    'already_submitted', false
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.submit_host_property_draft(uuid, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_host_property_draft(uuid, uuid, text) TO service_role;

-- 5. Update `public.admin_review_property_changes` to include new classification & story fields
CREATE OR REPLACE FUNCTION public.admin_review_property_changes(
  p_property_id uuid,
  p_action text,
  p_admin_notes text DEFAULT NULL::text,
  p_admin_user_id uuid DEFAULT auth.uid()
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_property public.properties%rowtype;
  v_private_loc public.property_private_locations%rowtype;
  v_has_private_pending boolean := false;
  v_is_admin boolean := false;
  v_changes jsonb;
  v_location jsonb;
  v_room jsonb;
  v_room_id uuid;
  v_attached boolean;
  v_deleted boolean;
  v_next_village text;
  v_next_district text;
  v_next_state text;
BEGIN
  IF current_setting('request.jwt.claim.role', true) = 'service_role'
     OR current_user IN ('postgres', 'supabase_admin') THEN
    v_is_admin := true;
  ELSE
    SELECT (public.is_platform_admin() OR public.is_platform_admin_for_user(p_admin_user_id))
      INTO v_is_admin;
  END IF;

  IF NOT COALESCE(v_is_admin, false) THEN
    RAISE EXCEPTION 'Unauthorized: Only platform administrators can review property changes.';
  END IF;

  IF p_action NOT IN ('approve', 'reject') THEN
    RAISE EXCEPTION 'Invalid action. Must be approve or reject.';
  END IF;

  SELECT * INTO v_property
  FROM public.properties
  WHERE id = p_property_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Property not found.';
  END IF;

  SELECT * INTO v_private_loc
  FROM public.property_private_locations
  WHERE property_id = p_property_id
  FOR UPDATE;

  IF FOUND THEN
    v_has_private_pending := (
      v_private_loc.pending_exact_address IS NOT NULL
      OR v_private_loc.pending_google_maps_url IS NOT NULL
    );
  END IF;

  v_changes := v_property.pending_changes;
  IF v_changes IS NULL AND NOT v_has_private_pending THEN
    RAISE EXCEPTION 'No pending changes to review for this property.';
  END IF;

  v_changes := COALESCE(v_changes, '{}'::jsonb);

  IF p_action = 'approve' THEN
    v_next_village := CASE WHEN v_changes ? 'village' THEN v_changes->>'village' ELSE v_property.village END;
    v_next_district := CASE WHEN v_changes ? 'district' THEN v_changes->>'district' ELSE v_property.district END;
    v_next_state := CASE WHEN v_changes ? 'state' THEN v_changes->>'state' ELSE v_property.state END;

    UPDATE public.properties
    SET name = CASE WHEN v_changes ? 'name' THEN COALESCE(NULLIF(btrim(v_changes->>'name'), ''), name) ELSE name END,
        short_description = CASE WHEN v_changes ? 'short_description' THEN v_changes->>'short_description' ELSE short_description END,
        description = CASE WHEN v_changes ? 'description' THEN v_changes->>'description' ELSE description END,
        property_highlights = CASE WHEN v_changes ? 'property_highlights' AND jsonb_typeof(v_changes->'property_highlights') = 'array' THEN v_changes->'property_highlights' ELSE property_highlights END,
        village = v_next_village,
        district = v_next_district,
        state = v_next_state,
        address = CASE
          WHEN v_changes ? 'village' OR v_changes ? 'district' OR v_changes ? 'state'
          THEN CONCAT_WS(', ', NULLIF(btrim(v_next_village), ''), NULLIF(btrim(v_next_district), ''), NULLIF(btrim(v_next_state), ''))
          ELSE address
        END,
        property_type = CASE WHEN v_changes ? 'property_type' THEN COALESCE(NULLIF(btrim(v_changes->>'property_type'), ''), property_type) ELSE property_type END,
        other_property_type_details = CASE WHEN v_changes ? 'other_property_type_details' THEN v_changes->>'other_property_type_details' ELSE other_property_type_details END,
        property_setting = CASE WHEN v_changes ? 'property_setting' THEN NULLIF(btrim(v_changes->>'property_setting'), '') ELSE property_setting END,
        booking_arrangement = CASE
          WHEN v_changes ? 'booking_arrangement' AND (v_changes->>'booking_arrangement') IN ('entire_property', 'individual_rooms')
          THEN v_changes->>'booking_arrangement'
          ELSE booking_arrangement
        END,
        experience_tags = CASE WHEN v_changes ? 'experience_tags' AND jsonb_typeof(v_changes->'experience_tags') = 'array' THEN v_changes->'experience_tags' ELSE experience_tags END,
        amenities = CASE WHEN v_changes ? 'amenities' AND jsonb_typeof(v_changes->'amenities') = 'array' THEN v_changes->'amenities' ELSE amenities END,
        photos = CASE WHEN v_changes ? 'photos' AND jsonb_typeof(v_changes->'photos') = 'array' THEN v_changes->'photos' ELSE photos END,
        shared_washroom_photos = CASE WHEN v_changes ? 'shared_washroom_photos' AND jsonb_typeof(v_changes->'shared_washroom_photos') = 'array' THEN v_changes->'shared_washroom_photos' ELSE shared_washroom_photos END,
        cover_photo = CASE WHEN v_changes ? 'cover_photo' THEN v_changes->>'cover_photo' ELSE cover_photo END,
        contact_phone = CASE WHEN v_changes ? 'contact_phone' THEN v_changes->>'contact_phone' ELSE contact_phone END,
        contact_whatsapp = CASE WHEN v_changes ? 'contact_whatsapp' THEN v_changes->>'contact_whatsapp' ELSE contact_whatsapp END,
        contact_email = CASE WHEN v_changes ? 'contact_email' THEN v_changes->>'contact_email' ELSE contact_email END,
        notify_email = CASE WHEN v_changes ? 'notify_email' THEN COALESCE((v_changes->>'notify_email')::boolean, notify_email) ELSE notify_email END,
        notify_whatsapp = CASE WHEN v_changes ? 'notify_whatsapp' THEN COALESCE((v_changes->>'notify_whatsapp')::boolean, notify_whatsapp) ELSE notify_whatsapp END,
        house_rules = CASE WHEN v_changes ? 'house_rules' THEN v_changes->>'house_rules' ELSE house_rules END,
        check_in_time = CASE WHEN v_changes ? 'check_in_time' THEN v_changes->>'check_in_time' ELSE check_in_time END,
        check_out_time = CASE WHEN v_changes ? 'check_out_time' THEN v_changes->>'check_out_time' ELSE check_out_time END,
        pending_changes = NULL,
        pending_changes_status = NULL,
        pending_changes_admin_notes = NULL,
        pending_changes_submitted_at = NULL,
        moderation_status = 'approved',
        moderation_notes = COALESCE(NULLIF(btrim(p_admin_notes), ''), 'Proposed changes approved by platform administrator.'),
        reviewed_at = now(),
        reviewed_by = p_admin_user_id,
        updated_at = now()
    WHERE id = p_property_id;

    IF jsonb_typeof(v_changes->'rooms') = 'array' THEN
      UPDATE public.room_units ru
      SET active = false
      WHERE ru.property_id = p_property_id
        AND NOT EXISTS (
          SELECT 1
          FROM jsonb_array_elements(v_changes->'rooms') AS submitted(value)
          WHERE NULLIF(submitted.value->>'id', '')::uuid = ru.id
        );

      FOR v_room IN
        SELECT submitted.value
        FROM jsonb_array_elements(v_changes->'rooms') AS submitted(value)
      LOOP
        v_room_id := NULLIF(v_room->>'id', '')::uuid;
        v_deleted := COALESCE(NULLIF(v_room->>'deleted', '')::boolean, false);
        v_attached := COALESCE(NULLIF(v_room->>'attached_washroom', '')::boolean, false);

        IF v_room_id IS NOT NULL THEN
          UPDATE public.room_units
          SET active = CASE
                WHEN v_deleted THEN false
                ELSE COALESCE(NULLIF(v_room->>'active', '')::boolean, true)
              END,
              room_name = CASE WHEN v_deleted THEN room_name ELSE COALESCE(NULLIF(btrim(v_room->>'room_name'), ''), room_name) END,
              description = CASE WHEN v_deleted THEN description WHEN v_room ? 'description' THEN v_room->>'description' ELSE description END,
              max_guests = CASE WHEN v_deleted THEN max_guests ELSE COALESCE(NULLIF(v_room->>'max_guests', '')::integer, max_guests) END,
              base_price = CASE WHEN v_deleted THEN base_price ELSE COALESCE(NULLIF(v_room->>'base_price', '')::numeric, base_price) END,
              attached_washroom = CASE WHEN v_deleted THEN attached_washroom ELSE COALESCE(NULLIF(v_room->>'attached_washroom', '')::boolean, attached_washroom) END,
              view_type = CASE WHEN v_deleted THEN view_type ELSE COALESCE(NULLIF(v_room->>'view_type', ''), view_type) END,
              bed_type = CASE WHEN v_deleted THEN bed_type WHEN v_room ? 'bed_type' THEN v_room->>'bed_type' ELSE bed_type END,
              features = CASE WHEN v_deleted THEN features WHEN jsonb_typeof(v_room->'features') = 'array' THEN v_room->'features' ELSE features END,
              photos = CASE WHEN v_deleted THEN photos WHEN jsonb_typeof(v_room->'photos') = 'array' THEN v_room->'photos' ELSE photos END,
              washroom_photos = CASE
                WHEN v_deleted THEN washroom_photos
                WHEN NOT v_attached THEN '[]'::jsonb
                WHEN jsonb_typeof(v_room->'washroom_photos') = 'array' THEN v_room->'washroom_photos'
                ELSE washroom_photos
              END,
              sort_order = CASE WHEN v_deleted THEN sort_order ELSE COALESCE(NULLIF(v_room->>'sort_order', '')::integer, sort_order) END
          WHERE id = v_room_id
            AND property_id = p_property_id;

          IF NOT FOUND THEN
            RAISE EXCEPTION 'A submitted room no longer belongs to this property. Please refresh and resubmit.';
          END IF;
        ELSIF NOT v_deleted THEN
          INSERT INTO public.room_units (
            property_id, room_name, description, max_guests, base_price, active,
            attached_washroom, view_type, bed_type, features, photos,
            washroom_photos, sort_order
          )
          VALUES (
            p_property_id,
            COALESCE(NULLIF(btrim(v_room->>'room_name'), ''), 'New Room'),
            v_room->>'description',
            COALESCE(NULLIF(v_room->>'max_guests', '')::integer, 2),
            COALESCE(NULLIF(v_room->>'base_price', '')::numeric, 0),
            COALESCE(NULLIF(v_room->>'active', '')::boolean, true),
            v_attached,
            COALESCE(NULLIF(v_room->>'view_type', ''), 'none'),
            v_room->>'bed_type',
            CASE WHEN jsonb_typeof(v_room->'features') = 'array' THEN v_room->'features' ELSE '[]'::jsonb END,
            CASE WHEN jsonb_typeof(v_room->'photos') = 'array' THEN v_room->'photos' ELSE '[]'::jsonb END,
            CASE WHEN v_attached AND jsonb_typeof(v_room->'washroom_photos') = 'array' THEN v_room->'washroom_photos' ELSE '[]'::jsonb END,
            COALESCE(NULLIF(v_room->>'sort_order', '')::integer, 0)
          );
        END IF;
      END LOOP;
    END IF;

    IF v_changes ? 'location' OR v_has_private_pending THEN
      v_location := COALESCE(v_changes->'location', '{}'::jsonb);
      INSERT INTO public.property_private_locations (
        property_id, exact_address, google_maps_url, location_confirmed,
        pending_exact_address, pending_google_maps_url, updated_at
      )
      VALUES (
        p_property_id,
        COALESCE(
          NULLIF(v_location->>'exact_address', ''),
          NULLIF(v_private_loc.pending_exact_address, ''),
          NULLIF(v_private_loc.exact_address, ''),
          v_property.address,
          'Address pending verification'
        ),
        CASE
          WHEN v_location ? 'google_maps_url' THEN NULLIF(v_location->>'google_maps_url', '')
          ELSE COALESCE(NULLIF(v_private_loc.pending_google_maps_url, ''), v_private_loc.google_maps_url)
        END,
        CASE
          WHEN v_location ? 'location_confirmed' THEN COALESCE((v_location->>'location_confirmed')::boolean, false)
          ELSE COALESCE(v_private_loc.location_confirmed, false)
        END,
        NULL,
        NULL,
        now()
      )
      ON CONFLICT (property_id) DO UPDATE
      SET exact_address = EXCLUDED.exact_address,
          google_maps_url = EXCLUDED.google_maps_url,
          location_confirmed = EXCLUDED.location_confirmed,
          pending_exact_address = NULL,
          pending_google_maps_url = NULL,
          updated_at = now();
    END IF;

    INSERT INTO public.admin_audit_log(actor_user_id, action, target_type, target_id, details)
    VALUES (
      p_admin_user_id,
      'property_changes_approved',
      'property',
      p_property_id,
      jsonb_build_object(
        'applied_changes', v_changes,
        'location_updated', (v_changes ? 'location' OR v_has_private_pending),
        'notes', p_admin_notes
      )
    );

    RETURN jsonb_build_object('success', true, 'action', 'approved', 'property_id', p_property_id);
  ELSE
    UPDATE public.properties
    SET pending_changes_status = 'rejected',
        pending_changes_admin_notes = NULLIF(btrim(p_admin_notes), ''),
        pending_changes_submitted_at = NULL,
        moderation_notes = COALESCE(NULLIF(btrim(p_admin_notes), ''), 'Proposed changes need corrections before approval.'),
        reviewed_at = now(),
        reviewed_by = p_admin_user_id,
        updated_at = now()
    WHERE id = p_property_id;

    INSERT INTO public.admin_audit_log(actor_user_id, action, target_type, target_id, details)
    VALUES (
      p_admin_user_id,
      'property_changes_rejected',
      'property',
      p_property_id,
      jsonb_build_object(
        'rejected_changes', v_changes,
        'location_rejected', v_has_private_pending,
        'notes', p_admin_notes
      )
    );

    RETURN jsonb_build_object('success', true, 'action', 'rejected', 'property_id', p_property_id);
  END IF;
END;
$function$;
