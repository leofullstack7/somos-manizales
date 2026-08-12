"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { crearIntencionEnvio } from "@/lib/actions/donations";

const easeOut = [0.16, 1, 0.3, 1] as const;

export function EnvioFisicoForm() {
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ciudad, setCiudad] = useState("");
  const [articulo, setArticulo] = useState("");
  const [peso, setPeso] = useState("");
  const [dimensiones, setDimensiones] = useState("");

  if (enviado) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: easeOut }}
        className="flex flex-col items-center rounded-3xl border border-sm-border bg-sm-cream p-8 text-center"
      >
        <Heart className="h-8 w-8 fill-sm-red text-sm-red" />
        <p className="mt-3 font-semibold text-sm-ink">Registramos tu envío.</p>
        <p className="mt-1 text-sm text-sm-inksoft">
          Aún no tenemos un operador logístico activo confirmado. Te
          avisaremos apenas exista un aliado disponible desde {ciudad || "tu ciudad"}.
        </p>
      </motion.div>
    );
  }

  return (
    <div className="rounded-3xl border border-sm-border bg-sm-white p-6 shadow-card md:p-8">
      <h3 className="text-lg font-bold text-sm-ink">Enviar una donación física</h3>
      <p className="mt-1 text-sm text-sm-inksoft">
        Aún no confirmamos alianzas con empresas de transporte. Registra tu
        intención y te avisaremos cuando haya un operador disponible.
      </p>
      <form
        className="mt-5 space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          setEnviando(true);
          setError(null);
          const result = await crearIntencionEnvio({
            ciudad,
            articulo,
            peso,
            dimensiones,
          });
          setEnviando(false);
          if (!result.ok) {
            setError(result.error);
            return;
          }
          setEnviado(true);
        }}
      >
        <input
          required
          placeholder="Ciudad de origen"
          value={ciudad}
          onChange={(e) => setCiudad(e.target.value)}
          className="w-full rounded-xl border border-sm-border px-4 py-3 text-sm focus:border-sm-red focus:outline-none"
        />
        <input
          required
          placeholder="Artículo(s) a enviar"
          value={articulo}
          onChange={(e) => setArticulo(e.target.value)}
          className="w-full rounded-xl border border-sm-border px-4 py-3 text-sm focus:border-sm-red focus:outline-none"
        />
        <div className="grid grid-cols-2 gap-3">
          <input
            placeholder="Peso aproximado"
            value={peso}
            onChange={(e) => setPeso(e.target.value)}
            className="w-full rounded-xl border border-sm-border px-4 py-3 text-sm focus:border-sm-red focus:outline-none"
          />
          <input
            placeholder="Dimensiones aprox."
            value={dimensiones}
            onChange={(e) => setDimensiones(e.target.value)}
            className="w-full rounded-xl border border-sm-border px-4 py-3 text-sm focus:border-sm-red focus:outline-none"
          />
        </div>
        {error && <p className="text-sm text-sm-critical">{error}</p>}
        <button
          type="submit"
          disabled={enviando}
          className="w-full rounded-full bg-sm-red px-5 py-3 text-sm font-bold text-white hover:bg-sm-red-hover disabled:bg-sm-inksoft/40"
        >
          {enviando ? "Registrando..." : "Registrar envío"}
        </button>
      </form>
    </div>
  );
}
