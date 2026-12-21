import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { levelLabel, useMediaUrls, type ModelRow } from "@/lib/models";
import { useShortlist } from "@/lib/shortlist";
import { useVerifiedProfiles } from "@/lib/trust";
import { TrustBadge } from "@/components/site/TrustBadge";

export function ModelCard({ m }: { m: ModelRow }) {
  const { data: urls } = useMediaUrls([m.photos[0]]);
  const { items, toggle } = useShortlist();
  const { data: verifiedProfiles } = useVerifiedProfiles([m.user_id]);
  const cover = m.photos[0] ? urls?.[m.photos[0]] : undefined;
  const selected = items.some((item) => item.id === m.id);

  function handleShortlist() {
    toggle({
      id: m.id,
      stage_name: m.stage_name,
      city: m.city,
      level: m.level,
      rate_from: m.rate_from,
      specialties: m.specialties,
    });
    toast.success(selected ? "Perfil retirado de tu shortlist." : "Perfil añadido a tu shortlist.");
  }

  return (
    <article className="glass crystal-tilt flex flex-col overflow-hidden rounded-3xl">
      <Link to="/modelos/$id" params={{ id: m.id }} className="group block">
        <div className="relative aspect-[3/4] overflow-hidden bg-muted">
          {cover ? <img src={cover} alt={m.stage_name} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" /> : <div className="h-full w-full bg-muted" aria-label="Imagen no disponible" />}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/10 to-transparent" />
          <span className="bg-cherry absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-medium text-primary-foreground">{levelLabel(m.level)}</span>
          <div className="absolute right-4 top-4"><TrustBadge compact status={verifiedProfiles?.has(m.user_id) ? "verified" : "unverified"} /></div>
          <div className="absolute bottom-0 p-5">
            <h3 className="text-2xl">{m.stage_name}</h3>
            <p className="text-sm text-muted-foreground">{[m.city, m.specialties.slice(0, 2).join(" · ")].filter(Boolean).join(" — ")}</p>
          </div>
        </div>
      </Link>
      <div className="p-4">
        <Button type="button" variant={selected ? "glass" : "cherry"} className="w-full" onClick={handleShortlist} aria-pressed={selected}>
          {selected ? "Retirar de shortlist" : "Añadir a shortlist"}
        </Button>
      </div>
    </article>
  );
}
