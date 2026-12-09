# VELIA RUNWAY — Database security remediation specification

Status: **remediation specification only; not applied to the live database**.

This file is intentionally documentation, not a migration. `AGENTS.md` declares the database schema and policies managed by Lovable and prohibits hand-editing `drizzle/` or `supabase/migrations/`. The source below is the reviewable target for the database owner/Lovable schema workflow; do not paste it into production without checking the live policy names, existing grants, and rollback plan.

## P0. Contact privacy

Current known defect: `public.model_contacts` has a SELECT policy equivalent to `USING (true)` for authenticated users. The client UI cannot secure these rows.

Target invariant:
- A model may read and maintain only its own contact row.
- An authenticated account with `profiles.account_type = 'agency'` may read contact details for recruitment.
- Anonymous users cannot read contact rows.
- No model can grant itself agency status through profile update APIs.

Reviewable policy intent (adapt to exact policy names in the managed database):

```sql
ALTER TABLE public.model_contacts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "registered read" ON public.model_contacts;
CREATE POLICY "owner or agency read contacts"
  ON public.model_contacts FOR SELECT TO authenticated
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.account_type = 'agency'
    )
  );
```

Keep INSERT/UPDATE policies owner-scoped and verify that no additional permissive SELECT policy remains. PostgreSQL permissive policies are combined with OR, so adding a restrictive-looking policy does not neutralize an existing `USING (true)` policy.

## P0. Prevent client-side role escalation

Removing the role selector from React is not authorization. The current own-profile UPDATE policy does not constrain `account_type`.

Preferred target: client users may update profile presentation fields, but not `account_type`; role assignment occurs only in a trusted registration/onboarding flow or an administrative service-role operation. Review column-level grants and all profile update consumers before applying changes.

A database trigger is an alternative only if column grants cannot enforce the invariant. One reviewable pattern is:

```sql
CREATE OR REPLACE FUNCTION public.prevent_client_account_type_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $
BEGIN
  IF NEW.account_type IS DISTINCT FROM OLD.account_type
     AND auth.role() = 'authenticated' THEN
    RAISE EXCEPTION 'account_type cannot be changed by the client'
      USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$;

DROP TRIGGER IF EXISTS prevent_client_account_type_change ON public.profiles;
CREATE TRIGGER prevent_client_account_type_change
  BEFORE UPDATE OF account_type ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_client_account_type_change();
```

Review this against the project's actual Supabase roles and registration flow before applying it. It intentionally blocks authenticated client changes while leaving the trusted service-role path available; administrative role changes should be explicit and audited. Test direct REST PATCH requests, not just the UI.

## P0. Storage object authorization

Known defect: the `model-media` bucket is marked private but the SELECT policy allows anonymous and authenticated users to read every object in the bucket. Bucket privacy is not effective while a permissive object policy remains.

Target invariant:
- An owner can read their own media.
- Other visitors can read only media referenced by a published model record.
- Unreferenced uploads and media from unpublished/draft models are not readable by other accounts.
- INSERT/UPDATE/DELETE remain owner-folder scoped.
- MIME allowlisting and upload-size rules are enforced server-side, not only by browser validation.

The application stores object paths in `public.models.photos` and `video_url`. The replacement policy must compare the requested object path to those published records, as well as match the first storage folder to the model's `user_id`. Confirm whether every stored value is a path or whether legacy absolute URLs exist before writing the final expression. Avoid relying only on a user-controlled folder name.

Reviewable target policy pattern (adapt after confirming the path format and existing policies):

```sql
DROP POLICY IF EXISTS "media public read" ON storage.objects;
CREATE POLICY "published model media or owner read"
  ON storage.objects FOR SELECT TO anon, authenticated
  USING (
    bucket_id = 'model-media'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR EXISTS (
        SELECT 1
        FROM public.models m
        WHERE m.user_id::text = (storage.foldername(name))[1]
          AND m.published = true
          AND (name = ANY(m.photos) OR name = m.video_url)
      )
    )
  );
```

This is not safe to apply blindly if legacy `photos` or `video_url` values are absolute URLs instead of storage object names. Also check for other permissive SELECT policies: PostgreSQL ORs permissive policies together.

The bucket currently has a 50 MiB file limit and no bucket-level MIME allowlist. A bucket-wide 10 MiB limit would break video uploads; if image and video limits must differ, implement server-side validation with an authenticated upload function or separate buckets rather than claiming the client-side checks are sufficient.

## Required verification matrix

Run against staging with real test accounts and known object paths. Record expected and actual HTTP/database results.

| Actor | Contact row for another model | Own contact row | Published media | Draft/unreferenced media | Change account_type |
|---|---|---|---|---|---|
| Anonymous | Deny | Deny | Allow only if public portfolio media is intended | Deny | Deny |
| Model A | Deny | Allow | Allow own; published media according to product policy | Deny for other owners | Deny |
| Model B | Deny | Allow | Allow own; published media according to product policy | Deny for other owners | Deny |
| Agency | Allow per recruitment policy | Allow | Allow published portfolio media | Deny | Deny |
| Trusted admin/service role | Audited, need-to-know | Audited | Audited | Audited | Explicitly authorized only |

Also verify:
1. No duplicate permissive policy remains on `model_contacts` or `storage.objects`.
2. A direct Supabase REST request cannot bypass the rules.
3. A known storage object path does not bypass authorization.
4. Unpublishing a model immediately revokes other users' access to its media.
5. Uploading an unsupported MIME type is rejected server-side.
6. All policy changes are recorded in the managed schema workflow and tested after deployment.

## Release rule

Do not label the product production-ready until this specification has been implemented in the managed database, staging tests pass, and the GitHub Actions test/lint/build workflow completes successfully. This document itself does not change live Supabase permissions.
