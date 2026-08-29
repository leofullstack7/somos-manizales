import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getIcon } from "@/components/icon-map";
import { cn } from "@/lib/utils";
import type { AliadoExterno } from "@/lib/types";

export function ExternalResources({ recursos }: { recursos: AliadoExterno[] }) {
  if (recursos.length === 0) return null;
  return (
    <section className="bg-sm-cream py-14 md:py-20">
      <div className="mx-auto max-w-6xl px-4 md:px-8">
        <h2 className="text-2xl font-bold text-sm-ink md:text-3xl">
          Otras formas de encontrar ayuda
        </h2>
        <p className="mt-2 max-w-xl text-sm-inksoft">
          Somos Manizales funciona como puente. Cuando otra organización ya
          tiene una plataforma excelente para algo, la conectamos en vez de
          duplicarla.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {recursos.map((r, i) => {
            const Icon = getIcon(r.icono);
            return (
              <Link
                key={r.id}
                href={r.url}
                target="_blank"
                className={cn(
                  "group overflow-hidden rounded-3xl border border-sm-border bg-sm-white shadow-card transition-transform hover:-translate-y-0.5",
                  r.destacado && i % 2 === 0 && "rotate-[-0.5deg]"
                )}
              >
                {r.imagenUrl && (
                  <div className="relative h-36 w-full">
                    <Image
                      src={r.imagenUrl}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="flex items-start gap-4 p-6">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sm-terracota-soft">
                    <Icon className="h-6 w-6 text-sm-red" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-sm-ink">{r.titulo}</h3>
                    <p className="mt-1 text-sm text-sm-inksoft">{r.descripcion}</p>
                    <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-sm-red">
                      {r.cta}
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
