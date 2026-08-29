"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { HeartHandshake, HandCoins, Plane } from "lucide-react";
import { Logo } from "@/components/logo";

const easeOut = [0.16, 1, 0.3, 1] as const;

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.1, delayChildren: 0.05 },
  },
};

const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: easeOut } },
};

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-sm-white">
      {/* Atmósfera fotográfica full-bleed (móvil y desktop) */}
      <div className="pointer-events-none absolute inset-0">
        <Image
          src="/images/hero-manizales.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_35%] opacity-[0.14] md:opacity-[0.18]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-sm-white via-sm-white/85 to-sm-white" />
      </div>

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 pb-16 pt-10 md:grid-cols-[1.15fr_0.85fr] md:px-8 md:pb-24 md:pt-16">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="relative z-10"
        >
          <motion.div variants={item}>
            <Logo className="text-3xl md:text-5xl" />
          </motion.div>

          <motion.h1
            variants={item}
            className="mt-4 max-w-xl text-2xl font-bold leading-tight text-sm-ink md:text-4xl"
          >
            Cuando Manizales nos necesita, respondemos juntos.
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-4 max-w-md text-base text-sm-inksoft md:text-lg"
          >
            Una red para conectar a quienes necesitan ayuda con quienes pueden
            brindarla.
          </motion.p>

          <motion.div variants={item} className="mt-8 grid gap-3 sm:grid-cols-2">
            <Link
              href="/necesito-ayuda"
              className="group flex items-center justify-between gap-3 rounded-3xl bg-sm-red px-6 py-5 text-white shadow-soft transition-transform hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
            >
              <span className="text-lg font-bold leading-snug">
                Necesito
                <br />
                ayuda
              </span>
              <HeartHandshake className="h-7 w-7 shrink-0 opacity-90 transition-transform group-hover:scale-110" />
            </Link>

            <Link
              href="/quiero-aportar"
              className="group flex -rotate-1 items-center justify-between gap-3 rounded-3xl border-2 border-sm-red bg-sm-white px-6 py-5 text-sm-red shadow-soft transition-transform hover:-translate-y-0.5 hover:rotate-0 active:translate-y-0 active:scale-[0.98]"
            >
              <span className="text-lg font-bold leading-snug">
                Quiero
                <br />
                aportar
              </span>
              <HandCoins className="h-7 w-7 shrink-0 transition-transform group-hover:scale-110" />
            </Link>
          </motion.div>

          <motion.div variants={item} className="mt-3">
            <Link
              href="/fuera-de-manizales"
              className="flex items-center gap-3 rounded-2xl bg-sm-cream/90 px-5 py-4 text-sm-ink backdrop-blur-sm transition-colors hover:bg-sm-cream2"
            >
              <Plane className="h-5 w-5 shrink-0 text-sm-terracota" />
              <span className="text-sm">
                <span className="block font-semibold">Estoy fuera de Manizales</span>
                <span className="text-sm-inksoft">También quiero ayudar</span>
              </span>
            </Link>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: easeOut, delay: 0.15 }}
          className="relative mx-auto aspect-[4/3] w-full max-w-md overflow-hidden rounded-[2rem] shadow-soft md:aspect-square md:max-w-sm"
        >
          <Image
            src="/images/hero-manizales.jpg"
            alt="Vista de Manizales con el Nevado del Ruiz al fondo"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 420px"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-sm-red/25 via-transparent to-sm-terracota/10" />
        </motion.div>
      </div>
    </section>
  );
}
