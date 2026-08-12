import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generarTracking(): string {
  const n = Math.floor(100000 + Math.random() * 900000);
  return `SM-${n}`;
}

export const estadoSolicitudLabel: Record<string, string> = {
  recibida: "Recibida",
  pendiente_revision: "En revisión",
  verificada: "Verificada",
  priorizada: "Priorizada",
  en_busqueda_de_ayuda: "Buscando ayuda",
  ayuda_asignada: "Ayuda asignada",
  en_preparacion: "En preparación",
  en_ruta: "En camino",
  parcialmente_atendida: "Parcialmente atendida",
  atendida: "Atendida",
  cerrada: "Cerrada",
  rechazada: "No pudo canalizarse",
  duplicada: "Duplicada",
};
