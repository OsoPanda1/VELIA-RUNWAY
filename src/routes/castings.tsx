import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowUpRight, CalendarDays, MapPin, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { canApply, CATEGORIES, isOpen, type Category } from "@/lib/opportunities";
import { LEVELS, type ModelLevel } from "@/lib/models";

type Search = { categoria?: Category };

export const Route = createFileRoute("/castings")({
  validateSearch: (search: Record<string, unknown>): Search => ({
    categoria: search.categoria === "diseno" || search.categoria === "desfile" || search.categoria === "casting"
      ? search.categoria
      : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Oportunidades — VELIA RUNWAY" },
      { name: "description", content: "Castings, proyectos de diseñadores y convocatorias de pasarela para talento independiente en México." },
      { property: "og:title", content: "Oportunidades — VELIA RUNWAY" },
      { property: "og:description", content: "Explora oportunidades profesionales de modelaje y moda." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Castings,
});

function Castings() {
  const { user } = useAuth();
  const search = Route.useSearch();
  const category = search.categoria ?? "casting";
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [targetLevels, setTargetLevels] = useState<ModelLevel[]>(["principiante", "medio", "avanzado", "profesional"]);
  const [applicationFor, setApplicationFor] = useState<string | null>(null);
  const [applicationMessage, setApplicationMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const { data: me, isLoading: profileLoading, error: profileError } = useQuery({
    queryKey: ["casting-account", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data: profile, error } = await supabase.from("profiles").select("account_type").eq("id", user!.id).maybeSingle();
      if (error) throw error;
      if (!profile) return { type: null as string | null, level: null as ModelLevel | null, published: false };
      if (profile.account_type === "model") {
        const { data: model, error: modelError } = await supabase.from("models").select("level,published").eq("user_id", user!.id).maybeSingle();
        if (modelError) throw modelError;
        return { type: profile.account_type, level: model?.level ?? null, published: model?.published ?? false };
      }
      return { type: profile.account_type, level: null as ModelLevel | null, published: false };
    },
  });

  const { data: list = [], isLoading: listLoading, error: listError } = useQuery({
    queryKey: ["castings", category],
    queryFn: async () => {
      const { data, error } = await supabase.from("castings").select("*").eq("category", category).order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: applications = [], error: applicationsError } = useQuery({
    queryKey: ["casting-applications", user?.id, me?.type],
    enabled: !!user && !!me?.type,
    queryFn: async () => {
      if (!user || !me?.type) return [];
      if (me.type === "model") {
        const { data, error } = await supabase.from("casting_applications").select("id,casting_id,user_id,message,created_at").eq("user_id", user.id);
        if (error) throw error;
        return data ?? [];
      }
      if (me.type === "agency") {
        const { data: owned, error: ownedError } = await supabase.from("castings").select("id").eq("owner_id", user.id);
        if (ownedError) throw ownedError;
        const ids = (owned ?? []).map((item) => item.id);
        if (ids.length === 0) return [];
        const { data, error } = await supabase.from("casting_applications").select("id,casting_id,user_id,message,created_at").in("casting_id", ids);
        if (error) throw error;
        return data ?? [];
      }
      return [];
    },
  });

  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!user || me?.type !== "agency") {
      toast.error("Solo una cuenta de agencia o cliente habilitada puede publicar oportunidades.");
      return;
    }
    if (targetLevels.length === 0) {
      toast.error("Selecciona al menos un nivel de experiencia.");
      return;
    }
    const f = new FormData(e.currentTarget);
    const value = (key: string) => String(f.get(key) ?? "").trim();
    const title = value("title");
    if (title.length < 4) {
      toast.error("El título debe tener al menos 4 caracteres.");
      return;
    }
    setSaving(true);
    try {
      const { error } = await supabase.from("castings").insert({
        owner_id: user.id,
        title,
        company: value("company") || null,
        description: value("description") || null,
        requirements: value("requirements") || null,
        city: value("city") || null,
        pay: value("pay") || null,
        deadline: value("deadline") || null,
        category,
        target_levels: targetLevels,
      });
      if (error) throw error;
      toast.success("Oportunidad publicada.");
      setOpen(false);
      form.reset();
      await queryClient.invalidateQueries({ queryKey: ["castings"] });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo publicar la oportunidad.");
    } finally {
      setSaving(false);
    }
  }

  async function apply(id: string) {
    if (!user || me?.type !== "model") {
      toast.error("Inicia sesión con una cuenta de modelo para postularte.");
      return;
    }
    const opportunity = list.find((item) => item.id === id);
    if (!opportunity || !me.published || !me.level || !canApply(me.type, me.level, opportunity)) {
      toast.error("Tu portafolio debe estar publicado y cumplir los requisitos de esta convocatoria.");
      return;
    }
    setSaving(true);
    try {
      const { error } = await supabase.from("casting_applications").insert({
        casting_id: id,
        user_id: user.id,
        message: applicationMessage.trim() || null,
      });
      if (error) throw error;
      toast.success("Postulación enviada.");
      setApplicationFor(null);
      setApplicationMessage("");
      await queryClient.invalidateQueries({ queryKey: ["casting-applications", user.id] });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo enviar la postulación.");
    } finally {
      setSaving(false);
    }
  }

  const field = "h-11 rounded-xl";
  const pageTitle = category === "diseno" ? "Diseñadores & alta costura" : category === "desfile" ? "Desfiles & pasarela" : "Castings & campañas";
  const pageDescription = category === "diseno"
    ? "Proyectos de diseño, fittings, colecciones y producciones de autor."
    : category === "desfile"
      ? "Convocatorias para pasarela, presentaciones y semanas de moda."
      : "Oportunidades de modelaje, edecanía, imagen de marca, fotografía y comerciales.";

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-16 md:pt-20">
      <section className="mx-auto max-w-3xl text-center">
        <p className="editorial-kicker text-platinum">VELIA RUNWAY / OPORTUNIDADES</p>
        <h1 className="mt-4 text-5xl md:text-7xl"><span className="text-platinum-shine">{pageTitle.split(" ")[0]}</span> <em className="text-cherry">{pageTitle.split(" ").slice(1).join(" ")}</em></h1>
        <p className="mx-auto mt-5 max-w-2xl text-muted-foreground">{pageDescription}</p>
        <p className="mx-auto mt-3 max-w-2xl text-xs text-muted-foreground">Las publicaciones proceden de cuentas de usuario. La plataforma no certifica automáticamente la identidad de una marca, el lugar de trabajo ni las condiciones comerciales.</p>
      </section>

      <div className="mt-9 flex flex-wrap justify-center gap-2" aria-label="Categorías de oportunidades">
        {CATEGORIES.map((item) => (
          <Button key={item.id} variant={category === item.id ? "cherry" : "glass"} asChild>
            <Link to="/castings" search={{ categoria: item.id }}>{item.label}</Link>
          </Button>
        ))}
      </div>

      <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <p className="text-sm text-muted-foreground">{listLoading ? "Cargando oportunidades…" : `${list.length} oportunidad(es)`}</p>
        {!user ? (
          <Button variant="cherry" asChild><Link to="/auth" search={{ tipo: undefined }}>Entrar o registrarme <ArrowUpRight className="ml-1 size-4" /></Link></Button>
        ) : me?.type === "agency" ? (
          <Button variant="cherry" onClick={() => setOpen((value) => !value)}>{open ? "Cancelar publicación" : "+ Publicar oportunidad"}</Button>
        ) : me?.type === "model" ? (
          <Button variant="glass" asChild><Link to="/mi-perfil">Gestionar mi portafolio</Link></Button>
        ) : null}
      </div>

      {profileError && <p role="alert" className="mt-5 rounded-xl border border-destructive/40 p-4 text-sm text-destructive">No fue posible verificar el tipo de cuenta. Las acciones de publicación y postulación están deshabilitadas.</p>}
      {user && !profileLoading && !profileError && !me?.type && <p role="alert" className="mt-5 rounded-xl border border-border p-4 text-sm text-muted-foreground">Tu cuenta todavía no tiene un perfil profesional configurado. Contacta soporte antes de publicar o postularte.</p>}

      {open && me?.type === "agency" && (
        <form onSubmit={create} className="glass mt-7 grid gap-4 rounded-3xl p-6 md:grid-cols-2 md:p-8">
          <div className="md:col-span-2">
            <h2 className="text-2xl">Publicar en {CATEGORIES.find((item) => item.id === category)?.label.toLowerCase()}</h2>
            <p className="mt-1 text-sm text-muted-foreground">Incluye condiciones claras. No publiques datos personales de terceros ni ofertas que no estés autorizado a representar.</p>
          </div>
          <Input name="title" minLength={4} maxLength={120} placeholder="Título de la oportunidad *" required className={field} />
          <Input name="company" maxLength={120} placeholder="Marca o agencia" className={field} />
          <Input name="city" maxLength={100} placeholder="Ciudad / ubicación" className={field} />
          <Input name="pay" maxLength={100} placeholder="Pago y moneda (ej. $1,500 MXN por día)" className={field} />
          <label className="text-sm text-muted-foreground">Fecha límite (opcional)<Input name="deadline" type="date" min={new Date().toISOString().slice(0, 10)} className={`mt-2 w-full ${field}`} /></label>
          <div className="md:col-span-2">
            <p className="mb-2 text-sm">Niveles aceptados</p>
            <div className="flex flex-wrap gap-2">
              {LEVELS.map((level) => (
                <label key={level.id} className={`cursor-pointer rounded-full border px-4 py-2 text-sm ${targetLevels.includes(level.id) ? "border-primary bg-primary/15 text-foreground" : "border-border text-muted-foreground"}`}>
                  <input type="checkbox" className="sr-only" checked={targetLevels.includes(level.id)} onChange={(event) => setTargetLevels((current) => event.target.checked ? [...current, level.id] : current.filter((value) => value !== level.id))} />
                  {level.label}
                </label>
              ))}
            </div>
          </div>
          <Textarea name="description" maxLength={5000} placeholder="Descripción del proyecto *" rows={4} required className="rounded-xl md:col-span-2" />
          <Textarea name="requirements" maxLength={3000} placeholder="Requisitos, condiciones, horarios, uso de imagen y entregables" rows={3} className="rounded-xl md:col-span-2" />
          <Button variant="cherry" size="lg" className="md:col-span-2" disabled={saving || profileLoading}>{saving ? "Publicando…" : "Publicar oportunidad"}</Button>
        </form>
      )}

      {listError && <p role="alert" className="mt-8 rounded-xl border border-destructive/40 p-4 text-sm text-destructive">No se pudieron cargar las oportunidades. Actualiza la página o inténtalo más tarde.</p>}
      {applicationsError && <p role="alert" className="mt-4 text-sm text-muted-foreground">No se pudo consultar el estado de las postulaciones de esta sesión.</p>}

      <section className="mt-9 grid gap-5 md:grid-cols-2">
        {list.map((item) => {
          const mine = item.owner_id === user?.id;
          const openNow = isOpen(item);
          const applied = applications.some((application) => application.casting_id === item.id && application.user_id === user?.id);
          const received = applications.filter((application) => application.casting_id === item.id);
          const canPost = !!user && me?.type === "model" && !!me.published && !!me.level && canApply(me.type, me.level, item) && !applied;
          return (
            <article key={item.id} className="glass crystal-tilt rounded-3xl p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">{CATEGORIES.find((entry) => entry.id === item.category)?.label ?? "Oportunidad"}</span>
                <span className={`rounded-full px-3 py-1 text-xs ${openNow ? "bg-primary/15 text-foreground" : "bg-muted text-muted-foreground"}`}>{openNow ? "Recepción abierta" : "Cerrada"}</span>
              </div>
              <h2 className="mt-4 text-3xl">{item.title}</h2>
              {item.company && <p className="mt-2 text-sm text-muted-foreground">{item.company}</p>}
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                {item.city && <span className="inline-flex items-center gap-1"><MapPin className="size-4" />{item.city}</span>}
                {item.deadline && <span className="inline-flex items-center gap-1"><CalendarDays className="size-4" />Hasta {new Date(item.deadline + "T12:00:00").toLocaleDateString("es-MX")}</span>}
              </div>
              {item.pay && <p className="mt-4 inline-flex rounded-full bg-primary/15 px-3 py-1.5 text-sm font-medium">{item.pay}</p>}
              {item.description && <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{item.description}</p>}
              {item.requirements && <p className="mt-4 text-sm"><span className="text-muted-foreground">Requisitos: </span>{item.requirements}</p>}
              <div className="mt-5 flex flex-wrap gap-2">
                {item.target_levels.map((level) => <span key={level} className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">{LEVELS.find((entry) => entry.id === level)?.label ?? level}</span>)}
              </div>
              <div className="mt-6 border-t border-border pt-4">
                {mine ? (
                  <p className="text-sm text-muted-foreground">{received.length} postulación(es) recibida(s).</p>
                ) : canPost ? (
                  applicationFor === item.id ? (
                    <form onSubmit={(event) => { event.preventDefault(); void apply(item.id); }} className="space-y-3">
                      <Textarea value={applicationMessage} onChange={(event) => setApplicationMessage(event.target.value)} maxLength={1200} placeholder="Mensaje breve para la agencia (opcional)" rows={3} className="rounded-xl" />
                      <div className="flex gap-2"><Button type="submit" variant="cherry" disabled={saving}>{saving ? "Enviando…" : "Confirmar postulación"}</Button><Button type="button" variant="glass" onClick={() => { setApplicationFor(null); setApplicationMessage(""); }}>Cancelar</Button></div>
                    </form>
                  ) : (
                    <Button variant="cherry" className="w-full" onClick={() => setApplicationFor(item.id)}>Postularme</Button>
                  )
                ) : user && me?.type === "model" ? (
                  <p className="text-sm text-muted-foreground">{applied ? "Ya enviaste tu postulación." : !openNow ? "Esta convocatoria ya no recibe postulaciones." : !me.published ? "Publica tu portafolio para postularte." : "Tu nivel de experiencia no coincide con los requisitos de esta oportunidad."}</p>
                ) : !user ? (
                  <Button variant="glass" className="w-full" asChild><Link to="/auth" search={{ tipo: "model" }}>Entra para postularte</Link></Button>
                ) : null}
              </div>
              <p className="mt-5 flex items-start gap-2 text-xs text-muted-foreground"><ShieldCheck className="mt-0.5 size-4 shrink-0" />No compartas documentos sensibles ni pagues por adelantado a contactos no verificados. Reporta cualquier oferta sospechosa.</p>
            </article>
          );
        })}
        {!listLoading && !listError && list.length === 0 && (
          <div className="rounded-3xl border border-dashed border-border p-10 text-center md:col-span-2">
            <h2 className="text-2xl">Todavía no hay oportunidades en esta categoría</h2>
            <p className="mt-2 text-sm text-muted-foreground">Vuelve más tarde o crea una cuenta profesional para preparar tu portafolio.</p>
            <Button variant="glass" className="mt-5" asChild><Link to="/auth" search={{ tipo: undefined }}>Crear cuenta</Link></Button>
          </div>
        )}
      </section>
    </main>
  );
}
