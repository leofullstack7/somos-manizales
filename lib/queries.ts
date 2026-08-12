import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import {
  mapAlerta,
  mapCategoria,
  mapFaq,
  mapPunto,
  mapRecurso,
  mapStats,
} from "@/lib/mappers";
import type {
  AlertaEmergencia,
  AliadoExterno,
  CategoriaNecesidad,
  FAQ,
  IndicadorHome,
  PuntoDeAcopio,
} from "@/lib/types";

export async function getCategorias(): Promise<CategoriaNecesidad[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = createClient();
  const { data, error } = await supabase
    .from("aid_categories")
    .select("*")
    .eq("activo", true)
    .order("orden", { ascending: true });
  if (error || !data) return [];
  return data.map((row) => mapCategoria(row as Record<string, unknown>));
}

export async function getAlertas(): Promise<AlertaEmergencia[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = createClient();
  const { data, error } = await supabase
    .from("emergency_alerts")
    .select("*")
    .eq("activo", true)
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data.map((row) => mapAlerta(row as Record<string, unknown>));
}

export async function getPuntosDeAcopio(): Promise<PuntoDeAcopio[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = createClient();
  const { data, error } = await supabase
    .from("distribution_centers")
    .select("*")
    .order("nombre", { ascending: true });
  if (error || !data) return [];
  return data.map((row) => mapPunto(row as Record<string, unknown>));
}

export async function getRecursosExternos(): Promise<AliadoExterno[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = createClient();
  const { data, error } = await supabase
    .from("external_resources")
    .select("*")
    .eq("activo", true)
    .order("orden", { ascending: true });
  if (error || !data) return [];
  return data.map((row) => mapRecurso(row as Record<string, unknown>));
}

export async function getFaqs(): Promise<FAQ[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = createClient();
  const { data, error } = await supabase
    .from("faqs")
    .select("*")
    .eq("activo", true)
    .order("orden", { ascending: true });
  if (error || !data) return [];
  return data.map((row) => mapFaq(row as Record<string, unknown>));
}

export async function getIndicadores(): Promise<IndicadorHome[]> {
  if (!isSupabaseConfigured()) return mapStats(null);
  const supabase = createClient();
  const { data, error } = await supabase.rpc("public_stats");
  if (error || !data) return mapStats(null);
  return mapStats(data as Record<string, unknown>);
}

export async function getAdminKpis() {
  if (!isSupabaseConfigured()) {
    return {
      nuevas: 0,
      pendientes: 0,
      criticas: 0,
      atendidas: 0,
      donaciones: 0,
      recogidas: 0,
      voluntarios: 0,
    };
  }
  const supabase = createClient();
  const [
    nuevas,
    pendientes,
    criticas,
    atendidas,
    donaciones,
    recogidas,
    voluntarios,
  ] = await Promise.all([
    supabase
      .from("aid_requests")
      .select("id", { count: "exact", head: true })
      .eq("estado", "recibida"),
    supabase
      .from("aid_requests")
      .select("id", { count: "exact", head: true })
      .eq("estado", "pendiente_revision"),
    supabase
      .from("aid_requests")
      .select("id", { count: "exact", head: true })
      .eq("prioridad", "critica"),
    supabase
      .from("aid_requests")
      .select("id", { count: "exact", head: true })
      .in("estado", ["atendida", "cerrada", "parcialmente_atendida"]),
    supabase.from("donation_offers").select("id", { count: "exact", head: true }),
    supabase
      .from("pickup_requests")
      .select("id", { count: "exact", head: true })
      .eq("estado", "solicitada"),
    supabase
      .from("volunteers")
      .select("id", { count: "exact", head: true })
      .eq("activo", true),
  ]);

  return {
    nuevas: nuevas.count ?? 0,
    pendientes: pendientes.count ?? 0,
    criticas: criticas.count ?? 0,
    atendidas: atendidas.count ?? 0,
    donaciones: donaciones.count ?? 0,
    recogidas: recogidas.count ?? 0,
    voluntarios: voluntarios.count ?? 0,
  };
}
