import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { LEVELS, SPECIALTIES, useMediaUrls, type ModelLevel } from "@/lib/models";

export const Route = createFileRoute("/_authenticated/mi-perfil")({
  head: () => ({ meta: [{ title: "Mi perfil — VELIA RUNWAY" }, { name: "description", content: "Administra tu perfil en VELIA RUNWAY." }, { property: "og:title", content: "Mi perfil — VELIA RUNWAY" }, { property: "og:description", content: "Administra tu portafolio." }] }),
  component: MyProfile,
});

function MyProfile() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const { data: u, error: authError } = await supabase.auth.getUser();
      if (authError || !u.user) throw new Error("Tu sesión expiró. Vuelve a iniciar sesión.");
      const uid = u.user.id;
      const [p, m, c] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", uid).maybeSingle(),
        supabase.from("models").select("*").eq("user_id", uid).maybeSingle(),
        supabase.from("model_contacts").select("*").eq("user_id", uid).maybeSingle(),
      ]);
      if (p.error || m.error || c.error) throw p.error ?? m.error ?? c.error;
      return { uid, email: u.user.email ?? "", profile: p.data, model: m.data, contact: c.data };
    },
  });
  if (isLoading) return <main className="min-h-screen" />;
  if (error) return <main className="mx-auto max-w-xl px-4 pt-24 text-center"><h1 className="text-4xl text-platinum-shine">No pudimos cargar tu perfil</h1><p className="mt-4 text-muted-foreground">Comprueba tu conexión e inicia sesión de nuevo.</p><Button variant="cherry" className="mt-6" asChild><Link to="/auth">Volver a entrar</Link></Button></main>;
  if (!data) return <main className="min-h-screen" />;
  if (!data.profile) {
    return (
      <main className="mx-auto max-w-xl px-4 pt-20 text-center">
        <h1 className="text-4xl text-platinum-shine">No pudimos cargar tu perfil</h1>
        <p className="mt-4 text-muted-foreground">La cuenta está autenticada, pero no encontramos un registro de perfil. Cierra sesión y vuelve a entrar; si el problema continúa, contacta soporte.</p>
      </main>
    );
  }
  if (data.profile.account_type !== "model") {
    return (
      <main className="mx-auto max-w-xl px-4 pt-20 text-center">
        <h1 className="text-5xl text-platinum-shine">Hola{data.profile.full_name ? `, ${data.profile.full_name}` : ""}</h1>
        <p className="mt-4 text-muted-foreground">Tu cuenta profesional puede explorar modelos y administrar las oportunidades que haya publicado. El tipo de cuenta no se puede cambiar desde esta pantalla.</p>
        <Button variant="cherry" size="xl" className="mt-8" asChild><Link to="/modelos" search={{ nivel: undefined }}>Explorar modelos</Link></Button>
        <Button variant="glass" size="xl" className="mt-4 w-full" asChild><Link to="/castings" search={{ categoria: "casting" }}>Administrar oportunidades</Link></Button>
      </main>
    );
  }
  return <ModelEditor d={data} />;
}

type Me = {
  uid: string; email: string;
  profile: { account_type: string; full_name: string | null } | null;
  model: import("@/lib/models").ModelRow | null;
  contact: { email: string | null; phone: string | null; whatsapp: string | null; instagram: string | null } | null;
};

function ModelEditor({ d }: { d: Me }) {
  const qc = useQueryClient();
  const m = d.model;
  const [photos, setPhotos] = useState<string[]>(m?.photos ?? []);
  const [video, setVideo] = useState<string | null>(m?.video_url ?? null);
  const [specs, setSpecs] = useState<string[]>(m?.specialties ?? []);
  const [level, setLevel] = useState<ModelLevel>(m?.level ?? "principiante");
  const [busy, setBusy] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<string[]>([]);
  const { data: urls } = useMediaUrls([...photos, video]);

  async function upload(file: File) {
    const isImage = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"].includes(file.type);
    const isVideo = ["video/mp4", "video/webm", "video/quicktime"].includes(file.type);
    if (!isImage && !isVideo) {
      toast.error("Solo se permiten imágenes y videos.");
      return null;
    }
    const maxBytes = isImage ? 10 * 1024 * 1024 : 50 * 1024 * 1024;
    if (file.size > maxBytes) {
      toast.error(isImage ? "Cada imagen debe pesar 10 MB o menos." : "El video debe pesar 50 MB o menos.");
      return null;
    }
    const safeName = file.name.replace(/[^\w.-]/g, "").slice(-120) || "media";
    const path = `${d.uid}/${crypto.randomUUID()}-${safeName}`;
    const { error } = await supabase.storage.from("model-media").upload(path, file, { upsert: false, contentType: file.type });
    if (error) { toast.error("No se pudo subir el archivo."); return null; }
    return path;
  }

  function removePhoto(path: string) {
    setPhotos((current) => current.filter((item) => item !== path));
    setPendingDelete((current) => current.includes(path) ? current : [...current, path]);
  }

  function removeVideo() {
    if (!video) return;
    setPendingDelete((current) => current.includes(video) ? current : [...current, video]);
    setVideo(null);
  }

  async function addPhotos(files: FileList | File[] | null) {
    if (!files) return;
    const room = 4 - photos.length;
    if (room <= 0) { toast.error("Máximo 4 fotos."); return; }
    setBusy(true);
    const added: string[] = [];
    for (const f of Array.from(files).slice(0, room)) { const p = await upload(f); if (p) added.push(p); }
    setPhotos((x) => [...x, ...added]);
    setBusy(false);
  }

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const s = (k: string) => (String(f.get(k) ?? "").trim() || null);
    const n = (k: string) => (s(k) ? Number(s(k)) : null);
    const name = s("stage_name");
    if (!name) { toast.error("Agrega tu nombre artístico."); return; }
    const age = n("age");
    const heightCm = n("height_cm");
    const rateFrom = n("rate_from");
    if (age !== null && (!Number.isInteger(age) || age < 16 || age > 100)) {
      toast.error("La edad debe ser un número entero entre 16 y 100.");
      return;
    }
    if (heightCm !== null && (!Number.isFinite(heightCm) || heightCm < 100 || heightCm > 230)) {
      toast.error("La estatura debe estar entre 100 y 230 cm.");
      return;
    }
    if (rateFrom !== null && (!Number.isFinite(rateFrom) || rateFrom < 0)) {
      toast.error("La tarifa debe ser un importe válido igual o mayor que cero.");
      return;
    }
    if (specs.length > SPECIALTIES.length) {
      toast.error("La selección de especialidades no es válida.");
      return;
    }
    setBusy(true);
    const row = {
      user_id: d.uid, stage_name: name, city: s("city"), age, height_cm: heightCm,
      level, specialties: specs, style: s("style"), seeking: s("seeking"), bio: s("bio"),
      experience: s("experience"), rate_from: rateFrom, rate_notes: s("rate_notes"),
      photos, video_url: video, published: photos.length > 0, updated_at: new Date().toISOString(),
    };
    const r1 = await supabase.from("models").upsert(row, { onConflict: "user_id" });
    if (r1.error) {
      setBusy(false);
      toast.error("No se pudo guardar el portafolio. Tus cambios anteriores se conservaron.");
      return;
    }
    const r2 = await supabase.from("model_contacts").upsert({
      user_id: d.uid, email: s("c_email"), phone: s("c_phone"), whatsapp: s("c_whatsapp"), instagram: s("c_instagram"),
    });
    if (r2.error) {
      setBusy(false);
      toast.error("El portafolio se guardó, pero los datos de contacto no. Revisa los permisos y vuelve a guardar.");
      await qc.invalidateQueries();
      return;
    }
    setBusy(false);
    if (pendingDelete.length > 0) {
      const { error: cleanupError } = await supabase.storage.from("model-media").remove(pendingDelete);
      if (cleanupError) toast.warning("El perfil se guardó, pero algunos archivos antiguos no pudieron limpiarse.");
      else setPendingDelete([]);
    }
    toast.success(photos.length > 0 ? "Portafolio guardado y publicado." : "Borrador guardado. Añade al menos una foto para publicar tu portafolio.");
    await qc.invalidateQueries();
  }

  const label = "mb-1.5 block text-xs uppercase tracking-[0.2em] text-muted-foreground";
  const field = "h-11 rounded-xl";
  return (
    <main className="mx-auto max-w-4xl px-4 pt-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-5xl md:text-6xl"><span className="text-platinum-shine">Mi</span> <em className="text-cherry">portafolio</em></h1>
        {m && <Link to="/modelos/$id" params={{ id: m.id }} className="text-sm text-accent underline">Ver perfil público →</Link>}
      </div>
      <form onSubmit={save} className="mt-10 space-y-6">
        <section className="glass rounded-[2rem] p-7">
          <h2 className="text-2xl">Fotos ({photos.length}/4)</h2>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {photos.map((p) => (
              <div key={p} className="relative overflow-hidden rounded-2xl">
                {urls?.[p] ? <img src={urls[p]} alt="" className="aspect-[3/4] w-full object-cover" /> : <div className="aspect-[3/4] bg-muted" />}
                <button type="button" onClick={() => void removePhoto(p)} disabled={busy} className="glass absolute right-2 top-2 rounded-full px-2.5 py-0.5 text-xs">Quitar</button>
              </div>
            ))}
            {photos.length < 4 && (
              <label className="grid aspect-[3/4] cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-border text-sm text-muted-foreground hover:border-accent">
                + Agregar foto
                <input type="file" accept="image/*" multiple hidden onChange={(e) => { const files = e.currentTarget.files ? Array.from(e.currentTarget.files) : []; void addPhotos(files); e.currentTarget.value = ""; }} />
              </label>
            )}
          </div>
          <h2 className="mt-8 text-2xl">Video</h2>
          <div className="mt-4">
            {video && urls?.[video] && <video src={urls[video]} controls className="mb-3 max-h-72 rounded-2xl" />}
            {video && <button type="button" onClick={() => void removeVideo()} disabled={busy} className="mb-3 ml-3 text-sm text-muted-foreground underline">Eliminar video</button>}
            <label className="inline-flex cursor-pointer rounded-full glass px-5 py-2 text-sm">
              {video ? "Reemplazar video" : "Subir video"}
              <input type="file" accept="video/*" hidden onChange={async (e) => { const input = e.currentTarget; const file = input.files?.[0]; if (!file) return; setBusy(true); const p = await upload(file); setBusy(false); if (p) { if (video) setPendingDelete((current) => current.includes(video) ? current : [...current, video]); setVideo(p); } input.value = ""; }} />
            </label>
          </div>
        </section>

        <section className="glass grid gap-4 rounded-[2rem] p-7 sm:grid-cols-2">
          <div className="sm:col-span-2"><span className={label}>Nombre artístico</span><Input name="stage_name" defaultValue={m?.stage_name ?? d.profile?.full_name ?? ""} className={field} /></div>
          <div><span className={label}>Ciudad</span><Input name="city" defaultValue={m?.city ?? ""} className={field} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><span className={label}>Edad</span><Input name="age" type="number" defaultValue={m?.age ?? ""} className={field} /></div>
            <div><span className={label}>Estatura cm</span><Input name="height_cm" type="number" defaultValue={m?.height_cm ?? ""} className={field} /></div>
          </div>
          <div className="sm:col-span-2">
            <span className={label}>Nivel</span>
            <div className="flex flex-wrap gap-2">
              {LEVELS.map((l) => (
                <button type="button" key={l.id} onClick={() => setLevel(l.id)} className={`rounded-full px-4 py-2 text-sm ${level === l.id ? "bg-cherry text-primary-foreground" : "glass"}`}>{l.label}</button>
              ))}
            </div>
          </div>
          <div className="sm:col-span-2">
            <span className={label}>Especialidades</span>
            <div className="flex flex-wrap gap-2">
              {SPECIALTIES.map((s) => (
                <button type="button" key={s} onClick={() => setSpecs((x) => x.includes(s) ? x.filter((y) => y !== s) : [...x, s])} className={`rounded-full px-4 py-2 text-sm ${specs.includes(s) ? "bg-electric text-primary-foreground" : "glass"}`}>{s}</button>
              ))}
            </div>
          </div>
          <div><span className={label}>Estilo</span><Input name="style" placeholder="Elegante, urbano, fitness…" defaultValue={m?.style ?? ""} className={field} /></div>
          <div><span className={label}>Qué busco</span><Input name="seeking" placeholder="Eventos, campañas, castings…" defaultValue={m?.seeking ?? ""} className={field} /></div>
          <div className="sm:col-span-2"><span className={label}>Sobre mí</span><Textarea name="bio" rows={3} defaultValue={m?.bio ?? ""} className="rounded-xl" /></div>
          <div className="sm:col-span-2"><span className={label}>Trayectoria / CV</span><Textarea name="experience" rows={5} placeholder="Marcas, eventos, campañas, estudios…" defaultValue={m?.experience ?? ""} className="rounded-xl" /></div>
          <div><span className={label}>Tarifa desde (MXN)</span><Input name="rate_from" type="number" placeholder="Vacío = a convenir" defaultValue={m?.rate_from ?? ""} className={field} /></div>
          <div><span className={label}>Detalle de tarifas</span><Input name="rate_notes" placeholder="Por hora, por evento, por sesión…" defaultValue={m?.rate_notes ?? ""} className={field} /></div>
        </section>

        <section className="glass grid gap-4 rounded-[2rem] p-7 sm:grid-cols-2">
          <h2 className="text-2xl sm:col-span-2">Contacto <span className="text-sm text-muted-foreground">(solo cuentas de agencia/cliente autorizadas)</span></h2>
          <div><span className={label}>Correo</span><Input name="c_email" defaultValue={d.contact?.email ?? d.email} className={field} /></div>
          <div><span className={label}>Teléfono</span><Input name="c_phone" defaultValue={d.contact?.phone ?? ""} className={field} /></div>
          <div><span className={label}>WhatsApp</span><Input name="c_whatsapp" defaultValue={d.contact?.whatsapp ?? ""} className={field} /></div>
          <div><span className={label}>Instagram</span><Input name="c_instagram" defaultValue={d.contact?.instagram ?? ""} className={field} /></div>
        </section>
        <Button variant="cherry" size="xl" className="w-full" disabled={busy}>{busy ? "Guardando…" : photos.length ? "Guardar y publicar perfil" : "Guardar borrador"}</Button>
      </form>
    </main>
  );
}
