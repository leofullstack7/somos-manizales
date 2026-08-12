"use server";

import { createClient } from "@/lib/supabase/server";
import { generarTracking } from "@/lib/utils";
import type { ActionResult } from "@/lib/actions/aid";

export async function crearDonacionProductos(input: {
  categoriaSlug: string;
  cantidad: string;
  descripcion: string;
  nombre: string;
  celular: string;
  direccion: string;
  entrega: "llevar" | "recoger";
}): Promise<ActionResult<{ tracking: string }>> {
  if (!input.categoriaSlug || !input.entrega) {
    return { ok: false, error: "Elige una categoría y cómo entregarás la donación." };
  }
  if (input.nombre.trim().length < 2 || input.celular.trim().length < 7) {
    return { ok: false, error: "Revisa tu nombre y celular." };
  }
  if (input.descripcion.trim().length < 3 || input.cantidad.trim().length < 1) {
    return { ok: false, error: "Cuéntanos qué vas a donar y la cantidad aproximada." };
  }

  const supabase = createClient();
  const tracking = generarTracking();

  const { data: offer, error } = await supabase
    .from("donation_offers")
    .insert({
      tracking_code: tracking,
      nombre_donante: input.nombre.trim(),
      celular: input.celular.trim(),
      direccion: input.direccion.trim(),
      entrega: input.entrega,
      estado: "ofrecida",
    })
    .select("id")
    .single();

  if (error || !offer) {
    return { ok: false, error: "No pudimos registrar la donación. Inténtalo de nuevo." };
  }

  const { data: categoria } = await supabase
    .from("aid_categories")
    .select("id")
    .eq("slug", input.categoriaSlug)
    .maybeSingle();

  await supabase.from("donation_items").insert({
    donation_offer_id: offer.id,
    aid_category_id: categoria?.id ?? null,
    cantidad: input.cantidad.trim(),
    descripcion: input.descripcion.trim(),
  });

  if (input.entrega === "recoger") {
    await supabase.from("pickup_requests").insert({
      donation_offer_id: offer.id,
      estado: "solicitada",
    });
  }

  return { ok: true, data: { tracking } };
}

export async function crearContacto(input: {
  tipo: string;
  nombre: string;
  celular: string;
  mensaje: string;
  origenCiudad?: string;
  origenPais?: string;
}): Promise<ActionResult<{ id: string }>> {
  if (input.nombre.trim().length < 2 || input.celular.trim().length < 7) {
    return { ok: false, error: "Revisa tu nombre y celular." };
  }

  const supabase = createClient();

  if (input.tipo === "voluntario") {
    const { data, error } = await supabase
      .from("volunteers")
      .insert({
        nombre: input.nombre.trim(),
        celular: input.celular.trim(),
        disponibilidad: input.mensaje.trim() || null,
        habilidades: input.mensaje.trim() || null,
      })
      .select("id")
      .single();
    if (error || !data) {
      return { ok: false, error: "No pudimos guardar tu registro. Inténtalo de nuevo." };
    }
    return { ok: true, data: { id: data.id } };
  }

  if (input.tipo === "empresa" || input.tipo === "empresa-fuera") {
    const { data, error } = await supabase
      .from("company_offers")
      .insert({
        nombre_empresa: input.nombre.trim(),
        contacto: input.nombre.trim(),
        celular: input.celular.trim(),
        recursos_ofrecidos: input.mensaje.trim() || null,
        estado: "nueva",
      })
      .select("id")
      .single();
    if (error || !data) {
      return { ok: false, error: "No pudimos guardar tu registro. Inténtalo de nuevo." };
    }
    return { ok: true, data: { id: data.id } };
  }

  const { data, error } = await supabase
    .from("contact_offers")
    .insert({
      tipo: input.tipo,
      nombre: input.nombre.trim(),
      celular: input.celular.trim(),
      mensaje: input.mensaje.trim() || null,
      origen_ciudad: input.origenCiudad?.trim() || null,
      origen_pais: input.origenPais?.trim() || null,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { ok: false, error: "No pudimos guardar tu registro. Inténtalo de nuevo." };
  }
  return { ok: true, data: { id: data.id } };
}

export async function crearPropuestaCampana(input: {
  responsable: string;
  organizacion: string;
  ciudad: string;
  telefono: string;
  capacidad: string;
  direccion: string;
  dias: string;
  categorias: string[];
  transporte: boolean;
}): Promise<ActionResult<{ id: string }>> {
  if (
    input.responsable.trim().length < 2 ||
    input.ciudad.trim().length < 2 ||
    input.telefono.trim().length < 7 ||
    input.direccion.trim().length < 3
  ) {
    return { ok: false, error: "Completa los datos de la persona responsable y el punto." };
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from("campaign_proposals")
    .insert({
      responsable: input.responsable.trim(),
      organizacion: input.organizacion.trim() || null,
      ciudad: input.ciudad.trim(),
      telefono: input.telefono.trim(),
      capacidad: input.capacidad.trim() || null,
      direccion: input.direccion.trim(),
      dias_disponibles: input.dias.trim() || null,
      categorias: input.categorias,
      tiene_transporte: input.transporte,
      estado: "pendiente_aprobacion",
    })
    .select("id")
    .single();

  if (error || !data) {
    return { ok: false, error: "No pudimos registrar la propuesta. Inténtalo de nuevo." };
  }
  return { ok: true, data: { id: data.id } };
}

export async function crearIntencionEnvio(input: {
  nombre?: string;
  celular?: string;
  ciudad: string;
  articulo: string;
  peso: string;
  dimensiones: string;
}): Promise<ActionResult<{ id: string }>> {
  if (input.ciudad.trim().length < 2 || input.articulo.trim().length < 2) {
    return { ok: false, error: "Indica la ciudad de origen y lo que quieres enviar." };
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from("shipment_intents")
    .insert({
      nombre: input.nombre?.trim() || null,
      celular: input.celular?.trim() || null,
      ciudad_origen: input.ciudad.trim(),
      articulos: input.articulo.trim(),
      peso: input.peso.trim() || null,
      dimensiones: input.dimensiones.trim() || null,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { ok: false, error: "No pudimos registrar el envío. Inténtalo de nuevo." };
  }
  return { ok: true, data: { id: data.id } };
}
