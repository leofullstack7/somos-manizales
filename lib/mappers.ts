import type {
  AlertaEmergencia,
  AliadoExterno,
  CategoriaNecesidad,
  FAQ,
  IndicadorHome,
  PuntoDeAcopio,
} from "./types";

export function mapCategoria(row: Record<string, unknown>): CategoriaNecesidad {
  return {
    id: String(row.id),
    slug: String(row.slug),
    nombre: String(row.nombre),
    icono: String(row.icono ?? "Sparkles"),
    descripcion: row.descripcion ? String(row.descripcion) : undefined,
    prioridad: (row.prioridad as CategoriaNecesidad["prioridad"]) ?? "normal",
    tenemos: typeof row.tenemos === "number" ? row.tenemos : 0,
    necesitamos:
      typeof row.necesitamos === "number" ? row.necesitamos : undefined,
    activo: Boolean(row.activo),
    orden: typeof row.orden === "number" ? row.orden : 0,
    organizacionResponsable: row.organizacion_responsable
      ? String(row.organizacion_responsable)
      : undefined,
  };
}

export function mapAlerta(row: Record<string, unknown>): AlertaEmergencia {
  return {
    id: String(row.id),
    nivel: (row.nivel as AlertaEmergencia["nivel"]) ?? "info",
    titulo: String(row.titulo),
    descripcion: String(row.descripcion),
    cta: row.cta ? String(row.cta) : undefined,
    url: row.url ? String(row.url) : undefined,
    activo: Boolean(row.activo),
  };
}

export function mapPunto(row: Record<string, unknown>): PuntoDeAcopio {
  return {
    id: String(row.id),
    nombre: String(row.nombre),
    organizacion: String(row.organizacion ?? ""),
    direccion: String(row.direccion ?? ""),
    telefono: row.telefono ? String(row.telefono) : undefined,
    horario: String(row.horario ?? ""),
    fotoUrl: row.foto_url ? String(row.foto_url) : undefined,
    recibe: Array.isArray(row.categorias_recibe)
      ? (row.categorias_recibe as string[])
      : [],
    noRecibe: Array.isArray(row.categorias_no_recibe)
      ? (row.categorias_no_recibe as string[])
      : [],
    abierto: Boolean(row.abierto),
  };
}

export function mapRecurso(row: Record<string, unknown>): AliadoExterno {
  return {
    id: String(row.id),
    titulo: String(row.titulo),
    descripcion: String(row.descripcion ?? ""),
    cta: String(row.cta ?? "Ver más"),
    url: String(row.url ?? "#"),
    icono: String(row.icono ?? "Sparkles"),
    imagenUrl: row.imagen_url ? String(row.imagen_url) : undefined,
    destacado: Boolean(row.destacado),
  };
}

export function mapFaq(row: Record<string, unknown>): FAQ {
  return {
    pregunta: String(row.pregunta),
    respuesta: String(row.respuesta),
  };
}

export function mapStats(raw: Record<string, unknown> | null): IndicadorHome[] {
  return [
    {
      etiqueta: "familias registradas",
      valor: Number(raw?.familias_registradas ?? 0),
    },
    {
      etiqueta: "necesidades atendidas",
      valor: Number(raw?.necesidades_atendidas ?? 0),
    },
    {
      etiqueta: "donaciones coordinadas",
      valor: Number(raw?.donaciones_coordinadas ?? 0),
    },
    {
      etiqueta: "voluntarios activos",
      valor: Number(raw?.voluntarios_activos ?? 0),
    },
  ];
}
