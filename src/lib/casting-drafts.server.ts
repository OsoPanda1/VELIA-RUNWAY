import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { canApply } from "@/lib/opportunities";

type DraftInput = {
  castingId: string;
  experience: string;
  interests: string;
  castingDescription: string;
};

type DraftResult = { ok: true; draft: string } | { ok: false; error: string };

export async function draftCastingApplication(
  supabase: SupabaseClient<Database>,
  userId: string,
  input: DraftInput,
): Promise<DraftResult> {
  const [profileResult, modelResult, castingResult] = await Promise.all([
    supabase.from("profiles").select("account_type").eq("id", userId).maybeSingle(),
    supabase.from("models").select("stage_name,level,published,experience,specialties,seeking").eq("user_id", userId).maybeSingle(),
    supabase.from("castings").select("*").eq("id", input.castingId).maybeSingle(),
  ]);
  if (profileResult.error || modelResult.error || castingResult.error) throw profileResult.error ?? modelResult.error ?? castingResult.error;
  if (profileResult.data?.account_type !== "model" || !modelResult.data || !castingResult.data) {
    return { ok: false, error: "Esta herramienta está disponible para modelos con un portafolio y una convocatoria válida." };
  }
  if (!canApply("model", modelResult.data.level, castingResult.data)) {
    return { ok: false, error: "Tu portafolio debe estar publicado y tu nivel debe coincidir con esta convocatoria." };
  }

  const casting = castingResult.data;
  const model = modelResult.data;
  const prompt = `Redacta una postulación profesional en español, en primera persona, de 700 a 1100 caracteres.
Usa exclusivamente la experiencia proporcionada: no inventes marcas, trabajos, habilidades, disponibilidad ni datos de contacto.
Conecta la experiencia y los intereses con los requisitos concretos. Tono cálido, seguro y breve. Sin asunto, encabezados, listas ni emojis. Termina con una disposición concreta a continuar el proceso.

MODELO: ${model.stage_name}
EXPERIENCIA DECLARADA: ${input.experience.trim()}
INTERESES DECLARADOS: ${input.interests.trim()}
CONVOCATORIA: ${casting.title}
EMPRESA: ${casting.company ?? "No indicada"}
DESCRIPCIÓN PROPORCIONADA POR LA MODELO: ${input.castingDescription.trim()}
DESCRIPCIÓN OFICIAL: ${casting.description ?? "Sin descripción adicional"}
REQUISITOS: ${casting.requirements ?? "No indicados"}`;

  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions: "Eres un editor de postulaciones para modelos independientes. Sé preciso, no fabriques credenciales y devuelve solamente el mensaje listo para revisar y editar.",
      input: prompt,
    });
    let draft = "";
    let refusal = "";
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") draft += event.delta;
      if (event.type === "response.refusal.done") refusal = event.refusal;
    }
    if (refusal) return { ok: false, error: "El servicio no pudo redactar esta postulación. Revisa la información e inténtalo con una descripción profesional." };
    const clean = draft.trim();
    if (!clean) return { ok: false, error: "No recibimos un borrador. Conservamos tu información para que puedas intentarlo de nuevo." };
    return { ok: true, draft: clean.slice(0, 1200) };
  } catch (error) {
    if (error instanceof GatewayError) {
      console.error("Casting draft gateway failure", { code: error.code, httpStatus: error.httpStatus });
      if (error.code === "rate_limit") return { ok: false, error: "Hay muchas solicitudes de redacción en este momento. Espera unos minutos antes de volver a intentarlo." };
      if (error.code === "payment_required") return { ok: false, error: "La redacción con IA no está disponible temporalmente. Puedes escribir y enviar tu mensaje manualmente." };
      return { ok: false, error: "No pudimos generar el borrador. Tu información se conserva; puedes intentarlo más tarde o escribir manualmente." };
    }
    throw error;
  }
}
