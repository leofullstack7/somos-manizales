"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { crearDonacionProductos } from "@/lib/actions/donations";
import type { CategoriaNecesidad } from "@/lib/types";

const easeOut = [0.16, 1, 0.3, 1] as const;

export function ProductDonationForm({
  categoriaInicial,
  categorias,
}: {
  categoriaInicial?: string;
  categorias: CategoriaNecesidad[];
}) {
  const [categoria, setCategoria] = useState(categoriaInicial ?? "");
  const [cantidad, setCantidad] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [nombre, setNombre] = useState("");
  const [celular, setCelular] = useState("");
  const [direccion, setDireccion] = useState("");
  const [entrega, setEntrega] = useState<"llevar" | "recoger" | null>(null);
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [codigo, setCodigo] = useState("");

  if (enviado) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: easeOut }}
        className="flex flex-col items-center rounded-3xl border border-sm-border bg-sm-cream p-8 text-center"
      >
        <Heart className="h-8 w-8 fill-sm-red text-sm-red" />
        <p className="mt-3 font-semibold text-sm-ink">
          Gracias. Tu ayuda ya comenzó su camino.
        </p>
        <p className="mt-1 text-sm text-sm-inksoft">
          Código de tu donación: <span className="font-semibold">{codigo}</span>
        </p>
        {entrega === "recoger" && (
          <p className="mt-2 text-sm text-sm-inksoft">
            Coordinaremos la recogida y te avisaremos con anticipación.
          </p>
        )}
      </motion.div>
    );
  }

  return (
    <div className="rounded-3xl border border-sm-border bg-sm-white p-6 shadow-card md:p-8">
      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-sm-inksoft">
        Lo que más necesitamos en este momento
      </p>
      <div className="mb-5 flex flex-wrap gap-2">
        {categorias.map((c) => (
          <button
            key={c.slug}
            type="button"
            onClick={() => setCategoria(c.slug)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-semibold",
              categoria === c.slug
                ? "border-sm-red bg-sm-red text-white"
                : "border-sm-border text-sm-ink hover:border-sm-red"
            )}
          >
            {c.nombre}
          </button>
        ))}
      </div>

      <form
        className="space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!entrega) return;
          setEnviando(true);
          setError(null);
          const result = await crearDonacionProductos({
            categoriaSlug: categoria,
            cantidad,
            descripcion,
            nombre,
            celular,
            direccion,
            entrega,
          });
          setEnviando(false);
          if (!result.ok) {
            setError(result.error);
            return;
          }
          setCodigo(result.data.tracking);
          setEnviado(true);
        }}
      >
        <input
          required
          placeholder="Cantidad aproximada"
          value={cantidad}
          onChange={(e) => setCantidad(e.target.value)}
          className="w-full rounded-xl border border-sm-border px-4 py-3 text-sm focus:border-sm-red focus:outline-none"
        />
        <textarea
          required
          rows={2}
          placeholder="Descripción de lo que quieres donar"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          className="w-full rounded-xl border border-sm-border px-4 py-3 text-sm focus:border-sm-red focus:outline-none"
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            required
            placeholder="Tu nombre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            className="w-full rounded-xl border border-sm-border px-4 py-3 text-sm focus:border-sm-red focus:outline-none"
          />
          <input
            required
            type="tel"
            placeholder="Celular"
            value={celular}
            onChange={(e) => setCelular(e.target.value)}
            className="w-full rounded-xl border border-sm-border px-4 py-3 text-sm focus:border-sm-red focus:outline-none"
          />
        </div>
        <input
          required
          placeholder="¿Dónde está la donación? (dirección)"
          value={direccion}
          onChange={(e) => setDireccion(e.target.value)}
          className="w-full rounded-xl border border-sm-border px-4 py-3 text-sm focus:border-sm-red focus:outline-none"
        />

        <p className="pt-2 text-sm font-semibold text-sm-ink">
          ¿Puedes llevarla a un punto de recepción?
        </p>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setEntrega("llevar")}
            className={cn(
              "rounded-xl border-2 px-4 py-3 text-sm font-semibold",
              entrega === "llevar"
                ? "border-sm-red bg-sm-red/[0.06] text-sm-red"
                : "border-sm-border text-sm-ink"
            )}
          >
            Sí, la llevo
          </button>
          <button
            type="button"
            onClick={() => setEntrega("recoger")}
            className={cn(
              "rounded-xl border-2 px-4 py-3 text-sm font-semibold",
              entrega === "recoger"
                ? "border-sm-red bg-sm-red/[0.06] text-sm-red"
                : "border-sm-border text-sm-ink"
            )}
          >
            Necesito que la recojan
          </button>
        </div>

        {error && <p className="text-sm text-sm-critical">{error}</p>}

        <button
          type="submit"
          disabled={!categoria || !entrega || enviando}
          className={cn(
            "mt-2 w-full rounded-full px-5 py-3 text-sm font-bold text-white",
            categoria && entrega && !enviando
              ? "bg-sm-red hover:bg-sm-red-hover"
              : "cursor-not-allowed bg-sm-inksoft/40"
          )}
        >
          {enviando ? "Enviando..." : "Confirmar donación"}
        </button>
      </form>
    </div>
  );
}
