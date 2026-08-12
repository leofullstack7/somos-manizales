"use client";

import { motion } from "framer-motion";
import type { IndicadorHome } from "@/lib/types";

const easeOut = [0.16, 1, 0.3, 1] as const;

export function StatsSection({ indicadores }: { indicadores: IndicadorHome[] }) {
  return (
    <section className="bg-sm-cream py-12 md:py-16">
      <div className="mx-auto max-w-6xl px-4 md:px-8">
        <p className="mb-6 text-center text-xs font-semibold uppercase tracking-widest text-sm-inksoft">
          Así estamos ayudando, en tiempo real
        </p>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {indicadores.map((s, i) => (
            <motion.div
              key={s.etiqueta}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, ease: easeOut, delay: i * 0.08 }}
              className="rounded-3xl border border-sm-border bg-sm-white p-5 text-center shadow-card md:p-7"
            >
              <p className="font-sans text-3xl font-extrabold text-sm-red md:text-4xl">
                {s.valor}
                {s.sufijo ?? ""}
              </p>
              <p className="mt-1 text-xs text-sm-inksoft md:text-sm">
                {s.etiqueta}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
