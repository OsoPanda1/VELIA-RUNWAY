export type SupabasePolicy = {
  schemaname: string;
  tablename: string;
  policyname: string;
  permissive: string;
  roles: string[] | string;
  cmd: string;
  qual: string | null;
  with_check: string | null;
};

export type SupabaseTrigger = {
  trigger_name: string;
  definition: string;
  function_definition: string;
};

export type MediaBucket = {
  id: string;
  public: boolean;
  file_size_limit: number | null;
  allowed_mime_types: string[] | null;
};

export type SecurityAuditInput = {
  policies: SupabasePolicy[];
  profileTriggers: SupabaseTrigger[];
  mediaBucket: MediaBucket | null;
};

export type SecurityFinding = {
  id: string;
  severity: "P0" | "P1";
  message: string;
};

function normalize(value: string | null | undefined): string {
  return (value ?? "").toLowerCase().replace(/[\s()"'\`]/g, "");
}

function roleList(roles: string[] | string): string[] {
  if (Array.isArray(roles)) return roles.map((role) => role.toLowerCase());
  return roles.replace(/[{}]/g, "").split(",").map((role) => role.trim().toLowerCase());
}

function isSelect(policy: SupabasePolicy, schema: string, table: string): boolean {
  return policy.schemaname === schema && policy.tablename === table && policy.cmd.toUpperCase() === "SELECT";
}

function isUnconditionallyOpen(policy: SupabasePolicy): boolean {
  if (policy.permissive.toUpperCase() !== "PERMISSIVE") return false;
  const expression = normalize(policy.qual);
  return expression === "true" || expression.includes("ortrue") || expression.includes("trueor");
}

export function auditSupabaseSecurity(input: SecurityAuditInput): SecurityFinding[] {
  const findings: SecurityFinding[] = [];
  const contactPolicies = input.policies.filter((policy) => isSelect(policy, "public", "model_contacts"));
  const readableContactPolicies = contactPolicies.filter((policy) =>
    roleList(policy.roles).some((role) => role === "authenticated" || role === "public"),
  );

  if (readableContactPolicies.some(isUnconditionallyOpen)) {
    findings.push({
      id: "contacts-unrestricted-select",
      severity: "P0",
      message: "public.model_contacts has a permissive SELECT policy that grants unconditional access.",
    });
  }

  const contactExpression = readableContactPolicies.map((policy) => normalize(policy.qual)).join("|");
  if (
    !contactExpression.includes("auth.uid()") ||
    !contactExpression.includes("account_type") ||
    !contactExpression.includes("agency")
  ) {
    findings.push({
      id: "contacts-owner-agency-boundary",
      severity: "P0",
      message: "Contact SELECT policies must constrain access to the owner and explicitly authorized agency accounts.",
    });
  }

  const profileUpdatePolicies = input.policies.filter(
    (policy) =>
      policy.schemaname === "public" &&
      policy.tablename === "profiles" &&
      policy.cmd.toUpperCase() === "UPDATE",
  );
  const hasAccountTypeGuard = input.profileTriggers.some((trigger) => {
    const body = normalize(trigger.function_definition);
    return (
      body.includes("account_type") &&
      (body.includes("auth.role()") || body.includes("request.jwt.claim.role") || body.includes("auth.uid()")) &&
      (body.includes("raiseexception") || body.includes("raise"))
    );
  });
  const profilePolicyAllowsSelfUpdate = profileUpdatePolicies.some((policy) =>
    normalize(policy.qual).includes("auth.uid()=id"),
  );
  if (profilePolicyAllowsSelfUpdate && !hasAccountTypeGuard) {
    findings.push({
      id: "profile-account-type-escalation",
      severity: "P0",
      message: "The own-profile UPDATE policy has no detected database trigger blocking client-side account_type changes.",
    });
  }

  const mediaPolicies = input.policies.filter(
    (policy) =>
      isSelect(policy, "storage", "objects") &&
      roleList(policy.roles).some((role) => role === "anon" || role === "authenticated" || role === "public") &&
      normalize(policy.qual).includes("bucket_id='model-media'"),
  );
  const broadMediaPolicy = mediaPolicies.find((policy) => {
    const expression = normalize(policy.qual);
    const ownerScoped = expression.includes("auth.uid()") && expression.includes("foldername");
    const publishedRecordScoped = expression.includes("public.models") && expression.includes("published");
    return isUnconditionallyOpen(policy) || (!ownerScoped && !publishedRecordScoped);
  });
  if (broadMediaPolicy) {
    findings.push({
      id: "media-bucket-unrestricted-select",
      severity: "P0",
      message: `storage.objects policy "${broadMediaPolicy.policyname}" grants model-media access without owner-folder or published-model scoping.`,
    });
  }
  if (mediaPolicies.length === 0) {
    findings.push({
      id: "media-bucket-read-policy-missing",
      severity: "P0",
      message: "No explicit SELECT policy for model-media was found; verify owner and published-portfolio read behavior.",
    });
  }

  if (!input.mediaBucket) {
    findings.push({
      id: "media-bucket-missing",
      severity: "P0",
      message: "The model-media storage bucket was not found.",
    });
  } else {
    if (input.mediaBucket.public) {
      findings.push({
        id: "media-bucket-public",
        severity: "P0",
        message: "The model-media bucket is marked public; signed URLs and RLS cannot provide a private-bucket boundary.",
      });
    }
    if (!input.mediaBucket.allowed_mime_types?.length) {
      findings.push({
        id: "media-mime-allowlist-missing",
        severity: "P1",
        message: "The model-media bucket has no MIME allowlist; browser-side validation is not sufficient.",
      });
    }
    if (
      input.mediaBucket.file_size_limit == null ||
      input.mediaBucket.file_size_limit <= 0 ||
      input.mediaBucket.file_size_limit > 50 * 1024 * 1024
    ) {
      findings.push({
        id: "media-file-size-limit",
        severity: "P1",
        message: "The model-media bucket must have an explicit positive size limit no greater than the supported 50 MiB.",
      });
    }
  }

  return findings;
}
