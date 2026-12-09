# VELIA RUNWAY — Production gates

This document distinguishes code implemented in the hardening branch from requirements that still need a verified cloud/database change. A UI condition is not a security boundary.

## Implemented in this branch

- Standardized user-facing product branding to VELIA RUNWAY.
- Consolidated Supabase session state into a root provider; sign-out cancels and clears cached queries.
- Added category-filtered opportunities for castings, designers and runway, with fail-closed account loading and owner-scoped application queries.
- Added client-side eligibility feedback; the existing database trigger/RLS remains authoritative for inserts.
- Removed the account-type switch from the profile page.
- Added file type/size checks, deferred cleanup of removed media until after profile persistence, and draft state when no profile photo exists.
- Added an agency-only contact display in the UI. This is a usability guard only; the database policy must still enforce it.
- Added a browser-local shortlist and CSV export. It is intentionally not described as a server-shared booking system.
- Added a payment-status disclaimer because no payment provider is currently integrated.
- Removed the tracked local `.env` file and added an ignored environment template.
- Added unit tests for opportunity policy helpers, route registration and profile numeric validation. Profile saves now validate age, height and rates through a pure tested helper, and report a partial-save failure accurately when the model row persists but contact data fails. The GitHub Actions quality workflow builds first so TanStack Router can generate `src/routeTree.gen.ts` before route tests. The latest run is queued; successful execution is not yet confirmed.

## P0 — Required database hardening before production

The current migrations contain two security invariants that are not enforced adequately:

1. `public.model_contacts` has a SELECT policy named `registered read` with `USING (true)` for authenticated users. This allows every authenticated account type to query contact rows directly through Supabase, even though the UI now only displays contact details to agencies. Replace this policy with agency/authorized-client access and verify the policy with anon, model, agency and owner-role tests.
2. `public.profiles` allows a user to update their own row without restricting the `account_type` column. Removing the role-switch button does not prevent a direct API request from changing a model into an agency. Add a database-level guard (trigger or an equivalent column/privilege design) so client JWTs cannot change account type after registration.
3. The `model-media` bucket is configured as private, but `storage.objects` has a SELECT policy for `anon, authenticated` with `USING (bucket_id = 'model-media')`. That policy overrides the intended privacy boundary for known object paths. Restrict access to the owner and published-model media, and test direct object requests as anon and as another authenticated user. The bucket currently allows files up to 50 MiB and has no server-side MIME allowlist; the client now caps videos at 50 MiB and rejects unsupported MIME types, but server-side constraints are still required.

These changes must be made through Lovable's schema workflow because this repository has a managed `drizzle/migrations` directory. Do not treat the client-side checks in this branch as a replacement for those policies.

## P1 — External configuration and operations

- Verify Supabase email-confirmation, password-reset and OAuth settings in the actual deployed environment. Google sign-in must not be considered active until its provider and redirect URLs are confirmed.
- Integrate and test a payment provider before charging, activating paid memberships or presenting subscription entitlements as enforced.
- Define an operational moderation/report-review process before using words such as “verified agency” or “verified casting”.
- Restore GitHub Actions hosted-runner availability for this repository (recent jobs terminate before runner allocation; no application logs are produced). Then run the production build, full test suite and lint in CI, and perform authenticated/anonymous smoke tests against staging.
- Confirm the production hosting target. The editorial image/video JSON files currently point to Lovable's `/__l5e/assets-v1/...` asset endpoint; that endpoint must be available in the chosen production host, or those assets must be copied to a supported public/static asset store before deploying elsewhere.

## P2 — Proposal features not represented as complete

- The shortlist is stored only in the current browser. It is not a shared agency workspace and does not create a booking.
- A production 3D runway/WebGL experience is not implemented in this hardening pass.
- Predictive/R-based analytics are not implemented. Do not present simulated charts or generated scores as real analytics.
- A booking workflow needs a server-side booking/request schema, ownership policies, status transitions, consent and notification behavior before it can be described as operational.

## Release decision

**Do not mark this branch production-ready until the P0 database policies are applied and tested, and the CI build/test/lint jobs complete successfully.** The Lovable workspace is on the free plan and its credit-usage endpoint returns HTTP 402 for build usage. The Gateway Cloud Execution quote also reports zero covered minutes and zero balance, so a separate local/remote test runner is not currently available through those services.
