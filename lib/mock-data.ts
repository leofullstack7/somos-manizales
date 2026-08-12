// ─────────────────────────────────────────────────────────────────────────
// DATOS DEMO — NO SON REALES.
// Reemplazar por consultas a Supabase (ver supabase/migrations/0001_init.sql
// y GUIA_CURSOR.md §Fase A). Ningún aliado, cifra o punto de acopio aquí
// listado debe pasar a producción sin confirmarse con la organización real.
// ─────────────────────────────────────────────────────────────────────────

import type {
  AlertaEmergencia,
  AliadoExterno,
  CategoriaNecesidad,
  FAQ,
  IndicadorHome,
  PuntoDeAcopio,
} from "./types";

export const indicadoresHome: IndicadorHome[] = [
  { etiqueta: "familias registradas", valor: 428 },
  { etiqueta: "necesidades atendidas", valor: 193 },
  { etiqueta: "donaciones coordinadas", valor: 97 },
  { etiqueta: "voluntarios activos", valor: 26 },
];

export const categoriasNecesidad: CategoriaNecesidad[] = [
  {
    id: "1",
    slug: "alimentos",
    nombre: "Alimentos",
    icono: "Soup",
    prioridad: "alta",
    tenemos: 210,
    necesitamos: 400,
    activo: true,
    orden: 1,
    organizacionResponsable: "Banco Arquidiocesano de Alimentos",
  },
  {
    id: "2",
    slug: "panales",
    nombre: "Pañales",
    icono: "Baby",
    prioridad: "critica",
    tenemos: 124,
    necesitamos: 350,
    activo: true,
    orden: 2,
    organizacionResponsable: "Banco Arquidiocesano de Alimentos",
  },
  {
    id: "3",
    slug: "higiene",
    nombre: "Higiene",
    icono: "Droplets",
    prioridad: "alta",
    tenemos: 90,
    necesitamos: 250,
    activo: true,
    orden: 3,
    organizacionResponsable: "Banco Arquidiocesano de Alimentos",
  },
  {
    id: "4",
    slug: "cobijas",
    nombre: "Cobijas",
    icono: "BedDouble",
    prioridad: "media",
    tenemos: 60,
    necesitamos: 150,
    activo: true,
    orden: 4,
  },
  {
    id: "5",
    slug: "ropa",
    nombre: "Ropa",
    icono: "Shirt",
    prioridad: "media",
    tenemos: 40,
    necesitamos: 200,
    activo: true,
    orden: 5,
    organizacionResponsable: "Aliado autorizado (por confirmar)",
  },
  {
    id: "6",
    slug: "salud",
    nombre: "Salud",
    icono: "HeartPulse",
    prioridad: "critica",
    tenemos: 5,
    necesitamos: 80,
    activo: true,
    orden: 6,
    organizacionResponsable: "Entidad sanitaria autorizada",
  },
];

export const alertasEmergencia: AlertaEmergencia[] = [
  {
    id: "a1",
    nivel: "urgente",
    titulo: "Urgente",
    descripcion:
      "En este momento necesitamos principalmente pañales talla M y L.",
    activo: true,
  },
  {
    id: "a2",
    nivel: "importante",
    titulo: "Importante",
    descripcion:
      "El Banco Arquidiocesano no está recibiendo ropa ni medicamentos actualmente. Estas necesidades se canalizan hacia aliados autorizados.",
    activo: true,
  },
];

export const puntosDeAcopio: PuntoDeAcopio[] = [
  {
    id: "p1",
    nombre: "Banco Arquidiocesano de Alimentos",
    organizacion: "Arquidiócesis de Manizales",
    direccion: "Dirección por confirmar — DEMO",
    horario: "Lun a sáb, 8:00 a.m. – 5:00 p.m.",
    recibe: ["Alimentos", "Pañales", "Higiene"],
    noRecibe: ["Ropa", "Medicamentos"],
    abierto: true,
  },
];

export const aliadosExternos: AliadoExterno[] = [
  {
    id: "e1",
    titulo: "Busco a una persona",
    descripcion:
      "Consulta las plataformas habilitadas para búsqueda y reunificación de personas.",
    cta: "Buscar personas",
    url: "#",
    icono: "Search",
    destacado: true,
  },
  {
    id: "e2",
    titulo: "Mascotas",
    descripcion:
      "Consulta animales encontrados, perdidos, rescatados o que necesitan ayuda.",
    cta: "Ver red de mascotas",
    url: "#",
    icono: "PawPrint",
  },
];

export const faqs: FAQ[] = [
  {
    pregunta: "¿Somos Manizales reemplaza al Banco Arquidiocesano?",
    respuesta:
      "No. Somos Manizales es una red que conecta necesidades con quienes pueden ayudar. El Banco Arquidiocesano es uno de los nodos centrales, pero no el único.",
  },
  {
    pregunta: "¿Mis datos personales son públicos?",
    respuesta:
      "No. La dirección exacta, el documento de identidad y el teléfono personal nunca se muestran públicamente. Solo se comparte información anonimizada y agregada.",
  },
];
