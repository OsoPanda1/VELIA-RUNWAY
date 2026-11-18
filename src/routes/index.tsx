import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ModelCard } from "@/components/site/ModelCard";
import { FREE_AGENCY_SLOTS, FREE_MODEL_SLOTS, LEVELS, PLANS, useModels } from "@/lib/models";
import hero from "@/assets/hero-model.jpg";
import hostess from "@/assets/hostess.jpg";
import shoot from "@/assets/photoshoot.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Lumière — Modelos independientes, edecanes y hostess en México" },
      { name: "description", content: "Encuentra modelos independientes para eventos, marcas, comerciales y sesiones de fotos. Portafolios, tarifas y contacto directo." },
      { property: "og:title", content: "Lumière — Modelos independientes en México" },
      { property: "og:description", content: "Portafolios de modelos por nivel: principiante, medio, avanzado y profesional." },
    ],
  }),
  component: Home,
});

function Home() {
  const { data: models } = useModels();
  return (
    <main>
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-16 md:grid-cols-[1.1fr_0.9fr] md:pt-24">
        <div className="fade-up">
          <p className="mb-6 inline-flex rounded-full glass px-4 py-1.5 text-xs uppercase tracking-[0.25em] text-platinum">
            Las primeras {FREE_MODEL_SLOTS} modelos · 1er mes gratis
          </p>
          <h1 className="text-6xl leading-[0.95] md:text-8xl">
            <span className="text-platinum-shine">Tu imagen,</span><br />
            <em className="text-cherry">tu escenario.</em>
          </h1>
          <p className="mt-8 max-w-md text-lg text-muted-foreground">
            La vitrina de modelos independientes para edecanes, hostess, marcas, comerciales y sesiones de fotos.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button variant="cherry" size="xl" asChild><Link to="/auth" search={{ tipo: "model" }}>Crear mi portafolio</Link></Button>
            <Button variant="glass" size="xl" asChild><Link to="/modelos" search={{ nivel: undefined }}>Buscar modelos</Link></Button>
          </div>
        </div>
        <div className="relative fade-up">
          <div className="bg-electric absolute -inset-6 rounded-[2.5rem] opacity-40 blur-3xl" />
          <img src={hero} alt="Modelo en sesión editorial" width={1088} height={1440} className="relative aspect-[3/4] w-full rounded-[2rem] object-cover shadow-glow" />
          <div className="glass absolute -bottom-6 -left-6 rounded-2xl px-5 py-4">
            <p className="font-display text-3xl">4 niveles</p>
            <p className="text-xs text-muted-foreground">de principiante a profesional</p>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-36 max-w-6xl px-4">
        <h2 className="text-4xl md:text-5xl">Explora por <em className="text-cherry">nivel</em></h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LEVELS.map((l, i) => (
            <Link key={l.id} to="/modelos" search={{ nivel: l.id }} className="glass crystal-tilt rounded-3xl p-7">
              <span className="font-display text-5xl text-platinum-shine">0{i + 1}</span>
              <h3 className="mt-6 text-2xl">{l.label}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{l.blurb}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-36 grid max-w-6xl gap-6 px-4 md:grid-cols-2">
        {[{ img: hostess, t: "Edecanes & Hostess", d: "Expos, lanzamientos, congresos y eventos de marca." },
          { img: shoot, t: "Fotografía & Comerciales", d: "Campañas, catálogos, video y contenido digital." }].map((c) => (
          <div key={c.t} className="glass crystal-tilt relative overflow-hidden rounded-[2rem]">
            <img src={c.img} alt={c.t} loading="lazy" width={864} height={1152} className="aspect-[4/5] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
            <div className="absolute bottom-0 p-8">
              <h3 className="text-3xl">{c.t}</h3>
              <p className="mt-2 text-muted-foreground">{c.d}</p>
            </div>
          </div>
        ))}
      </section>

      {models && models.length > 0 && (
        <section className="mx-auto mt-36 max-w-6xl px-4">
          <div className="flex items-end justify-between">
            <h2 className="text-4xl md:text-5xl">Recién <em className="text-cherry">llegadas</em></h2>
            <Link to="/modelos" search={{ nivel: undefined }} className="text-sm text-muted-foreground hover:text-foreground">Ver todas →</Link>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {models.slice(0, 8).map((m) => <ModelCard key={m.id} m={m} />)}
          </div>
        </section>
      )}

      <section className="mx-auto mt-36 max-w-6xl px-4">
        <h2 className="text-center text-4xl md:text-5xl">Así <em className="text-cherry">funciona</em></h2>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {[["Crea tu perfil", "Sube hasta 4 fotos, un video, tu trayectoria, especialidad y tarifas."],
            ["Te encuentran", "Agencias y marcas filtran por nivel y especialidad."],
            ["Te contactan", "Solo usuarios registrados ven tus datos de contacto."]].map(([t, d], i) => (
            <div key={t} className="glass rounded-3xl p-8">
              <span className="bg-cherry inline-grid h-10 w-10 place-items-center rounded-full text-primary-foreground">{i + 1}</span>
              <h3 className="mt-6 text-2xl">{t}</h3>
              <p className="mt-2 text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
        <div className="glass mt-16 rounded-[2rem] p-10 text-center md:p-16">
          <p className="text-sm uppercase tracking-[0.25em] text-muted-foreground">Membresía desde</p>
          <p className="mt-4 font-display text-7xl text-platinum-shine">${PLANS.model.normal} <span className="text-2xl">MXN/mes</span></p>
          <p className="mt-4 text-muted-foreground">Planes Normal y Premium para modelos y agencias. Primer mes gratis para las primeras {FREE_MODEL_SLOTS} modelos y {FREE_AGENCY_SLOTS} agencias.</p>
          <Button variant="cherry" size="xl" className="mt-8" asChild><Link to="/precios">Ver detalles</Link></Button>
        </div>
      </section>
    </main>
  );
}
