import { AlertTriangle, Siren } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AlertaEmergencia } from "@/lib/types";

export function AlertBanner({ alertas }: { alertas: AlertaEmergencia[] }) {
  const activas = alertas.filter((a) => a.activo);
  if (activas.length === 0) return null;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-4 md:px-8">
      <div className="flex flex-col gap-2">
        {activas.map((a) => {
          const urgente = a.nivel === "urgente";
          const Icon = urgente ? Siren : AlertTriangle;
          return (
            <div
              key={a.id}
              className={cn(
                "flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm",
                urgente
                  ? "border-sm-critical/25 bg-sm-critical/[0.06] text-sm-critical"
                  : "border-sm-amber/30 bg-sm-amber/[0.08] text-sm-ink"
              )}
            >
              <Icon className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                <span className="font-semibold">{a.titulo}. </span>
                <span className="text-sm-ink/80">{a.descripcion}</span>
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
