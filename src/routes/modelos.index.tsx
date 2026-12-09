import { createFileRoute, Link } from "@tanstack/react-router";
import { ModelCard } from "@/components/site/ModelCard";\nimport { Button } from "@/components/ui/button";\nimport { useShortlist } from "@/lib/shortlist";
import { LEVELS, useModels, type ModelLevel } from "@/lib/models";

export const Route = createFileRoute("/modelos/")({
  validateSearch: (s: Record<string, unknown>): { nivel: ModelLevel | undefined } => ({
    nivel: LEVELS.some((l) => l.id === s["nivel"]) ? (s["nivel"] as ModelLevel) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Modelos — VELIA RUNWAY" },
      { name: "description", content: "Directorio de modelos independientes por nivel y especialidad." },
      { property: "og:title", content: "Directorio de modelos — VELIA RUNWAY" },
      { property: "og:description", content: "Edecanes, hostess, imagen de marca, comerciales y fotografía." },
    ],
  }),
  component: Directory,
});

function Directory() {
  const { nivel } = Route.useSearch();
  const { data, isLoading } = useModels(nivel);\n  const shortlist = useShortlist();
  const chip = "rounded-full px-5 py-2 text-sm transition-all";
  return (
    <main className="mx-auto max-w-6xl px-4 pt-16">
      <h1 className="text-5xl md:text-7xl"><span className="text-platinum-shine">Nuestras</span> <em className="text-cherry">modelos</em></h1>
      <div className="mt-10 flex flex-wrap gap-2">
        <Link to="/modelos" search={{ nivel: undefined }} className={`${chip} ${!nivel ? "bg-cherry text-primary-foreground" : "glass"}`}>Todas</Link>
        {LEVELS.map((l) => (
          <Link key={l.id} to="/modelos" search={{ nivel: l.id }} className={`${chip} ${nivel === l.id ? "bg-cherry text-primary-foreground" : "glass"}`}>{l.label}</Link>
        ))}
      </div>
      {shortlist.items.length > 0 && (
        <section aria-labelledby="shortlist-title" className="glass mt-8 rounded-3xl p-5 md:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="editorial-kicker text-platinum">SELECCIÓN PRIVADA</p>
              <h2 id="shortlist-title" className="mt-1 text-2xl">Mi shortlist <span className="text-sm text-muted-foreground">({shortlist.items.length})</span></h2>
              <p className="mt-1 text-sm text-muted-foreground">Se guarda en este navegador; no se comparte con agencias ni se convierte en una contratación.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="cherry" onClick={shortlist.exportCsv}>Exportar CSV</Button>
              <Button type="button" variant="glass" onClick={shortlist.clear}>Vaciar lista</Button>
            </div>
          </div>
          <ul className="mt-5 divide-y divide-border">
            {shortlist.items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <Link to="/modelos/$id" params={{ id: item.id }} className="font-medium hover:text-primary">{item.stage_name}</Link>
                  <p className="text-xs text-muted-foreground">{[item.city, item.level, item.rate_from ? `Desde ${item.rate_from.toLocaleString("es-MX")} MXN` : "Tarifa a convenir"].filter(Boolean).join(" · ")}</p>
                </div>
                <Button type="button" size="sm" variant="glass" onClick={() => shortlist.remove(item.id)}>Quitar</Button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {data?.map((m) => <ModelCard key={m.id} m={m} />)}
      </div>
      {!isLoading && data?.length === 0 && (
        <div className="glass mt-6 rounded-3xl p-12 text-center text-muted-foreground">
          Aún no hay modelos en este nivel. <Link to="/auth" search={{ tipo: "model" }} className="text-accent underline">Sé la primera</Link>.
        </div>
      )}
    </main>
  );
}
