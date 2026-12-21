import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const draftInput = z.object({
  castingId: z.string().uuid(),
  experience: z.string().trim().min(20).max(4000),
  interests: z.string().trim().min(3).max(1000),
  castingDescription: z.string().trim().min(20).max(6000),
});

export const generateCastingDraft = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => draftInput.parse(data))
  .handler(async ({ data, context }) => {
    const { draftCastingApplication } = await import("./casting-drafts.server");
    return draftCastingApplication(context.supabase, context.userId, data);
  });
