import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { generateCastingDraft } from "@/lib/casting-drafts.functions";
import type { Opportunity } from "@/lib/opportunities";

export function ApplicationComposer({
  opportunity,
  userId,
  defaultExperience,
  defaultInterests,
  onSubmitted,
}: {
  opportunity: Opportunity;
  userId: string;
  defaultExperience: string;
  defaultInterests: string;
  onSubmitted: () => Promise<void>;
}) {
  const [started, setStarted] = useState(false);
  const [message, setMessage] = useState("");
  const [experience, setExperience] = useState(defaultExperience);
  const [interests, setInterests] = useState(defaultInterests);
  const [description, setDescription] = useState([opportunity.description, opportunity.requirements ? `Requisitos: ${opportunity.requirements}` : ""].filter(Boolean).join("\n\n"));
  const [draftError, setDraftError] = useState("");
  const generate = useServerFn(generateCastingDraft);

  const draft = useMutation({
    mutationFn: () => generate({ data: { castingId: opportunity.id, experience, interests, castingDescription: description } }),
    onSuccess: (result) => {
      if (!result.ok) {
        setDraftError(result.error);
        return;
      }
      setMessage(result.draft);
      setDraftError("");
      toast.success("Borrador listo. Revísalo y edítalo antes de enviarlo.");
    },
    onError: () => setDraftError("No pudimos generar el borrador. Tus datos se conservan; inténtalo más tarde o escribe manualmente."),
  });

  const submit = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("casting_applications").insert({ casting_id: opportunity.id, user_id: userId, message: message.trim() || null });
      if (error) throw error;
    },
    onSuccess: async () => {
      toast.success("Postulación enviada.");
      setStarted(false);
      setMessage("");
      await onSubmitted();
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "No se pudo enviar la postulación."),
  });

  if (!started) return <Button variant="cherry" className="w-full" onClick={() => setStarted(true)}>Postularme</Button>;

  return (
    <form onSubmit={(event) => { event.preventDefault(); submit.mutate(); }} className="space-y-4">
      <div>
        <Label htmlFor={`message-${opportunity.id}`}>Mensaje para la agencia</Label>
        <Textarea id={`message-${opportunity.id}`} value={message} onChange={(event) => setMessage(event.target.value)} maxLength={1200} rows={5} className="mt-2 rounded-xl" placeholder="Puedes escribirlo directamente o generar un borrador editable con IA." />
        <p className="mt-1 text-right text-xs text-muted-foreground">{message.length}/1200</p>
      </div>
      <details className="rounded-2xl border border-border bg-muted/30 p-4" open={draft.isPending || !!message}>
        <summary className="cursor-pointer text-sm font-medium"><Sparkles className="mr-2 inline size-4 text-electric" />Asistente de postulación con IA</summary>
        <div className="mt-4 space-y-3">
          <p className="text-xs leading-relaxed text-muted-foreground">Completa estos datos para adaptar el borrador. La IA no verifica afirmaciones ni envía la postulación por ti.</p>
          <div><Label htmlFor={`experience-${opportunity.id}`}>Mi experiencia</Label><Textarea id={`experience-${opportunity.id}`} value={experience} onChange={(event) => setExperience(event.target.value)} minLength={20} maxLength={4000} required rows={3} className="mt-2 rounded-xl" /></div>
          <div><Label htmlFor={`interests-${opportunity.id}`}>Mis intereses</Label><Textarea id={`interests-${opportunity.id}`} value={interests} onChange={(event) => setInterests(event.target.value)} minLength={3} maxLength={1000} required rows={2} className="mt-2 rounded-xl" /></div>
          <div><Label htmlFor={`description-${opportunity.id}`}>Descripción del casting</Label><Textarea id={`description-${opportunity.id}`} value={description} onChange={(event) => setDescription(event.target.value)} minLength={20} maxLength={6000} required rows={4} className="mt-2 rounded-xl" /></div>
          <Button type="button" variant="glass" className="w-full" disabled={draft.isPending || submit.isPending || experience.trim().length < 20 || interests.trim().length < 3 || description.trim().length < 20} onClick={() => { setDraftError(""); draft.mutate(); }}>
            <Sparkles className="size-4" />{draft.isPending ? "Redactando con IA…" : "Generar borrador editable"}
          </Button>
          {draftError && <p role="alert" className="text-sm text-destructive-foreground">{draftError}</p>}
        </div>
      </details>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="cherry" disabled={submit.isPending || draft.isPending}>{submit.isPending ? "Enviando…" : "Confirmar postulación"}</Button>
        <Button type="button" variant="glass" disabled={submit.isPending || draft.isPending} onClick={() => setStarted(false)}>Cancelar</Button>
      </div>
    </form>
  );
}
