import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type ModelRow = Database["public"]["Tables"]["models"]["Row"];
export type ModelLevel = Database["public"]["Enums"]["model_level"];

export const LEVELS: { id: ModelLevel; label: string; blurb: string }[] = [
  { id: "principiante", label: "Principiante", blurb: "Primeros castings y sesiones" },
  { id: "medio", label: "Medio", blurb: "Experiencia en eventos y marcas" },
  { id: "avanzado", label: "Avanzado", blurb: "Campañas, comerciales y pasarela" },
  { id: "profesional", label: "Profesional", blurb: "Trayectoria consolidada" },
];

export const SPECIALTIES = [
  "Edecán", "Hostess", "Imagen de marca", "Comerciales", "Sesión de fotos",
  "Pasarela", "Expos y congresos", "Promotoría", "Fitness", "Redes sociales",
];

export const FREE_MODEL_SLOTS = 200;
export const FREE_AGENCY_SLOTS = 50;
export const PLANS = {
  model: { normal: 50, premium: 149 },
  agency: { normal: 200, premium: 499 },
} as const;

export const levelLabel = (l: ModelLevel) => LEVELS.find((x) => x.id === l)?.label ?? l;

export function useMediaUrls(paths: (string | null | undefined)[]) {
  const clean = paths.filter(Boolean) as string[];
  return useQuery({
    queryKey: ["media", clean],
    enabled: clean.length > 0,
    staleTime: 1000 * 60 * 50,
    queryFn: async () => {
      const { data, error } = await supabase.storage.from("model-media").createSignedUrls(clean, 60 * 60);
      if (error) throw error;
      return Object.fromEntries((data ?? []).map((d) => [d.path ?? "", d.signedUrl]));
    },
  });
}

export function useModels(level?: ModelLevel) {
  return useQuery({
    queryKey: ["models", level ?? "all"],
    queryFn: async () => {
      let q = supabase.from("models").select("*").eq("published", true).order("created_at", { ascending: false });
      if (level) q = q.eq("level", level);
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
  });
}
