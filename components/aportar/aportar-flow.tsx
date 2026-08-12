"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Package,
  ShoppingBag,
  DollarSign,
  Truck,
  Users,
  Building2,
  Sparkles,
  ArrowLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ProductDonationForm } from "./product-donation-form";
import { ContactForm } from "./contact-form";
import type { CategoriaNecesidad } from "@/lib/types";

const easeOut = [0.16, 1, 0.3, 1] as const;

// TODO(Supabase): estas opciones deben venir de una tabla administrable
// (equivalente a "métodos de aporte") para que el admin pueda activar,
// desactivar o reordenar sin tocar código.
const OPCIONES = [
  { slug: "productos", label: "Tengo productos para donar", icon: Package },
  { slug: "comprar", label: "Quiero comprar algo que hace falta", icon: ShoppingBag },
  { slug: "dinero", label: "Quiero aportar dinero", icon: DollarSign },
  { slug: "transporte", label: "Tengo transporte", icon: Truck },
  { slug: "voluntario", label: "Quiero ser voluntario", icon: Users },
  { slug: "alojamiento", label: "Puedo ofrecer alojamiento", icon: Building2 },
  { slug: "empresa", label: "Soy una empresa u organización", icon: Building2 },
  { slug: "otro", label: "Otra forma de ayudar", icon: Sparkles },
] as const;

export function AportarFlow({
  categoriaInicial,
  categorias,
}: {
  categoriaInicial?: string;
  categorias: CategoriaNecesidad[];
}) {
  const [seleccion, setSeleccion] = useState<string | null>(
    categoriaInicial ? "productos" : null
  );

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 md:py-14">
      <h1 className="text-2xl font-bold text-sm-ink md:text-3xl">
        ¿Cómo quieres ayudar?
      </h1>
      <p className="mt-2 text-sm-inksoft">
        Elige la forma que mejor se ajuste a lo que puedes ofrecer.
      </p>

      <AnimatePresence mode="wait">
        {!seleccion ? (
          <motion.div
            key="grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: easeOut }}
            className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            {OPCIONES.map((op, i) => {
              const Icon = op.icon;
              return (
                <motion.button
                  key={op.slug}
                  type="button"
                  onClick={() => setSeleccion(op.slug)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: easeOut, delay: i * 0.04 }}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl border border-sm-border bg-sm-white p-5 text-left shadow-card transition-transform hover:-translate-y-0.5 hover:border-sm-red",
                    i === 0 && "sm:col-span-2"
                  )}
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sm-terracota-soft">
                    <Icon className="h-5 w-5 text-sm-red" />
                  </span>
                  <span className="font-semibold text-sm-ink">{op.label}</span>
                </motion.button>
              );
            })}
          </motion.div>
        ) : (
          <motion.div
            key="detalle"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.35, ease: easeOut }}
            className="mt-6"
          >
            <button
              type="button"
              onClick={() => setSeleccion(null)}
              className="mb-4 flex items-center gap-1 text-sm font-semibold text-sm-inksoft hover:text-sm-red"
            >
              <ArrowLeft className="h-4 w-4" />
              Elegir otra forma de ayudar
            </button>

            {seleccion === "productos" && (
              <ProductDonationForm
                categoriaInicial={categoriaInicial}
                categorias={categorias}
              />
            )}

            {seleccion === "comprar" && (
              <div className="rounded-3xl border border-sm-border bg-sm-white p-6 shadow-card md:p-8">
                <h3 className="text-lg font-bold text-sm-ink">
                  Lo que Manizales necesita hoy
                </h3>
                <p className="mt-1 text-sm text-sm-inksoft">
                  Compra directamente lo que hace falta. Próximamente conectado
                  con comercios aliados en Manizales.
                </p>
                <ul className="mt-4 space-y-2">
                  {categorias.map((c) => (
                    <li
                      key={c.slug}
                      className="flex items-center justify-between rounded-xl border border-sm-border px-4 py-3 text-sm"
                    >
                      <span className="font-medium text-sm-ink">{c.nombre}</span>
                      <span className="text-sm-inksoft">
                        Faltan {Math.max((c.necesitamos ?? 0) - (c.tenemos ?? 0), 0)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {seleccion === "dinero" && (
              <div className="rounded-3xl border border-sm-border bg-sm-white p-6 shadow-card md:p-8">
                <h3 className="text-lg font-bold text-sm-ink">Aportar dinero</h3>
                <p className="mt-2 text-sm text-sm-inksoft">
                  Los canales oficiales de donación económica son configurados
                  por el administrador. Ningún canal se muestra aquí hasta
                  confirmarse — evitamos publicar cuentas o enlaces no
                  verificados.
                </p>
                <div className="mt-4 rounded-2xl border border-dashed border-sm-border p-4 text-sm text-sm-inksoft">
                  DEMO — pendiente de configurar en /admin.
                </div>
              </div>
            )}

            {seleccion === "transporte" && (
              <ContactForm
                tipo="transporte"
                titulo="Tengo transporte"
                descripcion="Cuéntanos qué tipo de vehículo tienes y tu disponibilidad."
                campoExtraLabel="Tipo de vehículo y disponibilidad"
              />
            )}
            {seleccion === "voluntario" && (
              <ContactForm
                tipo="voluntario"
                titulo="Quiero ser voluntario"
                descripcion="Cuéntanos en qué te gustaría ayudar y tu disponibilidad."
                campoExtraLabel="¿En qué te gustaría ayudar?"
              />
            )}
            {seleccion === "alojamiento" && (
              <ContactForm
                tipo="alojamiento"
                titulo="Puedo ofrecer alojamiento"
                descripcion="Cuéntanos la capacidad y ubicación del espacio."
                campoExtraLabel="Capacidad y ubicación"
              />
            )}
            {seleccion === "empresa" && (
              <ContactForm
                tipo="empresa"
                titulo="Soy una empresa u organización"
                descripcion="Cuéntanos qué recursos puedes ofrecer: transporte, alimentos, bodegas, personal, tecnología u otros."
                campoExtraLabel="¿Qué recursos puedes ofrecer?"
              />
            )}
            {seleccion === "otro" && (
              <ContactForm
                tipo="otro"
                titulo="Otra forma de ayudar"
                descripcion="Cuéntanos tu idea, la revisaremos con el equipo de coordinación."
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
