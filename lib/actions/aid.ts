"use server";

import { createClient } from "@/lib/supabase/server";
import { generarTracking } from "@/lib/utils";

export type AidPayload = {
  categorias: string[];
  detalle: string;
  adultos: string;
  ninos: string;
  bebes: string;
  adultosMayores: string;
  discapacidad: boolean;
  observaciones: string;
  barrio: string;
  sector: string;
  direccion: string;
  referencia: string;
  gps: { lat: number; lng: number } | null;
  nombre: string;
  celular: string;
  whatsapp: string;
  correo: string;
  consentimiento: boolean;
};

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

const MIME_OK = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/heic",
]);
const MAX_BYTES = 5 * 1024 * 1024;

function toInt(value: string) {
  const n = parseInt(value, 10);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export async function crearSolicitudAyuda(
  payload: AidPayload,
  formData: FormData
): Promise<ActionResult<{ tracking: string }>> {
  if (!payload.consentimiento) {
    return { ok: false, error: "Necesitamos tu autorización para tratar los datos." };
  }
  if (payload.categorias.length === 0) {
    return { ok: false, error: "Elige al menos una necesidad." };
  }
  if (payload.detalle.trim().length < 5) {
    return { ok: false, error: "Cuéntanos un poco más sobre lo que necesitas." };
  }
  if (payload.barrio.trim().length < 2 || payload.direccion.trim().length < 3) {
    return { ok: false, error: "El barrio y la dirección nos ayudan a canalizar la ayuda." };
  }
  if (payload.nombre.trim().length < 2 || payload.celular.trim().length < 7) {
    return { ok: false, error: "Revisa tu nombre y celular." };
  }

  const supabase = createClient();
  const tracking = generarTracking();

  const { data: household, error: householdError } = await supabase
    .from("households")
    .insert({
      adultos: toInt(payload.adultos),
      ninos: toInt(payload.ninos),
      bebes: toInt(payload.bebes),
      adultos_mayores: toInt(payload.adultosMayores),
      tiene_discapacidad: payload.discapacidad,
      observaciones: payload.observaciones.trim() || null,
    })
    .select("id")
    .single();

  if (householdError || !household) {
    return { ok: false, error: "No pudimos guardar el hogar. Inténtalo de nuevo." };
  }

  const { data: request, error: requestError } = await supabase
    .from("aid_requests")
    .insert({
      tracking_code: tracking,
      household_id: household.id,
      detalle: payload.detalle.trim(),
      barrio: payload.barrio.trim(),
      sector: payload.sector.trim() || null,
      direccion_exacta: payload.direccion.trim(),
      referencia: payload.referencia.trim() || null,
      gps_lat: payload.gps?.lat ?? null,
      gps_lng: payload.gps?.lng ?? null,
      nombre_contacto: payload.nombre.trim(),
      celular: payload.celular.trim(),
      whatsapp: payload.whatsapp.trim() || payload.celular.trim(),
      correo: payload.correo.trim() || null,
      consentimiento_datos: true,
      estado: "recibida",
      prioridad: payload.categorias.includes("salud") || payload.categorias.includes("panales")
        ? "alta"
        : "normal",
    })
    .select("id")
    .single();

  if (requestError || !request) {
    return { ok: false, error: "No pudimos registrar la solicitud. Inténtalo de nuevo." };
  }

  const { data: categorias } = await supabase
    .from("aid_categories")
    .select("id, slug")
    .in("slug", payload.categorias);

  const items = payload.categorias.map((slug) => ({
    aid_request_id: request.id,
    aid_category_id: categorias?.find((c) => c.slug === slug)?.id ?? null,
    cantidad_solicitada: null,
    estado: "recibida" as const,
  }));

  if (items.length > 0) {
    await supabase.from("aid_request_items").insert(items);
  }

  const files = formData.getAll("fotos").filter((f): f is File => f instanceof File);
  for (const file of files.slice(0, 4)) {
    if (!MIME_OK.has(file.type) || file.size > MAX_BYTES) continue;
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${request.id}/${crypto.randomUUID()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("aid-photos")
      .upload(path, file, { contentType: file.type, upsert: false });
    if (!uploadError) {
      await supabase.from("attachments").insert({
        entidad: "aid_requests",
        entidad_id: request.id,
        storage_path: path,
        es_publico: false,
      });
    }
  }

  return { ok: true, data: { tracking } };
}
