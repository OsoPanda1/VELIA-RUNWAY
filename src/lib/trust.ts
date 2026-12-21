import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type VerificationStatus = "pending" | "verified" | "rejected";

/** Only an approved moderator review may produce a public verified badge. */
export function publicVerificationStatus(status: string | null | undefined): "verified" | "unverified" {
  return status === "verified" ? "verified" : "unverified";
}

export function useVerifiedProfiles(userIds: (string | null | undefined)[]) {
  const ids = [...new Set(userIds.filter((id): id is string => !!id))].sort();
  return useQuery({
    queryKey: ["verified-profiles", ids],
    enabled: ids.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("verification_requests")
        .select("user_id")
        .eq("status", "verified")
        .in("user_id", ids);
      if (error) throw error;
      return new Set((data ?? []).map((row) => row.user_id));
    },
  });
}
