"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { getIcon } from "@/components/icon-map";
import { cn } from "@/lib/utils";
import type { CategoriaNecesidad, Prioridad } from "@/lib/types";

const easeOut = [0.16, 1, 0.3, 1] as const;

const prioridadLabel: Record<Prioridad, string> = {
  critica: "Urgencia crítica",
  alta: "Urgencia alta",
  media: "Urgencia media",
  normal: "Normal",
};

const prioridadColor: Record<Prioridad, string> = {
  critica: "bg-sm-critical/10 text-sm-critical",
  alta: "bg-sm-terracota/15 text-sm-terracota",
  media: "bg-sm-amber/15 text-[#8a5a1c]",
  normal: "bg-sm-green/15 text-sm-green",
};

export function NeedsToday({ categorias }: { categorias: CategoriaNecesidad[] }) {
  const lista = [...categorias]
    .filter((c) => c.activo)
    .sort((a, b) => a.orden - b.orden);

  if (lista.length === 0) {
    return (
      <section className="bg-sm-white py-14 md:py-20">
        <div className="mx-auto max-w-6xl px-4 md:px-8">
          <h2 className="text-2xl font-bold text-sm-ink md:text-3xl">
            Lo que Manizales necesita hoy
          </h2>
          <p className="mt-3 text-sm-inksoft">
            Las categorías se publicarán aquí apenas el equipo las active.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-sm-white py-14 md:py-20">
      <div className="mx-auto max-w-6xl px-4 md:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="text-2xl font-bold text-sm-ink md:text-3xl">
            Lo que Manizales necesita hoy
          </h2>
        </div>

        {/* Mobile: carrusel horizontal con scroll-snap */}
        <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 scrollbar-hide md:hidden">
          {lista.map((c) => (
            <div key={c.id} className="w-[78%] shrink-0 snap-start">
              <NeedCard categoria={c} />
            </div>
          ))}
        </div>

        {/* Desktop: bento asimétrico — la categoría crítica ocupa más espacio */}
        <div className="hidden grid-cols-4 gap-5 md:grid">
          {lista.map((c, i) => (
            <div
              key={c.id}
              className={cn(
                c.prioridad === "critica" ? "col-span-2 row-span-2" : "col-span-1"
              )}
            >
              <NeedCard categoria={c} destacada={c.prioridad === "critica"} index={i} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function NeedCard({
  categoria,
  destacada = false,
  index = 0,
}: {
  categoria: CategoriaNecesidad;
  destacada?: boolean;
  index?: number;
}) {
  const Icon = getIcon(categoria.icono);
  const tenemos = categoria.tenemos ?? 0;
  const necesitamos = categoria.necesitamos ?? 1;
  const pct = Math.min(100, Math.round((tenemos / necesitamos) * 100));

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, ease: easeOut, delay: index * 0.06 }}
      className={cn(
        "flex h-full flex-col justify-between rounded-3xl border border-sm-border bg-sm-cream p-5 shadow-card",
        destacada && "bg-sm-red/[0.04] p-7"
      )}
    >
      <div>
        <div className="flex items-center justify-between">
          <div
            className={cn(
              "flex h-11 w-11 items-center justify-center rounded-2xl bg-sm-white",
              destacada && "h-14 w-14"
            )}
          >
            <Icon className={cn("h-5 w-5 text-sm-red", destacada && "h-7 w-7")} />
          </div>
          {categoria.prioridad === "critica" && (
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-pulse-soft rounded-full bg-sm-critical" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-sm-critical" />
            </span>
          )}
        </div>

        <h3 className={cn("mt-4 font-bold text-sm-ink", destacada ? "text-2xl" : "text-lg")}>
          {categoria.nombre}
        </h3>
        <span
          className={cn(
            "mt-1 inline-block rounded-full px-2.5 py-1 text-xs font-semibold",
            prioridadColor[categoria.prioridad]
          )}
        >
          {prioridadLabel[categoria.prioridad]}
        </span>

        <div className="mt-4">
          <div className="h-2 w-full overflow-hidden rounded-full bg-sm-border">
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: `${pct}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: easeOut }}
              className="h-full rounded-full bg-sm-red"
            />
          </div>
          <p className="mt-1.5 text-xs text-sm-inksoft">
            Tenemos {tenemos} · Necesitamos {necesitamos} · {pct}%
          </p>
        </div>
      </div>

      <Link
        href={`/quiero-aportar?categoria=${categoria.slug}`}
        className="mt-5 inline-flex items-center justify-center rounded-full bg-sm-red px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sm-red-hover"
      >
        Quiero ayudar con esto
      </Link>
    </motion.div>
  );
}
