import { Link } from "@tanstack/react-router";
import { levelLabel, useMediaUrls, type ModelRow } from "@/lib/models";

export function ModelCard({ m }: { m: ModelRow }) {
  const { data: urls } = useMediaUrls([m.photos[0]]);
  const cover = m.photos[0] ? urls?.[m.photos[0]] : undefined;
  return (
    <Link to="/modelos/$id" params={{ id: m.id }} className="group crystal-tilt glass block overflow-hidden rounded-3xl">
      <div className="relative aspect-[3/4] overflow-hidden bg-muted">
        {cover && <img src={cover} alt={m.stage_name} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/10 to-transparent" />
        <span className="bg-cherry absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-medium text-primary-foreground">{levelLabel(m.level)}</span>
        <div className="absolute bottom-0 p-5">
          <h3 className="text-2xl">{m.stage_name}</h3>
          <p className="text-sm text-muted-foreground">{[m.city, m.specialties.slice(0, 2).join(" · ")].filter(Boolean).join(" — ")}</p>
        </div>
      </div>
    </Link>
  );
}
