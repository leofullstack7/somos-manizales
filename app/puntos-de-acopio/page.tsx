import type { Metadata } from "next";
import Image from "next/image";
import { Check, X, Clock } from "lucide-react";
import { getPuntosDeAcopio } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Puntos de recepción | Somos Manizales",
};

export const dynamic = "force-dynamic";

export default async function PuntosDeAcopioPage() {
  const puntos = await getPuntosDeAcopio();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 md:py-14">
      <h1 className="text-2xl font-bold text-sm-ink md:text-3xl">
        Dónde entregar
      </h1>
      <p className="mt-2 text-sm-inksoft">
        Cada punto recibe categorías distintas. Revisa antes de llevar tu donación.
      </p>

      {puntos.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-sm-border bg-sm-cream p-6 text-sm text-sm-inksoft">
          Los puntos de recepción se publicarán aquí cuando el equipo los confirme.
        </p>
      ) : (
        <div className="mt-8 space-y-5">
          {puntos.map((p) => (
            <div
              key={p.id}
              className="overflow-hidden rounded-3xl border border-sm-border bg-sm-white shadow-card"
            >
              {p.fotoUrl && (
                <div className="relative h-44 w-full md:h-52">
                  <Image
                    src={p.fotoUrl}
                    alt={`Foto de ${p.nombre}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 896px"
                    className="object-cover"
                  />
                </div>
              )}
              <div className="p-6 md:p-8">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-sm-ink">{p.nombre}</h2>
                    <p className="text-sm text-sm-inksoft">{p.organizacion}</p>
                  </div>
                  <span
                    className={
                      p.abierto
                        ? "rounded-full bg-sm-green-soft px-3 py-1 text-xs font-semibold text-sm-green"
                        : "rounded-full bg-sm-critical/10 px-3 py-1 text-xs font-semibold text-sm-critical"
                    }
                  >
                    {p.abierto ? "Abierto" : "Cerrado"}
                  </span>
                </div>

                <p className="mt-3 flex items-center gap-2 text-sm text-sm-inksoft">
                  <Clock className="h-4 w-4" /> {p.horario}
                </p>
                <p className="mt-1 text-sm text-sm-inksoft">{p.direccion}</p>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-sm-green">
                      Recibe
                    </p>
                    <ul className="space-y-1">
                      {p.recibe.map((r) => (
                        <li key={r} className="flex items-center gap-2 text-sm text-sm-ink">
                          <Check className="h-4 w-4 text-sm-green" /> {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-sm-critical">
                      No recibe
                    </p>
                    <ul className="space-y-1">
                      {p.noRecibe.map((r) => (
                        <li key={r} className="flex items-center gap-2 text-sm text-sm-ink">
                          <X className="h-4 w-4 text-sm-critical" /> {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
