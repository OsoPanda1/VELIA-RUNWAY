import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { FREE_MODEL_SLOTS, MONTHLY_FEE_MXN } from "@/lib/models";

export const Route = createFileRoute("/precios")({
  head: () => ({
    meta: [
      { title: "Membresía — Lumière" },
      { name: "description", content: `Membresía de $${MONTHLY_FEE_MXN} MXN al mes para modelos y agencias.` },
      { property: "og:title", content: "Membresía Lumière" },
      { property: "og:description", content: "Una cuota mínima para sostener la plataforma." },
    ],
  }),
  component: Pricing,
});

const plans = [
  { t: "Modelo", f: ["Portafolio con 4 fotos y 1 video", "CV, especialidad y tarifas", "Visible para agencias y marcas", `Primeras ${FREE_MODEL_SLOTS}: 1er mes gratis`], tipo: "model" as const },
  { t: "Agencia / Cliente", f: ["Acceso a datos de contacto", "Filtros por nivel y especialidad", "Contacto directo sin comisiones", "Cancela cuando quieras"], tipo: "agency" as const },
];

function Pricing() {
  return (
    <main className="mx-auto max-w-5xl px-4 pt-20">
      <h1 className="text-center text-5xl md:text-7xl"><span className="text-platinum-shine">Membresía</span> <em className="text-cherry">simple</em></h1>
      <p className="mx-auto mt-6 max-w-lg text-center text-muted-foreground">Una cuota mínima que sostiene la plataforma, igual para todos.</p>
      <div className="mt-14 grid gap-6 md:grid-cols-2">
        {plans.map((p) => (
          <div key={p.t} className="glass crystal-tilt rounded-[2rem] p-10">
            <h2 className="text-3xl">{p.t}</h2>
            <p className="mt-4 font-display text-6xl text-platinum-shine">${MONTHLY_FEE_MXN}<span className="text-xl text-muted-foreground"> MXN/mes</span></p>
            <ul className="mt-8 space-y-3 text-muted-foreground">
              {p.f.map((x) => <li key={x}>✦ {x}</li>)}
            </ul>
            <Button variant="cherry" size="xl" className="mt-10 w-full" asChild><Link to="/auth" search={{ tipo: p.tipo }}>Registrarme</Link></Button>
          </div>
        ))}
      </div>
    </main>
  );
}
