import { AlertTriangle } from "lucide-react";
import { getAdminKpis, getCategorias } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [kpis, categorias] = await Promise.all([getAdminKpis(), getCategorias()]);

  const cards = [
    { label: "Solicitudes nuevas", valor: kpis.nuevas },
    { label: "Pendientes de verificar", valor: kpis.pendientes },
    { label: "Casos críticos", valor: kpis.criticas },
    { label: "Familias atendidas", valor: kpis.atendidas },
    { label: "Donaciones ofrecidas", valor: kpis.donaciones },
    { label: "Recogidas pendientes", valor: kpis.recogidas },
    { label: "Voluntarios", valor: kpis.voluntarios },
  ];

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-sm-ink md:text-2xl">
          Centro de operaciones
        </h1>
      </div>

      <div className="mt-2 flex items-center gap-2 rounded-2xl border border-sm-amber/30 bg-sm-amber/[0.08] px-4 py-3 text-sm text-sm-ink">
        <AlertTriangle className="h-4 w-4 shrink-0 text-sm-amber" />
        Los números salen de Supabase en tiempo real. El CMS completo de
        solicitudes y contenido se sigue construyendo en la Fase C.
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {cards.map((k) => (
          <div
            key={k.label}
            className="rounded-2xl border border-sm-border bg-sm-white p-5 shadow-card"
          >
            <p className="text-2xl font-extrabold text-sm-red">{k.valor}</p>
            <p className="mt-1 text-xs text-sm-inksoft">{k.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-sm-border bg-sm-white p-6">
        <h2 className="font-bold text-sm-ink">Necesidades por categoría</h2>
        <div className="mt-4 space-y-3">
          {categorias.length === 0 && (
            <p className="text-sm text-sm-inksoft">Aún no hay categorías activas.</p>
          )}
          {categorias.map((c) => {
            const pct = Math.min(
              100,
              Math.round(((c.tenemos ?? 0) / (c.necesitamos ?? 1)) * 100)
            );
            return (
              <div key={c.id}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-sm-ink">{c.nombre}</span>
                  <span className="text-sm-inksoft">{pct}%</span>
                </div>
                <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-sm-border">
                  <div
                    className="h-full rounded-full bg-sm-red"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
