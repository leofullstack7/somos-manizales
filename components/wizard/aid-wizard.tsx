"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  MapPin,
  Camera,
  X,
  Check,
  ArrowLeft,
  ArrowRight,
  Heart,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { crearSolicitudAyuda } from "@/lib/actions/aid";
import type { CategoriaNecesidad } from "@/lib/types";
import { getIcon } from "@/components/icon-map";

const easeOut = [0.16, 1, 0.3, 1] as const;

const OPCIONES_FALLBACK = [
  { slug: "alimentos", label: "Alimentos", icono: "Soup" },
  { slug: "agua", label: "Agua", icono: "Droplets" },
  { slug: "panales", label: "Pañales", icono: "Baby" },
  { slug: "toallas_higienicas", label: "Toallas higiénicas", icono: "Sparkles" },
  { slug: "aseo", label: "Elementos de aseo", icono: "Sparkles" },
  { slug: "ropa", label: "Ropa", icono: "Shirt" },
  { slug: "cobijas", label: "Cobijas", icono: "BedDouble" },
  { slug: "colchones", label: "Colchones", icono: "BedDouble" },
  { slug: "alojamiento", label: "Alojamiento temporal", icono: "Home" },
  { slug: "vivienda", label: "Ayuda para vivienda", icono: "Building" },
  { slug: "salud", label: "Salud", icono: "HeartPulse" },
  { slug: "otro", label: "Otro", icono: "Sparkles" },
];

interface FormState {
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
  whatsappDistinto: boolean;
  whatsapp: string;
  correo: string;
  consentimiento: boolean;
  fotos: File[];
  previews: string[];
}

const initialState: FormState = {
  categorias: [],
  detalle: "",
  adultos: "",
  ninos: "",
  bebes: "",
  adultosMayores: "",
  discapacidad: false,
  observaciones: "",
  barrio: "",
  sector: "",
  direccion: "",
  referencia: "",
  gps: null,
  nombre: "",
  celular: "",
  whatsappDistinto: false,
  whatsapp: "",
  correo: "",
  consentimiento: false,
  fotos: [],
  previews: [],
};

const TOTAL_PASOS = 5;

export function AidWizard({ categorias = [] }: { categorias?: CategoriaNecesidad[] }) {
  const [paso, setPaso] = useState(1);
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tracking, setTracking] = useState("");
  const [form, setForm] = useState<FormState>(initialState);
  const [buscandoGps, setBuscandoGps] = useState(false);

  const opciones =
    categorias.length > 0
      ? categorias.map((c) => ({ slug: c.slug, label: c.nombre, icono: c.icono }))
      : OPCIONES_FALLBACK;

  function actualizar<K extends keyof FormState>(campo: K, valor: FormState[K]) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  function toggleCategoria(slug: string) {
    setForm((f) => ({
      ...f,
      categorias: f.categorias.includes(slug)
        ? f.categorias.filter((c) => c !== slug)
        : [...f.categorias, slug],
    }));
  }

  function capturarGps() {
    if (!navigator.geolocation) return;
    setBuscandoGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        actualizar("gps", {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setBuscandoGps(false);
      },
      () => setBuscandoGps(false),
      { timeout: 8000 }
    );
  }

  function manejarFotos(files: FileList | null) {
    if (!files) return;
    const incoming = Array.from(files).slice(0, 4 - form.fotos.length);
    const nuevasPreviews = incoming.map((f) => URL.createObjectURL(f));
    setForm((f) => ({
      ...f,
      fotos: [...f.fotos, ...incoming],
      previews: [...f.previews, ...nuevasPreviews],
    }));
  }

  function quitarFoto(index: number) {
    const preview = form.previews[index];
    if (preview) URL.revokeObjectURL(preview);
    setForm((f) => ({
      ...f,
      fotos: f.fotos.filter((_, i) => i !== index),
      previews: f.previews.filter((_, i) => i !== index),
    }));
  }

  const puedeAvanzar = (() => {
    switch (paso) {
      case 1:
        return form.categorias.length > 0;
      case 2:
        return form.detalle.trim().length > 4;
      case 3:
        return form.barrio.trim().length > 1 && form.direccion.trim().length > 2;
      case 4:
        return (
          form.nombre.trim().length > 1 &&
          form.celular.trim().length >= 7 &&
          form.consentimiento
        );
      default:
        return true;
    }
  })();

  async function siguiente() {
    if (paso < TOTAL_PASOS) {
      setPaso((p) => p + 1);
      return;
    }
    setEnviando(true);
    setError(null);
    const fd = new FormData();
    form.fotos.forEach((file) => fd.append("fotos", file));
    const result = await crearSolicitudAyuda(
      {
        categorias: form.categorias,
        detalle: form.detalle,
        adultos: form.adultos,
        ninos: form.ninos,
        bebes: form.bebes,
        adultosMayores: form.adultosMayores,
        discapacidad: form.discapacidad,
        observaciones: form.observaciones,
        barrio: form.barrio,
        sector: form.sector,
        direccion: form.direccion,
        referencia: form.referencia,
        gps: form.gps,
        nombre: form.nombre,
        celular: form.celular,
        whatsapp: form.whatsappDistinto ? form.whatsapp : form.celular,
        correo: form.correo,
        consentimiento: form.consentimiento,
      },
      fd
    );
    setEnviando(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setTracking(result.data.tracking);
    setEnviado(true);
  }

  function anterior() {
    setPaso((p) => Math.max(1, p - 1));
  }

  if (enviado) {
    return <PantallaConfirmacion tracking={tracking} />;
  }

  return (
    <div className="mx-auto max-w-xl px-4 pb-32 pt-6 md:pb-16">
      <ProgresoPasos paso={paso} total={TOTAL_PASOS} />

      <AnimatePresence mode="wait">
        <motion.div
          key={paso}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.35, ease: easeOut }}
          className="mt-6"
        >
          {paso === 1 && (
            <div>
              <h1 className="text-2xl font-bold text-sm-ink md:text-3xl">
                ¿Qué necesitas?
              </h1>
              <p className="mt-2 text-sm-inksoft">
                Puedes elegir varias opciones.
              </p>
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {opciones.map((op) => {
                  const activo = form.categorias.includes(op.slug);
                  const Icon = getIcon(op.icono);
                  return (
                    <button
                      key={op.slug}
                      type="button"
                      onClick={() => toggleCategoria(op.slug)}
                      className={cn(
                        "flex flex-col items-center gap-2 rounded-2xl border-2 px-3 py-4 text-center text-sm font-medium transition-colors",
                        activo
                          ? "border-sm-red bg-sm-red/[0.06] text-sm-red"
                          : "border-sm-border bg-sm-white text-sm-ink hover:border-sm-terracota"
                      )}
                    >
                      <Icon className="h-6 w-6" />
                      {op.label}
                      {activo && <Check className="h-3.5 w-3.5" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {paso === 2 && (
            <div>
              <h1 className="text-2xl font-bold text-sm-ink md:text-3xl">
                Cuéntanos brevemente qué necesitas.
              </h1>
              <textarea
                value={form.detalle}
                onChange={(e) => actualizar("detalle", e.target.value)}
                rows={4}
                placeholder="Ej: Somos una familia de 4 personas, necesitamos pañales talla M y alimentos no perecederos."
                className="mt-4 w-full rounded-2xl border border-sm-border bg-sm-white p-4 text-sm text-sm-ink placeholder:text-sm-inksoft focus:border-sm-red focus:outline-none"
              />

              <p className="mt-6 text-sm font-semibold text-sm-ink">
                ¿Cuántas personas integran el hogar?
              </p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <CampoNumero label="Adultos" valor={form.adultos} onChange={(v) => actualizar("adultos", v)} />
                <CampoNumero label="Niños" valor={form.ninos} onChange={(v) => actualizar("ninos", v)} />
                <CampoNumero label="Bebés" valor={form.bebes} onChange={(v) => actualizar("bebes", v)} />
                <CampoNumero
                  label="Adultos mayores"
                  valor={form.adultosMayores}
                  onChange={(v) => actualizar("adultosMayores", v)}
                />
              </div>

              <label className="mt-4 flex items-center gap-2 text-sm text-sm-ink">
                <input
                  type="checkbox"
                  checked={form.discapacidad}
                  onChange={(e) => actualizar("discapacidad", e.target.checked)}
                  className="h-4 w-4 accent-sm-red"
                />
                Hay una persona con discapacidad en el hogar (opcional)
              </label>

              <textarea
                value={form.observaciones}
                onChange={(e) => actualizar("observaciones", e.target.value)}
                rows={2}
                placeholder="Observaciones especiales (opcional)"
                className="mt-4 w-full rounded-2xl border border-sm-border bg-sm-white p-4 text-sm text-sm-ink placeholder:text-sm-inksoft focus:border-sm-red focus:outline-none"
              />
            </div>
          )}

          {paso === 3 && (
            <div>
              <h1 className="text-2xl font-bold text-sm-ink md:text-3xl">
                ¿Dónde estás?
              </h1>
              <p className="mt-2 text-sm-inksoft">
                Tu dirección exacta es privada: nunca se muestra públicamente.
              </p>

              <div className="mt-4 space-y-3">
                <Campo label="Barrio o vereda" valor={form.barrio} onChange={(v) => actualizar("barrio", v)} />
                <Campo label="Sector" valor={form.sector} onChange={(v) => actualizar("sector", v)} opcional />
                <Campo
                  label="Dirección exacta (privada)"
                  valor={form.direccion}
                  onChange={(v) => actualizar("direccion", v)}
                />
                <Campo
                  label="Punto de referencia"
                  valor={form.referencia}
                  onChange={(v) => actualizar("referencia", v)}
                  opcional
                />
              </div>

              <button
                type="button"
                onClick={capturarGps}
                className="mt-4 flex items-center gap-2 rounded-full border border-sm-border px-4 py-2.5 text-sm font-medium text-sm-ink hover:border-sm-red"
              >
                <MapPin className="h-4 w-4 text-sm-red" />
                {buscandoGps
                  ? "Buscando ubicación..."
                  : form.gps
                  ? "Ubicación GPS capturada"
                  : "Añadir mi ubicación GPS (opcional)"}
              </button>
            </div>
          )}

          {paso === 4 && (
            <div>
              <h1 className="text-2xl font-bold text-sm-ink md:text-3xl">
                Datos de contacto
              </h1>

              <div className="mt-4 space-y-3">
                <Campo label="Nombre" valor={form.nombre} onChange={(v) => actualizar("nombre", v)} />
                <Campo label="Celular" valor={form.celular} onChange={(v) => actualizar("celular", v)} tipo="tel" />

                <label className="flex items-center gap-2 text-sm text-sm-ink">
                  <input
                    type="checkbox"
                    checked={form.whatsappDistinto}
                    onChange={(e) => actualizar("whatsappDistinto", e.target.checked)}
                    className="h-4 w-4 accent-sm-red"
                  />
                  Mi WhatsApp es diferente al celular
                </label>
                {form.whatsappDistinto && (
                  <Campo label="WhatsApp" valor={form.whatsapp} onChange={(v) => actualizar("whatsapp", v)} tipo="tel" />
                )}

                <Campo label="Correo (opcional)" valor={form.correo} onChange={(v) => actualizar("correo", v)} opcional />
              </div>

              <label className="mt-5 flex items-start gap-2 text-sm text-sm-ink">
                <input
                  type="checkbox"
                  checked={form.consentimiento}
                  onChange={(e) => actualizar("consentimiento", e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-sm-red"
                />
                Autorizo el tratamiento de mis datos personales para que Somos
                Manizales pueda canalizar mi solicitud hacia la red de apoyo.
              </label>
            </div>
          )}

          {paso === 5 && (
            <div>
              <h1 className="text-2xl font-bold text-sm-ink md:text-3xl">
                Fotografías (opcional)
              </h1>
              <p className="mt-2 text-sm-inksoft">
                Ayudan a verificar la situación. No se publican automáticamente.
              </p>

              <div className="mt-4 grid grid-cols-4 gap-3">
                {form.previews.map((src, i) => (
                  <div key={src} className="relative aspect-square overflow-hidden rounded-xl border border-sm-border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => quitarFoto(i)}
                      className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {form.fotos.length < 4 && (
                  <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-sm-border text-sm-inksoft hover:border-sm-red">
                    <Camera className="h-5 w-5" />
                    <span className="text-[11px]">Agregar</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      capture="environment"
                      className="hidden"
                      onChange={(e) => manejarFotos(e.target.files)}
                    />
                  </label>
                )}
              </div>

              <div className="mt-8 rounded-2xl border border-sm-border bg-sm-cream p-5 text-sm text-sm-inksoft">
                <p className="font-semibold text-sm-ink">Revisa antes de enviar</p>
                <p className="mt-1">
                  Necesidades: {form.categorias.join(", ") || "—"}
                </p>
                <p>Barrio: {form.barrio || "—"}</p>
                <p>Contacto: {form.nombre || "—"} · {form.celular || "—"}</p>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="fixed inset-x-0 bottom-16 z-30 border-t border-sm-border bg-sm-white/95 px-4 py-3 backdrop-blur md:static md:mt-8 md:border-0 md:bg-transparent md:p-0">
        {error && (
          <p className="mx-auto mb-2 max-w-xl text-sm text-sm-critical">{error}</p>
        )}
        <div className="mx-auto flex max-w-xl items-center gap-3">
          {paso > 1 && (
            <button
              type="button"
              onClick={anterior}
              className="flex items-center gap-1 rounded-full border border-sm-border px-4 py-3 text-sm font-semibold text-sm-ink"
            >
              <ArrowLeft className="h-4 w-4" />
              Atrás
            </button>
          )}
          <button
            type="button"
            disabled={!puedeAvanzar || enviando}
            onClick={siguiente}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-white transition-colors",
              puedeAvanzar && !enviando ? "bg-sm-red hover:bg-sm-red-hover" : "cursor-not-allowed bg-sm-inksoft/40"
            )}
          >
            {paso < TOTAL_PASOS ? "Siguiente" : enviando ? "Enviando..." : "Enviar solicitud"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function ProgresoPasos({ paso, total }: { paso: number; total: number }) {
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={cn(
            "h-1.5 flex-1 rounded-full transition-colors",
            i < paso ? "bg-sm-red" : "bg-sm-border"
          )}
        />
      ))}
    </div>
  );
}

function Campo({
  label,
  valor,
  onChange,
  opcional = false,
  tipo = "text",
}: {
  label: string;
  valor: string;
  onChange: (v: string) => void;
  opcional?: boolean;
  tipo?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-sm-inksoft">
        {label} {opcional && <span className="font-normal">(opcional)</span>}
      </span>
      <input
        type={tipo}
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-sm-border bg-sm-white px-4 py-3 text-sm text-sm-ink focus:border-sm-red focus:outline-none"
      />
    </label>
  );
}

function CampoNumero({
  label,
  valor,
  onChange,
}: {
  label: string;
  valor: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-sm-inksoft">{label}</span>
      <input
        type="number"
        min={0}
        inputMode="numeric"
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-sm-border bg-sm-white px-4 py-3 text-sm text-sm-ink focus:border-sm-red focus:outline-none"
      />
    </label>
  );
}

function PantallaConfirmacion({ tracking }: { tracking: string }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center">
      <motion.div
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: [0.8, 1.12, 1], opacity: 1 }}
        transition={{ duration: 0.5, ease: easeOut }}
      >
        <Heart className="h-12 w-12 fill-sm-red text-sm-red" />
      </motion.div>

      <h1 className="mt-5 text-2xl font-bold text-sm-ink md:text-3xl">
        Recibimos tu solicitud.
      </h1>
      <p className="mt-3 text-sm-inksoft">Tu número de seguimiento es:</p>
      <p className="mt-1 font-serif text-3xl italic text-gradient-brand">{tracking}</p>
      <p className="mt-4 text-sm text-sm-inksoft">
        Nuestro equipo revisará la información para poder canalizar la ayuda
        correctamente.
      </p>

      <Link
        href="/consulta"
        className="mt-8 rounded-full bg-sm-red px-6 py-3 text-sm font-semibold text-white hover:bg-sm-red-hover"
      >
        Consultar mi solicitud
      </Link>
      <Link href="/" className="mt-3 text-sm text-sm-inksoft underline">
        Volver al inicio
      </Link>
    </div>
  );
}
