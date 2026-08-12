"use server";

import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/actions/aid";
import type { EstadoSolicitud, Prioridad } from "@/lib/types";

export type ConsultaPublica = {
  tracking_code: string;
  estado: EstadoSolicitud;
  prioridad: Prioridad;
  barrio: string | null;
  created_at: string;
};

export async function consultarSolicitud(
  codigo: string,
  ultimos4: string
): Promise<ActionResult<ConsultaPublica | null>> {
  const cleanCode = codigo.trim().toUpperCase();
  const digits = ultimos4.replace(/\D/g, "");
  if (cleanCode.length < 4 || digits.length !== 4) {
    return { ok: false, error: "Ingresa el código y los últimos 4 dígitos del celular." };
  }

  const supabase = createClient();
  const { data, error } = await supabase.rpc("consultar_solicitud", {
    p_codigo: cleanCode,
    p_ultimos4: digits,
  });

  if (error) {
    return { ok: false, error: "No pudimos consultar ahora. Inténtalo de nuevo." };
  }

  const row = data as { encontrada?: boolean } & Partial<ConsultaPublica>;
  if (!row?.encontrada) {
    return { ok: true, data: null };
  }

  return {
    ok: true,
    data: {
      tracking_code: String(row.tracking_code),
      estado: row.estado as EstadoSolicitud,
      prioridad: (row.prioridad as Prioridad) ?? "normal",
      barrio: row.barrio ? String(row.barrio) : null,
      created_at: String(row.created_at),
    },
  };
}
