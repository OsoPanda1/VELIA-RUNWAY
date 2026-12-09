import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { FREE_AGENCY_SLOTS, FREE_MODEL_SLOTS, PLANS } from "@/lib/models";

export const Route = createFileRoute("/precios")({
  head: () => ({
    meta: [
      { title: "Membresía — VELIA RUNWAY" },
      { name: "description", content: `Planes para modelos desde $${PLANS.model.normal} MXN y agencias desde $${PLANS.agency.normal} MXN al mes.` },
      { property: "og:title", content: "Membresía VELIA RUNWAY" },
      { property: "og:description", content: "Planes Normal y Premium para modelos y agencias." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Pricing,
});

const plans = [
  { t: "Modelo", n: "Normal", p: PLANS.model.normal, tipo: "model" as const, f: ["Portafolio con 4 fotos y 1 video", "CV, especialidad y tarifas", "Postúlate a castings"] },
  { t: "Modelo", n: "Premium", p: PLANS.model.premium, tipo: "model" as const, hot: true, f: ["Todo lo de Normal", "Prioridad en búsquedas", "Perfil destacado"] },
  { t: "Agencia", n: "Normal", p: PLANS.agency.normal, tipo: "agency" as const, f: ["Datos de contacto de modelos", "Publica castings", "Recibe postulaciones"] },
  { t: "Agencia", n: "Premium", p: PLANS.agency.premium, tipo: "agency" as const, hot: true, f: ["Todo lo de Normal", "Castings destacados", "Búsqueda avanzada"] },
];

function Pricing() {
  return (
    <main className="mx-auto max-w-6xl px-4 pt-20">
      <h1 className="text-center text-5xl md:text-7xl"><span className="text-platinum-shine">Membresía</span> <em className="text-cherry">a tu medida</em></h1>
      <p className="mx-auto mt-6 max-w-xl text-center text-muted-foreground">
        Lanzamiento: las primeras {FREE_MODEL_SLOTS} modelos y {FREE_AGENCY_SLOTS} agencias tienen su primer mes gratis.
      </p>
      <div role="note" className="mx-auto mt-5 max-w-2xl rounded-2xl border border-primary/30 bg-primary/5 p-4 text-center text-sm text-muted-foreground">
        Los precios mostrados son planes propuestos. El cobro en línea aún no está habilitado; registrarte no genera ningún cargo automático. La suscripción solo se activará cuando el proveedor de pagos esté integrado y confirmado.
      </div>
      <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {plans.map((p) => (
          <div key={p.t + p.n} className={`glass crystal-tilt rounded-[2rem] p-8 ${p.hot ? "ring-2 ring-cherry" : ""}`}>
            <p className="text-xs uppercase tracking-[0.2em] text-accent">{p.t}</p>
            <h2 className="text-3xl">{p.n}</h2>
            <p className="mt-4 font-display text-5xl text-platinum-shine">${p.p}<span className="text-base text-muted-foreground"> MXN/mes</span></p>
            <ul className="mt-6 space-y-2 text-sm text-muted-foreground">{p.f.map((x) => <li key={x}>✦ {x}</li>)}</ul>
            <Button variant={p.hot ? "cherry" : "glass"} size="lg" className="mt-8 w-full" asChild><Link to="/auth" search={{ tipo: p.tipo }}>Registrarme</Link></Button>
          </div>
        ))}
      </div>
    </main>
  );
}
