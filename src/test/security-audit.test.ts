import { describe, expect, it } from "vitest";
import { auditSupabaseSecurity, type SecurityAuditInput } from "@/lib/security-audit";

const openState: SecurityAuditInput = {
  policies: [
    {
      schemaname: "public",
      tablename: "model_contacts",
      policyname: "registered read",
      permissive: "PERMISSIVE",
      roles: "{authenticated}",
      cmd: "SELECT",
      qual: "true",
      with_check: null,
    },
    {
      schemaname: "public",
      tablename: "profiles",
      policyname: "own profile update",
      permissive: "PERMISSIVE",
      roles: "{authenticated}",
      cmd: "UPDATE",
      qual: "(auth.uid() = id)",
      with_check: null,
    },
    {
      schemaname: "storage",
      tablename: "objects",
      policyname: "media public read",
      permissive: "PERMISSIVE",
      roles: "{anon,authenticated}",
      cmd: "SELECT",
      qual: "(bucket_id = 'model-media'::text)",
      with_check: null,
    },
  ],
  profileTriggers: [],
  mediaBucket: {
    id: "model-media",
    public: false,
    file_size_limit: 52428800,
    allowed_mime_types: null,
  },
};

const hardenedState: SecurityAuditInput = {
  policies: [
    {
      schemaname: "public",
      tablename: "model_contacts",
      policyname: "owner or agency read contacts",
      permissive: "PERMISSIVE",
      roles: "{authenticated}",
      cmd: "SELECT",
      qual: "(auth.uid() = user_id OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.account_type = 'agency'))",
      with_check: null,
    },
    {
      schemaname: "public",
      tablename: "profiles",
      policyname: "own profile update",
      permissive: "PERMISSIVE",
      roles: "{authenticated}",
      cmd: "UPDATE",
      qual: "(auth.uid() = id)",
      with_check: "(auth.uid() = id)",
    },
    {
      schemaname: "storage",
      tablename: "objects",
      policyname: "media owner read",
      permissive: "PERMISSIVE",
      roles: "{authenticated}",
      cmd: "SELECT",
      qual: "(bucket_id = 'model-media' AND (storage.foldername(name))[1] = auth.uid()::text)",
      with_check: null,
    },
    {
      schemaname: "storage",
      tablename: "objects",
      policyname: "published model media read",
      permissive: "PERMISSIVE",
      roles: "{anon,authenticated}",
      cmd: "SELECT",
      qual: "(bucket_id = 'model-media' AND EXISTS (SELECT 1 FROM public.models m WHERE m.published = true AND name = ANY(m.photos)))",
      with_check: null,
    },
  ],
  profileTriggers: [
    {
      trigger_name: "prevent_client_account_type_change",
      definition: "BEFORE UPDATE OF account_type ON public.profiles EXECUTE FUNCTION public.prevent_client_account_type_change()",
      function_definition: "IF NEW.account_type IS DISTINCT FROM OLD.account_type AND auth.role() = 'authenticated' THEN RAISE EXCEPTION 'account_type cannot be changed by the client'; END IF;",
    },
  ],
  mediaBucket: {
    id: "model-media",
    public: false,
    file_size_limit: 52428800,
    allowed_mime_types: ["image/jpeg", "image/png", "image/webp", "video/mp4", "video/webm"],
  },
};

describe("Supabase production security audit", () => {
  it("detects the known contact, profile-role, and media exposure policies", () => {
    const findings = auditSupabaseSecurity(openState);
    expect(findings.map((finding) => finding.id)).toEqual(
      expect.arrayContaining([
        "contacts-unrestricted-select",
        "profile-account-type-escalation",
        "media-bucket-unrestricted-select",
        "media-mime-allowlist-missing",
      ]),
    );
    expect(findings.every((finding) => finding.severity === "P0" || finding.severity === "P1")).toBe(true);
  });

  it("passes a representative hardened policy state", () => {
    expect(auditSupabaseSecurity(hardenedState)).toEqual([]);
  });

  it("flags public buckets even when row policies appear scoped", () => {
    const findings = auditSupabaseSecurity({
      ...hardenedState,
      mediaBucket: { ...hardenedState.mediaBucket!, public: true },
    });
    expect(findings.map((finding) => finding.id)).toContain("media-bucket-public");
  });

  it("fails closed when policy metadata is missing", () => {
    const findings = auditSupabaseSecurity({
      policies: [],
      profileTriggers: [],
      mediaBucket: null,
    });
    expect(findings.map((finding) => finding.id)).toEqual(
      expect.arrayContaining([
        "contacts-owner-agency-boundary",
        "profile-account-type-escalation",
        "media-bucket-read-policy-missing",
        "media-bucket-missing",
      ]),
    );
  });
});
