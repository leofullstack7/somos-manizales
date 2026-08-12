"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Clock3 } from "lucide-react";
import { cn } from "@/lib/utils";
import { crearPropuestaCampana } from "@/lib/actions/donations";
import type { CategoriaNecesidad } from "@/lib/types";

const easeOut = [0.16, 1, 0.3, 1] as const;

export function CampanaForm({ categorias: categoriasCms }: { categorias: CategoriaNecesidad[] }) {
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [categorias, setCategorias] = useState<string[]>([]);
  const [transporte, setTransporte] = useState(false);
  const [responsable, setResponsable] = useState("");
  const [organizacion, setOrganizacion] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [telefono, setTelefono] = useState("");
  const [capacidad, setCapacidad] = useState("");
  const [direccion, setDireccion] = useState("");
  const [dias, setDias] = useState("");

  if (enviado) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: easeOut }}
        className="flex flex-col items-center rounded-3xl border border-sm-border bg-sm-cream p-8 text-center"
      >
        <Clock3 className="h-8 w-8 text-sm-terracota" />
        <p className="mt-3 font-semibold text-sm-ink">
          Tu propuesta quedó registrada.
        </p>
        <p className="mt-1 text-sm text-sm-inksoft">
          Un administrador la revisará antes de publicarla.
        </p>
      </motion.div>
    );
  }

  function toggleCategoria(slug: string) {
    setCategorias((c) => (c.includes(slug) ? c.filter((x) => x !== slug) : [...c, slug]));
  }

  return (
    <div className="rounded-3xl border border-sm-border bg-sm-white p-6 shadow-card md:p-8">
      <h3 className="text-lg font-bold text-sm-ink">
        Quiero organizar un punto de recolección
      </h3>
      <p className="mt-1 text-sm text-sm-inksoft">
        Esta propuesta será revisada por el equipo antes de publicarse.
      </p>

      <form
        className="mt-5 space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          setEnviando(true);
          setError(null);
          const result = await crearPropuestaCampana({
            responsable,
            organizacion,
            ciudad,
            telefono,
            capacidad,
            direccion,
            dias,
            categorias,
            transporte,
          });
          setEnviando(false);
          if (!result.ok) {
            setError(result.error);
            return;
          }
          setEnviado(true);
        }}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input required placeholder="Persona responsable" value={responsable} onChange={(e) => setResponsable(e.target.value)} className="w-full rounded-xl border border-sm-border px-4 py-3 text-sm focus:border-sm-red focus:outline-none" />
          <input placeholder="Organización (opcional)" value={organizacion} onChange={(e) => setOrganizacion(e.target.value)} className="w-full rounded-xl border border-sm-border px-4 py-3 text-sm focus:border-sm-red focus:outline-none" />
          <input required placeholder="Ciudad" value={ciudad} onChange={(e) => setCiudad(e.target.value)} className="w-full rounded-xl border border-sm-border px-4 py-3 text-sm focus:border-sm-red focus:outline-none" />
          <input required type="tel" placeholder="Teléfono" value={telefono} onChange={(e) => setTelefono(e.target.value)} className="w-full rounded-xl border border-sm-border px-4 py-3 text-sm focus:border-sm-red focus:outline-none" />
          <input placeholder="Capacidad aproximada" value={capacidad} onChange={(e) => setCapacidad(e.target.value)} className="w-full rounded-xl border border-sm-border px-4 py-3 text-sm focus:border-sm-red focus:outline-none" />
          <input required placeholder="Dirección" value={direccion} onChange={(e) => setDireccion(e.target.value)} className="w-full rounded-xl border border-sm-border px-4 py-3 text-sm focus:border-sm-red focus:outline-none" />
          <input placeholder="Días disponibles" value={dias} onChange={(e) => setDias(e.target.value)} className="w-full rounded-xl border border-sm-border px-4 py-3 text-sm focus:border-sm-red focus:outline-none sm:col-span-2" />
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold text-sm-inksoft">Categorías que puedes recibir</p>
          <div className="flex flex-wrap gap-2">
            {categoriasCms.map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => toggleCategoria(c.slug)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold",
                  categorias.includes(c.slug)
                    ? "border-sm-red bg-sm-red text-white"
                    : "border-sm-border text-sm-ink hover:border-sm-red"
                )}
              >
                {c.nombre}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-sm-ink">
          <input
            type="checkbox"
            checked={transporte}
            onChange={(e) => setTransporte(e.target.checked)}
            className="h-4 w-4 accent-sm-red"
          />
          Tengo transporte disponible
        </label>

        {error && <p className="text-sm text-sm-critical">{error}</p>}

        <button
          type="submit"
          disabled={enviando}
          className="w-full rounded-full bg-sm-red px-5 py-3 text-sm font-bold text-white hover:bg-sm-red-hover disabled:bg-sm-inksoft/40"
        >
          {enviando ? "Enviando..." : "Enviar propuesta"}
        </button>
      </form>
    </div>
  );
}
