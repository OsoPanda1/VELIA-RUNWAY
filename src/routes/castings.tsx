import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/castings")({
  head: () => ({
    meta: [
      { title: "Castings — VELIA RUNWAY" },
      { name: "description", content: "Castings y vacantes para edecanes, hostess, comerciales y sesiones de fotos en México." },
      { property: "og:title", content: "Castings abiertos — VELIA RUNWAY" },
      { property: "og:description", content: "Agencias y marcas publican castings; las modelos se postulan directo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Castings,
});

function Castings() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const { data: me } = useQuery({
    queryKey: ["casting-me", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const [p, a] = await Promise.all([
        supabase.from("profiles").select("account_type").eq("id", user!.id).maybeSingle(),
        supabase.from("casting_applications").select("casting_id, user_id, message, id"),
      ]);
      return { type: p.data?.account_type ?? "agency", apps: a.data ?? [] };
    },
  });
  const { data: list } = useQuery({
    queryKey: ["castings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("castings").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const s = (k: string) => String(f.get(k) ?? "").trim() || null;
    if (!s("title")) { toast.error("Agrega un título."); return; }
    const { error } = await supabase.from("castings").insert({
      owner_id: user!.id, title: s("title")!, company: s("company"), description: s("description"),
      requirements: s("requirements"), city: s("city"), pay: s("pay"), deadline: s("deadline"),
    });
    if (error) { toast.error("No se pudo publicar."); return; }
    toast.success("¡Casting publicado!");
    setOpen(false);
    qc.invalidateQueries({ queryKey: ["castings"] });
  }

  async function apply(id: string) {
    const message = prompt("Mensaje breve para la agencia (opcional)") ?? "";
    const { error } = await supabase.from("casting_applications").insert({ casting_id: id, user_id: user!.id, message: message || null });
    if (error) { toast.error("Ya te postulaste o hubo un error."); return; }
    toast.success("¡Postulación enviada!");
    qc.invalidateQueries({ queryKey: ["casting-me"] });
  }

  const field = "h-11 rounded-xl";
  return (
    <main className="mx-auto max-w-5xl px-4 pt-20">
      <h1 className="text-center text-5xl md:text-7xl"><span className="text-platinum-shine">Castings</span> <em className="text-cherry">abiertos</em></h1>
      <p className="mx-auto mt-6 max-w-lg text-center text-muted-foreground">Agencias y marcas publican oportunidades. Las modelos se postulan en un clic.</p>
      <div className="mt-8 text-center">
        {!user ? (
          <Button variant="cherry" size="lg" asChild><Link to="/auth" search={{ tipo: undefined }}>Entra para publicar o postularte</Link></Button>
        ) : me?.type !== "model" ? (
          <Button variant="cherry" size="lg" onClick={() => setOpen((o) => !o)}>{open ? "Cerrar" : "+ Publicar casting"}</Button>
        ) : null}
      </div>
      {open && (
        <form onSubmit={create} className="glass mt-8 grid gap-4 rounded-[2rem] p-7 sm:grid-cols-2">
          <Input name="title" placeholder="Título (ej. Edecanes para expo)" className={`${field} sm:col-span-2`} />
          <Input name="company" placeholder="Marca o agencia" className={field} />
          <Input name="city" placeholder="Ciudad" className={field} />
          <Input name="pay" placeholder="Pago (ej. $1,500 por día)" className={field} />
          <Input name="deadline" type="date" className={field} />
          <Textarea name="description" placeholder="Descripción" rows={3} className="rounded-xl sm:col-span-2" />
          <Textarea name="requirements" placeholder="Requisitos (edad, estatura, experiencia…)" rows={3} className="rounded-xl sm:col-span-2" />
          <Button variant="cherry" size="lg" className="sm:col-span-2">Publicar</Button>
        </form>
      )}
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {list?.length === 0 && <p className="text-center text-muted-foreground md:col-span-2">Aún no hay castings. ¡Sé la primera agencia en publicar!</p>}
        {list?.map((c) => {
          const mine = c.owner_id === user?.id;
          const apps = me?.apps.filter((a) => a.casting_id === c.id) ?? [];
          const applied = apps.some((a) => a.user_id === user?.id);
          return (
            <article key={c.id} className="glass crystal-tilt rounded-[2rem] p-8">
              <p className="text-xs uppercase tracking-[0.2em] text-accent">{[c.company, c.city].filter(Boolean).join(" · ")}</p>
              <h2 className="mt-2 text-3xl">{c.title}</h2>
              {c.description && <p className="mt-3 text-muted-foreground">{c.description}</p>}
              {c.requirements && <p className="mt-3 text-sm"><span className="text-muted-foreground">Requisitos:</span> {c.requirements}</p>}
              <div className="mt-4 flex flex-wrap gap-3 text-sm">
                {c.pay && <span className="rounded-full bg-cherry px-3 py-1 text-primary-foreground">{c.pay}</span>}
                {c.deadline && <span className="glass rounded-full px-3 py-1">Hasta {new Date(c.deadline + "T12:00").toLocaleDateString("es-MX")}</span>}
              </div>
              {mine ? (
                <p className="mt-6 text-sm text-accent">{apps.length} postulación(es) recibida(s){apps.length > 0 && ":"}</p>
              ) : user && me?.type === "model" ? (
                <Button variant={applied ? "glass" : "cherry"} className="mt-6 w-full" disabled={applied} onClick={() => apply(c.id)}>{applied ? "Ya te postulaste ✓" : "Postularme"}</Button>
              ) : null}
              {mine && apps.map((a) => <p key={a.id} className="mt-2 text-sm text-muted-foreground">✦ {a.message ?? "Sin mensaje"}</p>)}
            </article>
          );
        })}
      </div>
    </main>
  );
}
