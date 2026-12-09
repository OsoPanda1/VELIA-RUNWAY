import { createFileRoute, Link } from "@tanstack/react-router";
import { ModelCard } from "@/components/site/ModelCard";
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
  const { data, isLoading } = useModels(nivel);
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
