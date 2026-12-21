import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BadgeCheck, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { TrustBadge } from "@/components/site/TrustBadge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import type { VerificationStatus } from "@/lib/trust";

export function VerificationPanel({ accountType }: { accountType: "model" | "agency" }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [details, setDetails] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  const { data: latest, isLoading, error } = useQuery({
    queryKey: ["my-verification", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error: queryError } = await supabase
        .from("verification_requests")
        .select("id,status,created_at,reviewed_at")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(1);
      if (queryError) throw queryError;
      return data?.[0] ?? null;
    },
  });

  const submit = useMutation({
    mutationFn: async () => {
      const { error: submitError } = await supabase.rpc("submit_verification_request", { p_details: details.trim() });
      if (submitError) throw submitError;
    },
    onSuccess: async () => {
      setDetails("");
      setConfirmed(false);
      toast.success("Solicitud enviada. Tu identidad aparecerá como verificada solo después de una revisión aprobada.");
      await queryClient.invalidateQueries({ queryKey: ["my-verification", user?.id] });
    },
    onError: (submitError) => toast.error(submitError instanceof Error ? submitError.message : "No se pudo enviar la solicitud."),
  });

  const status = latest?.status as VerificationStatus | undefined;
  const canRequest = !latest || status === "rejected";

  return (
    <section className="glass mt-8 rounded-3xl p-6 md:p-7" aria-labelledby="verification-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="editorial-kicker flex items-center gap-2 text-platinum"><ShieldCheck className="size-4" />CONFIANZA VELIA RUNWAY</p>
          <h2 id="verification-title" className="mt-2 text-2xl">Verificación de {accountType === "model" ? "modelo" : "agencia o empresa"}</h2>
        </div>
        {!isLoading && <TrustBadge status={status} />}
      </div>
      {error && <p role="alert" className="mt-4 text-sm text-muted-foreground">No pudimos consultar tu estado de verificación.</p>}
      {latest && !canRequest && (
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          {status === "pending" && "Recibimos tu solicitud. Mientras esté en revisión, las demás personas verán que tu identidad aún no está verificada."}
          {status === "verified" && "La revisión fue aprobada. El distintivo confirma esta revisión de identidad; no garantiza ofertas, pagos ni conducta futura."}
        </p>
      )}
      {status === "rejected" && <p role="alert" className="mt-4 text-sm text-muted-foreground">La solicitud anterior no fue aprobada. Revisa y completa la información antes de enviar una nueva.</p>}
      {canRequest && (
        <form className="mt-5 space-y-4" onSubmit={(event) => { event.preventDefault(); submit.mutate(); }}>
          <div>
            <Label htmlFor={`verification-details-${accountType}`}>Información para la revisión</Label>
            <Textarea
              id={`verification-details-${accountType}`}
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              minLength={20}
              maxLength={4000}
              required
              rows={4}
              className="mt-2 rounded-xl"
              placeholder={accountType === "model" ? "Nombre legal, ciudad y enlaces profesionales que ayuden a comprobar tu identidad." : "Nombre o razón social, ciudad, sitio web oficial y datos públicos que acrediten la empresa."}
            />
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">Esta información es privada y solo la verá moderación. No incluyas números de documentos, contraseñas, datos bancarios ni fotografías de identificaciones.</p>
          </div>
          <label className="flex cursor-pointer items-start gap-3 text-sm text-muted-foreground">
            <Checkbox checked={confirmed} onCheckedChange={(checked) => setConfirmed(checked === true)} aria-label="Confirmo que la información es verdadera" />
            Confirmo que la información es verdadera y que estoy autorizado para representar esta {accountType === "model" ? "identidad" : "empresa"}.
          </label>
          <Button type="submit" variant="cherry" disabled={submit.isPending || !confirmed || details.trim().length < 20}>
            <BadgeCheck className="size-4" />{submit.isPending ? "Enviando…" : status === "rejected" ? "Enviar nueva solicitud" : "Solicitar verificación"}
          </Button>
        </form>
      )}
    </section>
  );
}
