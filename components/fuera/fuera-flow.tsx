"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DollarSign, ShoppingBag, PackageSearch, MapPinned, Building2, ArrowLeft, Plane } from "lucide-react";
import { cn } from "@/lib/utils";
import { EnvioFisicoForm } from "./envio-fisico-form";
import { CampanaForm } from "./campana-form";
import { ContactForm } from "@/components/aportar/contact-form";
import type { CategoriaNecesidad } from "@/lib/types";

const easeOut = [0.16, 1, 0.3, 1] as const;

const OPCIONES = [
  { slug: "dinero", label: "Donar dinero", icon: DollarSign },
  { slug: "comprar", label: "Comprar en Manizales", icon: ShoppingBag },
  { slug: "envio", label: "Enviar una donación física", icon: PackageSearch },
  { slug: "campana", label: "Crear campaña en mi ciudad", icon: MapPinned },
  { slug: "empresa", label: "Soy una empresa", icon: Building2 },
] as const;

export function FueraFlow({ categorias }: { categorias: CategoriaNecesidad[] }) {
  const [origen, setOrigen] = useState({ ciudad: "", pais: "" });
  const [confirmado, setConfirmado] = useState(false);
  const [seleccion, setSeleccion] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 md:py-14">
      <div className="flex items-center gap-2 text-sm-terracota">
        <Plane className="h-5 w-5" />
        <span className="text-xs font-semibold uppercase tracking-wide">Fuera de Manizales</span>
      </div>
      <h1 className="mt-2 text-2xl font-bold text-sm-ink md:text-3xl">
        Aunque estés lejos, también puedes estar cerca.
      </h1>
      <p className="mt-2 text-sm-inksoft">
        Desde cualquier ciudad puedes ayudar a Manizales.
      </p>

      {!confirmado ? (
        <motion.form
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: easeOut }}
          onSubmit={(e) => {
            e.preventDefault();
            setConfirmado(true);
          }}
          className="mt-8 rounded-3xl border border-sm-border bg-sm-white p-6 shadow-card md:p-8"
        >
          <p className="font-semibold text-sm-ink">¿Desde dónde quieres ayudar?</p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              required
              placeholder="Ciudad"
              value={origen.ciudad}
              onChange={(e) => setOrigen((o) => ({ ...o, ciudad: e.target.value }))}
              className="w-full rounded-xl border border-sm-border px-4 py-3 text-sm focus:border-sm-red focus:outline-none"
            />
            <input
              required
              placeholder="País"
              value={origen.pais}
              onChange={(e) => setOrigen((o) => ({ ...o, pais: e.target.value }))}
              className="w-full rounded-xl border border-sm-border px-4 py-3 text-sm focus:border-sm-red focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="mt-5 w-full rounded-full bg-sm-red px-5 py-3 text-sm font-bold text-white hover:bg-sm-red-hover"
          >
            Continuar
          </button>
        </motion.form>
      ) : (
        <AnimatePresence mode="wait">
          {!seleccion ? (
            <motion.div
              key="grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, ease: easeOut }}
              className="mt-8"
            >
              <p className="mb-3 text-sm text-sm-inksoft">
                Ayudando desde {origen.ciudad}, {origen.pais}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {OPCIONES.map((op, i) => {
                  const Icon = op.icon;
                  return (
                    <motion.button
                      key={op.slug}
                      type="button"
                      onClick={() => setSeleccion(op.slug)}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, ease: easeOut, delay: i * 0.05 }}
                      className={cn(
                        "flex items-center gap-3 rounded-2xl border border-sm-border bg-sm-white p-5 text-left shadow-card transition-transform hover:-translate-y-0.5 hover:border-sm-red",
                        op.slug === "comprar" && "sm:col-span-2 bg-sm-terracota/[0.05]"
                      )}
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sm-terracota-soft">
                        <Icon className="h-5 w-5 text-sm-red" />
                      </span>
                      <span>
                        <span className="block font-semibold text-sm-ink">{op.label}</span>
                        {op.slug === "comprar" && (
                          <span className="text-xs text-sm-inksoft">
                            Evita costos de envío: compra directo en Manizales
                          </span>
                        )}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="detalle"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.35, ease: easeOut }}
              className="mt-8"
            >
              <button
                type="button"
                onClick={() => setSeleccion(null)}
                className="mb-4 flex items-center gap-1 text-sm font-semibold text-sm-inksoft hover:text-sm-red"
              >
                <ArrowLeft className="h-4 w-4" />
                Elegir otra opción
              </button>

              {seleccion === "dinero" && (
                <div className="rounded-3xl border border-sm-border bg-sm-white p-6 shadow-card md:p-8">
                  <h3 className="text-lg font-bold text-sm-ink">Donar dinero</h3>
                  <p className="mt-2 text-sm text-sm-inksoft">
                    Los canales oficiales serán configurados por el
                    administrador. Ningún canal se muestra aquí hasta
                    confirmarse.
                  </p>
                </div>
              )}

              {seleccion === "comprar" && (
                <div className="rounded-3xl border border-sm-border bg-sm-white p-6 shadow-card md:p-8">
                  <h3 className="text-lg font-bold text-sm-ink">Comprar en Manizales</h3>
                  <p className="mt-1 text-sm text-sm-inksoft">
                    En vez de enviar mercancía desde tu ciudad, compra un kit
                    que un comercio aliado prepara directamente en Manizales.
                    (Módulo desactivado hasta confirmar comercios aliados y
                    pasarela de pago.)
                  </p>
                  <ul className="mt-4 space-y-2">
                    {categorias.slice(0, 3).map((c) => (
                      <li
                        key={c.slug}
                        className="flex items-center justify-between rounded-xl border border-dashed border-sm-border px-4 py-3 text-sm text-sm-inksoft"
                      >
                        <span>Kit de {c.nombre.toLowerCase()}</span>
                        <span>Precio por definir</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {seleccion === "envio" && <EnvioFisicoForm />}
              {seleccion === "campana" && <CampanaForm categorias={categorias} />}
              {seleccion === "empresa" && (
                <ContactForm
                  tipo="empresa-fuera"
                  titulo="Soy una empresa"
                  descripcion="Cuéntanos qué recursos puedes ofrecer desde tu ciudad: transporte, alimentos, maquinaria, bodegas, dinero, personal u otros."
                  campoExtraLabel="¿Qué recursos puedes ofrecer?"
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
