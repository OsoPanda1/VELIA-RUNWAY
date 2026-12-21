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

export type RlsStatus = {
  schemaname: string;
  tablename: string;
  rls_enabled: boolean;
};

export type MediaBucket = {
  id: string;
  public: boolean;
  file_size_limit: number | string | null;
  allowed_mime_types: string[] | null;
};

export type SecurityAuditInput = {
  policies: SupabasePolicy[];
  rlsStatuses: RlsStatus[];
  profileTriggers: SupabaseTrigger[];
  mediaBucket: MediaBucket | null;
};

export type SecurityFinding = {
  id: string;
  severity: "P0" | "P1";
  message: string;
};

function normalize(value: string | null | undefined): string {
  return (value ?? "").toLowerCase().replace(/[\s()'"]/g, "");
}

function roleList(roles: string[] | string): string[] {
  if (Array.isArray(roles)) return roles.map((role) => role.toLowerCase());
  return roles.replace(/[{}]/g, "").split(",").map((role) => role.trim().toLowerCase());
}

function isSelect(policy: SupabasePolicy, schema: string, table: string): boolean {
  return (
    policy.schemaname === schema &&
    policy.tablename === table &&
    policy.cmd.toUpperCase() === "SELECT"
  );
}

function isUnconditionallyOpen(policy: SupabasePolicy): boolean {
  if (policy.permissive.toUpperCase() !== "PERMISSIVE") return false;
  const expression = normalize(policy.qual);
  return expression === "true" || expression.includes("ortrue") || expression.includes("trueor");
}

export function auditSupabaseSecurity(input: SecurityAuditInput): SecurityFinding[] {
  const findings: SecurityFinding[] = [];
  const requiredRlsTables = [
    ["public", "model_contacts"],
    ["public", "profiles"],
    ["public", "models"],
    ["storage", "objects"],
  ] as const;
  for (const [schema, table] of requiredRlsTables) {
    const status = input.rlsStatuses.find(
      (item) => item.schemaname === schema && item.tablename === table,
    );
    if (!status?.rls_enabled) {
      findings.push({
        id: "rls-disabled-" + schema + "." + table,
        severity: "P0",
        message: "Row-level security is not confirmed enabled for " + schema + "." + table + ".",
      });
    }
  }

  const contactPolicies = input.policies.filter((policy) =>
    isSelect(policy, "public", "model_contacts"),
  );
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

  const contactExpression = readableContactPolicies
    .map((policy) => normalize(policy.qual))
    .join("|");
  if (
    !contactExpression.includes("auth.uid") ||
    !contactExpression.includes("user_id") ||
    !contactExpression.includes("account_type") ||
    !contactExpression.includes("agency")
  ) {
    findings.push({
      id: "contacts-owner-agency-boundary",
      severity: "P0",
      message:
        "Contact SELECT policies must constrain access to the owner and explicitly authorized agency accounts.",
    });
  }

  const profileUpdatePolicies = input.policies.filter(
    (policy) =>
      policy.schemaname === "public" &&
      policy.tablename === "profiles" &&
      policy.cmd.toUpperCase() === "UPDATE",
  );
  const hasAccountTypeGuard = input.profileTriggers.some((trigger) => {
    const definition = normalize(trigger.definition);
    const body = normalize(trigger.function_definition);
    return (
      definition.includes("beforeupdateofaccount_type") &&
      body.includes("new.account_type") &&
      body.includes("old.account_type") &&
      (body.includes("auth.role") ||
        body.includes("request.jwt.claim.role") ||
        body.includes("auth.uid")) &&
      body.includes("raiseexception")
    );
  });
  const profilePolicyAllowsSelfUpdate = profileUpdatePolicies.some((policy) =>
    normalize(policy.qual).includes("auth.uid=id"),
  );
  if (profilePolicyAllowsSelfUpdate && !hasAccountTypeGuard) {
    findings.push({
      id: "profile-account-type-escalation",
      severity: "P0",
      message:
        "The own-profile UPDATE policy has no detected database trigger blocking client-side account_type changes.",
    });
  }

  const mediaPolicies = input.policies.filter(
    (policy) =>
      isSelect(policy, "storage", "objects") &&
      roleList(policy.roles).some(
        (role) => role === "anon" || role === "authenticated" || role === "public",
      ) &&
      normalize(policy.qual).includes("bucket_id=model-media"),
  );
  const broadMediaPolicy = mediaPolicies.find((policy) => {
    const expression = normalize(policy.qual);
    const ownerScoped = expression.includes("auth.uid") && expression.includes("foldername");
    const publishedRecordScoped =
      expression.includes("public.models") &&
      expression.includes("published") &&
      expression.includes("name") &&
      (expression.includes("photos") || expression.includes("video_url"));
    return isUnconditionallyOpen(policy) || (!ownerScoped && !publishedRecordScoped);
  });
  if (broadMediaPolicy) {
    findings.push({
      id: "media-bucket-unrestricted-select",
      severity: "P0",
      message:
        'storage.objects policy "' +
        broadMediaPolicy.policyname +
        '" grants model-media access without owner-folder or published-model scoping.',
    });
  }
  if (mediaPolicies.length === 0) {
    findings.push({
      id: "media-bucket-read-policy-missing",
      severity: "P0",
      message:
        "No explicit SELECT policy for model-media was found; verify owner and published-portfolio read behavior.",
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
        message:
          "The model-media bucket is marked public; signed URLs and RLS cannot provide a private-bucket boundary.",
      });
    }

    const supportedMimeTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
      "image/gif",
      "video/mp4",
      "video/webm",
      "video/quicktime",
    ];
    const allowedMimeTypes =
      input.mediaBucket.allowed_mime_types?.map((mime) => mime.toLowerCase()) ?? [];

    if (allowedMimeTypes.length === 0) {
      findings.push({
        id: "media-mime-allowlist-missing",
        severity: "P1",
        message:
          "The model-media bucket has no MIME allowlist; browser-side validation is not sufficient.",
      });
    } else {
      if (
        allowedMimeTypes.some(
          (mime) => mime.includes("*") || !supportedMimeTypes.includes(mime),
        )
      ) {
        findings.push({
          id: "media-mime-allowlist-too-broad",
          severity: "P1",
          message: "The model-media bucket MIME allowlist contains wildcard or unsupported types.",
        });
      }

      const missingTypes = supportedMimeTypes.filter((mime) => !allowedMimeTypes.includes(mime));
      if (missingTypes.length > 0) {
        findings.push({
          id: "media-mime-allowlist-incomplete",
          severity: "P1",
          message:
            "The model-media MIME allowlist is missing supported types: " +
            missingTypes.join(", ") +
            ".",
        });
      }
    }

    if (Number(input.mediaBucket.file_size_limit) !== 50 * 1024 * 1024) {
      findings.push({
        id: "media-file-size-limit",
        severity: "P1",
        message: "The model-media bucket must support the 50 MiB video limit exactly.",
      });
    }
  }

  return findings;
}
