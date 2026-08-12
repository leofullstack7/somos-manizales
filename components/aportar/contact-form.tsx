"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { crearContacto } from "@/lib/actions/donations";

const easeOut = [0.16, 1, 0.3, 1] as const;

export function ContactForm({
  tipo,
  titulo,
  descripcion,
  campoExtraLabel,
}: {
  tipo: string;
  titulo: string;
  descripcion: string;
  campoExtraLabel?: string;
}) {
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nombre, setNombre] = useState("");
  const [celular, setCelular] = useState("");
  const [mensaje, setMensaje] = useState("");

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
          Nuestro equipo se pondrá en contacto contigo pronto.
        </p>
      </motion.div>
    );
  }

  return (
    <div className="rounded-3xl border border-sm-border bg-sm-white p-6 shadow-card md:p-8">
      <h3 className="text-lg font-bold text-sm-ink">{titulo}</h3>
      <p className="mt-1 text-sm text-sm-inksoft">{descripcion}</p>

      <form
        className="mt-5 space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          setEnviando(true);
          setError(null);
          const result = await crearContacto({ tipo, nombre, celular, mensaje });
          setEnviando(false);
          if (!result.ok) {
            setError(result.error);
            return;
          }
          setEnviado(true);
        }}
        data-tipo={tipo}
      >
        <input
          required
          placeholder="Nombre"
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
        <textarea
          rows={3}
          placeholder={campoExtraLabel ?? "Cuéntanos cómo puedes ayudar"}
          value={mensaje}
          onChange={(e) => setMensaje(e.target.value)}
          className="w-full rounded-xl border border-sm-border px-4 py-3 text-sm focus:border-sm-red focus:outline-none"
        />
        {error && <p className="text-sm text-sm-critical">{error}</p>}
        <button
          type="submit"
          disabled={enviando}
          className="w-full rounded-full bg-sm-red px-5 py-3 text-sm font-bold text-white hover:bg-sm-red-hover disabled:bg-sm-inksoft/40"
        >
          {enviando ? "Enviando..." : "Enviar"}
        </button>
      </form>
    </div>
  );
}
