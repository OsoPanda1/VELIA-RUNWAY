# Supabase security gate — VELIA RUNWAY

## Purpose

The repository contains a read-only security audit for the live Supabase catalog:

```sh
SUPABASE_DB_URL='postgresql://…' bun run security:db-audit
```

Use a least-privilege database identity that can read the PostgreSQL catalogs and the relevant schema metadata. Do not commit the connection string, put it in a frontend environment variable, or paste it into logs. The script starts a read-only transaction and does not change database state.

The audit fails with exit code 1 when it detects a known security finding, exit code 2 when configuration or database access prevents a conclusive result, and exit code 0 only when all implemented checks pass.

## Checks

- Verifies RLS is enabled on `public.model_contacts`, `public.profiles`, `public.models`, and `storage.objects`.
- Rejects unconditional permissive SELECT policies on `public.model_contacts`.
- Requires contact access policies to encode owner and agency authorization.
- Requires a database trigger guard for client-side `profiles.account_type` changes when users can update their own profile.
- Rejects broad `storage.objects` SELECT policies for `model-media` unless scoped to the owner's folder or published-model records.
- Requires the storage bucket to be private, have an explicit MIME allowlist, and use a positive size cap no larger than the supported 50 MiB.

This audit is a regression gate, not a substitute for real authorization tests with anonymous, model, agency, and administrative accounts. It cannot prove every RLS expression semantically equivalent; review findings and run direct REST/object-access tests in staging.

## Current confirmed blockers

A live catalog inspection on 2026-12-21 found:
- `public.model_contacts` / `registered read`: permissive SELECT with `USING (true)`.
- `public.profiles` / `own profile update`: self-update policy with no detected trigger restricting `account_type`.
- `storage.objects` / `media public read`: SELECT limited only by `bucket_id = 'model-media'`.
- `storage.buckets.model-media`: private flag was false for public, 50 MiB size cap, but no MIME allowlist.

These findings remain unresolved until the managed Lovable schema is changed and this audit is rerun against the updated database. Per `AGENTS.md`, do not hand-edit `drizzle/` or `supabase/migrations/`; use the project's Lovable-managed schema workflow.

## Release invariant

A green build does not mean the platform is secure. Production readiness requires successful build, typecheck, unit tests, lint, this database audit, and authenticated/anonymous authorization tests in staging. Payments, shared bookings, and notifications remain unimplemented until a real provider and server-side workflow are integrated and tested.
