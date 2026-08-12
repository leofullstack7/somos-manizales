"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { consultarSolicitud, type ConsultaPublica } from "@/lib/actions/consulta";
import { estadoSolicitudLabel } from "@/lib/utils";

export default function ConsultaPage() {
  const [codigo, setCodigo] = useState("");
  const [digitos, setDigitos] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<ConsultaPublica | null | "vacio">(null);

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="text-2xl font-bold text-sm-ink md:text-3xl">
        Consulta tu solicitud
      </h1>
      <p className="mt-2 text-sm-inksoft">
        Ingresa tu código de seguimiento y los últimos 4 dígitos de tu celular.
      </p>

      <form
        className="mt-6 space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          setCargando(true);
          setError(null);
          setResultado(null);
          const res = await consultarSolicitud(codigo, digitos);
          setCargando(false);
          if (!res.ok) {
            setError(res.error);
            return;
          }
          setResultado(res.data ?? "vacio");
        }}
      >
        <input
          required
          placeholder="SM-000000"
          value={codigo}
          onChange={(e) => setCodigo(e.target.value)}
          className="w-full rounded-xl border border-sm-border px-4 py-3 text-sm uppercase focus:border-sm-red focus:outline-none"
        />
        <input
          required
          maxLength={4}
          inputMode="numeric"
          placeholder="Últimos 4 dígitos del celular"
          value={digitos}
          onChange={(e) => setDigitos(e.target.value)}
          className="w-full rounded-xl border border-sm-border px-4 py-3 text-sm focus:border-sm-red focus:outline-none"
        />
        {error && <p className="text-sm text-sm-critical">{error}</p>}
        <button
          type="submit"
          disabled={cargando}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-sm-red px-5 py-3 text-sm font-bold text-white hover:bg-sm-red-hover disabled:bg-sm-inksoft/40"
        >
          <Search className="h-4 w-4" />
          {cargando ? "Consultando..." : "Consultar"}
        </button>
      </form>

      {resultado === "vacio" && (
        <div className="mt-6 rounded-2xl border border-dashed border-sm-border bg-sm-cream p-5 text-sm text-sm-inksoft">
          No encontramos una solicitud con esos datos. Revisa el código y los
          dígitos del celular.
        </div>
      )}

      {resultado && resultado !== "vacio" && (
        <div className="mt-6 rounded-2xl border border-sm-border bg-sm-white p-5 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-wide text-sm-inksoft">
            Solicitud {resultado.tracking_code}
          </p>
          <p className="mt-2 text-xl font-bold text-sm-red">
            {estadoSolicitudLabel[resultado.estado] ?? resultado.estado}
          </p>
          {resultado.barrio && (
            <p className="mt-2 text-sm text-sm-inksoft">Barrio: {resultado.barrio}</p>
          )}
          <p className="mt-1 text-sm text-sm-inksoft">
            Registrada el{" "}
            {new Date(resultado.created_at).toLocaleDateString("es-CO", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
          <p className="mt-3 text-xs text-sm-inksoft">
            La dirección exacta y tus datos de contacto no se muestran aquí.
          </p>
        </div>
      )}
    </div>
  );
}
