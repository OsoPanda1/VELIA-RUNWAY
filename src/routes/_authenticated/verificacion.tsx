import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Flag, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { TrustBadge } from "@/components/site/TrustBadge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/verificacion")({
  head: () => ({ meta: [
    { title: "Moderación y verificación — VELIA RUNWAY" },
    { name: "description", content: "Revisión privada de identidades y reportes de seguridad." },
    { property: "og:title", content: "Moderación — VELIA RUNWAY" },
    { property: "og:description", content: "Panel restringido de revisión." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex,nofollow" },
  ] }),
  component: ModerationPage,
});

function ModerationPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: isAdmin, isLoading: roleLoading } = useQuery({
    queryKey: ["is-admin", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("has_role", { _user_id: user!.id, _role: "admin" });
      if (error) throw error;
      return data === true;
    },
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ["moderation-queue", user?.id],
    enabled: isAdmin === true,
    queryFn: async () => {
      const [requests, details, castingReports, modelReports] = await Promise.all([
        supabase.from("verification_requests").select("id,user_id,status,created_at").order("created_at", { ascending: false }).limit(100),
        supabase.from("verification_details").select("request_id,user_id,details,created_at"),
        supabase.from("casting_reports").select("id,casting_id,reason,status,created_at").order("created_at", { ascending: false }).limit(100),
        supabase.from("model_reports").select("id,model_id,reason,status,created_at").order("created_at", { ascending: false }).limit(100),
      ]);
      if (requests.error || details.error || castingReports.error || modelReports.error) throw requests.error ?? details.error ?? castingReports.error ?? modelReports.error;
      return { requests: requests.data ?? [], details: details.data ?? [], castingReports: castingReports.data ?? [], modelReports: modelReports.data ?? [] };
    },
  });

  const review = useMutation({
    mutationFn: async ({ kind, id, status }: { kind: "verification" | "casting" | "model"; id: string; status: "verified" | "rejected" | "resolved" }) => {
      const result = kind === "verification"
        ? await supabase.from("verification_requests").update({ status, reviewed_at: new Date().toISOString() }).eq("id", id).eq("status", "pending")
        : kind === "casting"
          ? await supabase.from("casting_reports").update({ status: "resolved", reviewed_at: new Date().toISOString() }).eq("id", id).eq("status", "open")
          : await supabase.from("model_reports").update({ status: "resolved", reviewed_at: new Date().toISOString() }).eq("id", id).eq("status", "open");
      if (result.error) throw result.error;
    },
    onSuccess: async () => {
      toast.success("Revisión guardada.");
      await queryClient.invalidateQueries({ queryKey: ["moderation-queue"] });
      await queryClient.invalidateQueries({ queryKey: ["verified-profiles"] });
    },
    onError: (reviewError) => toast.error(reviewError instanceof Error ? reviewError.message : "No se pudo guardar la revisión."),
  });

  if (roleLoading) return <main className="mx-auto max-w-5xl px-4 pt-20"><p>Cargando permisos…</p></main>;
  if (!isAdmin) return <main className="mx-auto max-w-xl px-4 pt-24 text-center"><ShieldCheck className="mx-auto size-10 text-electric" /><h1 className="mt-5 text-4xl">Acceso restringido</h1><p className="mt-4 text-muted-foreground">Esta área está reservada para moderación. Las solicitudes y los reportes privados no se muestran a otras cuentas.</p></main>;

  const pending = data?.requests.filter((request) => request.status === "pending") ?? [];
  const openCastingReports = data?.castingReports.filter((report) => report.status === "open") ?? [];
  const openModelReports = data?.modelReports.filter((report) => report.status === "open") ?? [];

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-16">
      <p className="editorial-kicker text-platinum">ÁREA PRIVADA / MODERACIÓN</p>
      <h1 className="mt-3 text-5xl md:text-6xl"><span className="text-platinum-shine">Confianza y</span> <em className="text-cherry">seguridad</em></h1>
      <p className="mt-4 max-w-2xl text-sm text-muted-foreground">Revisa la evidencia sin hacerla pública. Aprobar una identidad no certifica ofertas, condiciones ni pagos.</p>
      {error && <p role="alert" className="mt-6 text-destructive-foreground">No se pudo cargar la bandeja de moderación.</p>}
      {isLoading && <p className="mt-8">Cargando revisiones…</p>}

      <section className="mt-10" aria-labelledby="requests-title">
        <h2 id="requests-title" className="text-3xl">Solicitudes de verificación ({pending.length})</h2>
        <div className="mt-5 grid gap-4">
          {pending.map((request) => {
            const evidence = data?.details.find((item) => item.request_id === request.id);
            return <article key={request.id} className="glass rounded-3xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3"><div><TrustBadge status="pending" /><p className="mt-2 text-xs text-muted-foreground">Cuenta: {request.user_id}</p></div><div className="flex gap-2"><Button variant="cherry" size="sm" disabled={review.isPending || !evidence} onClick={() => review.mutate({ kind: "verification", id: request.id, status: "verified" })}><Check className="size-4" />Aprobar</Button><Button variant="glass" size="sm" disabled={review.isPending} onClick={() => review.mutate({ kind: "verification", id: request.id, status: "rejected" })}><X className="size-4" />No aprobar</Button></div></div>
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed">{evidence?.details ?? "No hay información privada adjunta; no apruebes esta solicitud."}</p>
            </article>;
          })}
          {!isLoading && pending.length === 0 && <p className="rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">No hay solicitudes pendientes.</p>}
        </div>
      </section>

      <section className="mt-12" aria-labelledby="reports-title">
        <h2 id="reports-title" className="flex items-center gap-2 text-3xl"><Flag className="size-6 text-cherry" />Reportes abiertos ({openCastingReports.length + openModelReports.length})</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {openCastingReports.map((report) => <article key={report.id} className="glass rounded-3xl p-6"><p className="text-xs uppercase text-muted-foreground">Convocatoria · {report.casting_id}</p><p className="mt-3 whitespace-pre-line text-sm">{report.reason}</p><Button variant="glass" size="sm" className="mt-4" disabled={review.isPending} onClick={() => review.mutate({ kind: "casting", id: report.id, status: "resolved" })}>Marcar revisado</Button></article>)}
          {openModelReports.map((report) => <article key={report.id} className="glass rounded-3xl p-6"><p className="text-xs uppercase text-muted-foreground">Perfil de modelo · {report.model_id}</p><p className="mt-3 whitespace-pre-line text-sm">{report.reason}</p><Button variant="glass" size="sm" className="mt-4" disabled={review.isPending} onClick={() => review.mutate({ kind: "model", id: report.id, status: "resolved" })}>Marcar revisado</Button></article>)}
          {!isLoading && openCastingReports.length + openModelReports.length === 0 && <p className="rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground md:col-span-2">No hay reportes abiertos.</p>}
        </div>
      </section>
    </main>
  );
}
