import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { Flag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

const REASONS = ["Información falsa o engañosa", "Solicitud de pagos o documentos inseguros", "Suplantación de identidad", "Contenido o conducta inapropiada"];

export function ReportControl({ type, targetId }: { type: "casting" | "model"; targetId: string }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(REASONS[0] ?? "Información falsa o engañosa");
  const [details, setDetails] = useState("");

  const report = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Inicia sesión para reportar.");
      const fullReason = `${reason}. ${details.trim()}`.trim();
      const result = type === "casting"
        ? await supabase.from("casting_reports").insert({ casting_id: targetId, reporter_id: user.id, reason: fullReason })
        : await supabase.from("model_reports").insert({ model_id: targetId, reporter_id: user.id, reason: fullReason });
      if (result.error) {
        if (result.error.code === "23505") throw new Error("Ya enviaste un reporte para esta publicación.");
        throw result.error;
      }
    },
    onSuccess: () => {
      toast.success("Reporte recibido. Gracias por ayudar a proteger a la comunidad.");
      setOpen(false);
      setDetails("");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "No se pudo enviar el reporte."),
  });

  if (!user) {
    return <Button variant="glass" size="sm" asChild><Link to="/auth" search={{ tipo: undefined }}><Flag className="size-4" />Entrar para reportar</Link></Button>;
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant="glass" size="sm"><Flag className="size-4" />Reportar</Button></DialogTrigger>
      <DialogContent className="glass rounded-3xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Reportar {type === "casting" ? "convocatoria" : "perfil"}</DialogTitle>
          <DialogDescription>Tu reporte es privado. Un moderador podrá revisarlo; no se enviará ninguna contratación ni pago.</DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); report.mutate(); }}>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Motivo</legend>
            <div className="space-y-2">
              {REASONS.map((item) => (
                <label key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <input type="radio" name={`reason-${targetId}`} value={item} checked={reason === item} onChange={() => setReason(item)} className="mt-1" />
                  {item}
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <Label htmlFor={`report-details-${targetId}`}>Detalles</Label>
            <Textarea id={`report-details-${targetId}`} value={details} onChange={(event) => setDetails(event.target.value)} minLength={10} maxLength={1500} required rows={4} className="mt-2 rounded-xl" placeholder="Describe lo que observaste, sin incluir contraseñas ni datos bancarios." />
          </div>
          <Button type="submit" variant="cherry" className="w-full" disabled={report.isPending || details.trim().length < 10}>{report.isPending ? "Enviando…" : "Enviar reporte"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
