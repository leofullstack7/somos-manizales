// Tipos compartidos. Corresponden 1:1 con las tablas descritas en
// supabase/migrations/0001_init.sql — cuando se conecte Supabase real,
// generar tipos con `supabase gen types typescript` y reemplazar/ampliar esto.

export type Prioridad = "critica" | "alta" | "media" | "normal";

export interface CategoriaNecesidad {
  id: string;
  slug: string;
  nombre: string;
  icono: string; // nombre de icono de lucide-react, ver components/icon-map.tsx
  descripcion?: string;
  prioridad: Prioridad;
  tenemos?: number;
  necesitamos?: number;
  activo: boolean;
  orden: number;
  organizacionResponsable?: string;
}

export interface IndicadorHome {
  etiqueta: string;
  valor: number;
  sufijo?: string;
}

export interface PuntoDeAcopio {
  id: string;
  nombre: string;
  organizacion: string;
  direccion: string;
  telefono?: string;
  horario: string;
  fotoUrl?: string;
  recibe: string[];
  noRecibe: string[];
  abierto: boolean;
}

export interface AliadoExterno {
  id: string;
  titulo: string;
  descripcion: string;
  cta: string;
  url: string;
  icono: string;
  imagenUrl?: string;
  destacado?: boolean;
}

export interface AlertaEmergencia {
  id: string;
  nivel: "urgente" | "importante" | "info";
  titulo: string;
  descripcion: string;
  cta?: string;
  url?: string;
  activo: boolean;
}

export interface FAQ {
  pregunta: string;
  respuesta: string;
}

export type EstadoSolicitud =
  | "recibida"
  | "pendiente_revision"
  | "verificada"
  | "priorizada"
  | "en_busqueda_de_ayuda"
  | "ayuda_asignada"
  | "en_preparacion"
  | "en_ruta"
  | "parcialmente_atendida"
  | "atendida"
  | "cerrada"
  | "rechazada"
  | "duplicada";
