import { CheckCircle2, Clock3, ShieldAlert, XCircle } from "lucide-react";
import type { VerificationStatus } from "@/lib/trust";

export function TrustBadge({ status, compact = false }: { status?: VerificationStatus | "unverified" | null; compact?: boolean }) {
  const current = status ?? "unverified";
  const config = {
    verified: { label: "Identidad verificada", short: "Verificada", icon: CheckCircle2, classes: "border-emerald-400/40 bg-emerald-400/10 text-emerald-200" },
    pending: { label: "Verificación en revisión", short: "En revisión", icon: Clock3, classes: "border-amber-300/40 bg-amber-300/10 text-amber-100" },
    rejected: { label: "Verificación no aprobada", short: "No aprobada", icon: XCircle, classes: "border-destructive/40 bg-destructive/10 text-destructive-foreground" },
    unverified: { label: "Identidad sin verificar", short: "Sin verificar", icon: ShieldAlert, classes: "border-border bg-muted/60 text-muted-foreground" },
  }[current];
  const Icon = config.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${config.classes}`}>
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      {compact ? config.short : config.label}
    </span>
  );
}
