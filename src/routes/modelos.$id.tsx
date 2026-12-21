import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { levelLabel, useMediaUrls } from "@/lib/models";
import { useVerifiedProfiles } from "@/lib/trust";
import { TrustBadge } from "@/components/site/TrustBadge";
import { ReportControl } from "@/components/site/ReportControl";

export const Route = createFileRoute("/modelos/$id")({
  head: () => ({
    meta: [
      { title: "Perfil de modelo — VELIA RUNWAY" },
      { name: "description", content: "Portafolio, trayectoria y tarifas de modelo independiente." },
      { property: "og:title", content: "Perfil de modelo — VELIA RUNWAY" },
      { property: "og:description", content: "Portafolio profesional en VELIA RUNWAY." },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ModelPage,
});

function ModelPage() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const [active, setActive] = useState(0);
  const { data: m, isLoading } = useQuery({
    queryKey: ["model", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("models").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const { data: urls } = useMediaUrls([...(m?.photos ?? []), m?.video_url]);
  const { data: verifiedProfiles } = useVerifiedProfiles([m?.user_id]);
  const { data: accountType, error: accountTypeError } = useQuery({
    queryKey: ["contact-access", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("account_type").eq("id", user!.id).maybeSingle();
      if (error) throw error;
      return data?.account_type ?? null;
    },
  });
  const { data: contact, isLoading: contactLoading, error: contactError } = useQuery({
    queryKey: ["contact", m?.user_id, user?.id],
    enabled: !!user && accountType === "agency" && !!m,
    queryFn: async () => {
      const { data, error } = await supabase.from("model_contacts").select("*").eq("user_id", m!.user_id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  if (isLoading) return <main className="min-h-screen" />;
  if (!m) return <main className="mx-auto max-w-xl px-4 pt-24 text-center"><h1 className="text-4xl">Perfil no encontrado</h1></main>;
  const main = m.photos[active] ? urls?.[m.photos[active]] : undefined;

  return (
    <main className="mx-auto grid max-w-6xl gap-12 px-4 pt-16 md:grid-cols-2">
      <div>
        <div className="glass overflow-hidden rounded-[2rem] shadow-glow">
          {main ? <img src={main} alt={m.stage_name} className="aspect-[3/4] w-full object-cover" /> : <div className="aspect-[3/4] bg-muted" />}
        </div>
        <div className="mt-4 grid grid-cols-4 gap-3">
          {m.photos.map((p, i) => (
            <button key={p} onClick={() => setActive(i)} className={`overflow-hidden rounded-2xl border-2 ${i === active ? "border-accent" : "border-transparent"}`}>
              {urls?.[p] && <img src={urls[p]} alt="" className="aspect-square w-full object-cover" />}
            </button>
          ))}
        </div>
        {m.video_url && urls?.[m.video_url] && (
          <video src={urls[m.video_url] ?? undefined} controls className="glass mt-6 w-full rounded-3xl" />
        )}
      </div>
      <div className="fade-up">
        <div className="flex flex-wrap items-center gap-2"><span className="bg-cherry rounded-full px-4 py-1.5 text-xs text-primary-foreground">{levelLabel(m.level)}</span><TrustBadge status={verifiedProfiles?.has(m.user_id) ? "verified" : "unverified"} /></div>
        <h1 className="mt-6 text-6xl text-platinum-shine">{m.stage_name}</h1>
        <p className="mt-3 text-muted-foreground">{[m.city, m.age && `${m.age} años`, m.height_cm && `${m.height_cm} cm`].filter(Boolean).join(" · ")}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          {m.specialties.map((s) => <span key={s} className="glass rounded-full px-4 py-1.5 text-sm">{s}</span>)}
        </div>
        {m.bio && <p className="mt-8 text-lg leading-relaxed">{m.bio}</p>}
        <dl className="mt-8 space-y-6">
          {[["Estilo", m.style], ["Qué busco", m.seeking], ["Trayectoria", m.experience]].filter(([, v]) => v).map(([k, v]) => (
            <div key={k}><dt className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{k}</dt><dd className="mt-1 whitespace-pre-line">{v}</dd></div>
          ))}
        </dl>
        <div className="glass mt-10 rounded-3xl p-7">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Tarifa</p>
          <p className="mt-2 font-display text-4xl">{m.rate_from ? `Desde $${m.rate_from.toLocaleString("es-MX")} MXN` : "A convenir"}</p>
          {m.rate_notes && <p className="mt-2 text-sm text-muted-foreground">{m.rate_notes}</p>}
        </div>
        <div className="glass mt-4 rounded-3xl p-7">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Contacto</p>
          {user && accountType === "agency" && !accountTypeError ? (
            contactLoading ? <p className="mt-3 text-muted-foreground">Consultando datos de contacto…</p> : contactError ? (
              <p role="alert" className="mt-3 text-sm text-muted-foreground">No fue posible cargar los datos de contacto. Inténtalo más tarde.</p>
            ) : contact ? (
              <ul className="mt-3 space-y-1">
                {contact.email && <li>Correo: {contact.email}</li>}
                {contact.phone && <li>Teléfono: {contact.phone}</li>}
                {contact.whatsapp && <li>WhatsApp: {contact.whatsapp}</li>}
                {contact.instagram && <li>Instagram: {contact.instagram}</li>}
              </ul>
            ) : <p className="mt-3 text-muted-foreground">Esta modelo aún no agrega datos de contacto.</p>
          ) : user ? (
            <p className="mt-3 text-sm text-muted-foreground">Los datos de contacto están reservados para cuentas de agencia o cliente. Si tu cuenta es de modelo, puedes gestionar tu propio portafolio.</p>
          ) : (
            <div className="mt-3">
              <p className="text-muted-foreground blur-sm select-none">Datos de contacto reservados</p>
              <Button variant="cherry" className="mt-4" asChild><Link to="/auth" search={{ tipo: "agency" }}>Registrarte como agencia o cliente</Link></Button>
            </div>
          )}
        </div>
        <div className="mt-6 border-t border-border pt-5">
          <ReportControl type="model" targetId={m.id} />
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Un distintivo verificado acredita una revisión de identidad, no garantiza contrataciones ni pagos. Reporta cualquier conducta sospechosa.</p>
        </div>
      </div>
    </main>
  );
}
