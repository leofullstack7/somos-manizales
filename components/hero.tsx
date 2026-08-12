"use client";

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
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 pb-16 pt-10 md:grid-cols-[1.15fr_0.85fr] md:px-8 md:pb-24 md:pt-16">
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
              className="flex items-center gap-3 rounded-2xl bg-sm-cream px-5 py-4 text-sm-ink transition-colors hover:bg-sm-cream2"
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
          className="relative mx-auto hidden aspect-square w-full max-w-sm items-center justify-center md:flex"
        >
          <MountainGlyph />
        </motion.div>
      </div>
    </section>
  );
}

function MountainGlyph() {
  return (
    <svg
      viewBox="0 0 400 400"
      className="h-full w-full"
      role="img"
      aria-label="Cordillera de Manizales, ilustración de marca"
    >
      <defs>
        <linearGradient id="hero-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7A1E2E" />
          <stop offset="100%" stopColor="#D9694A" />
        </linearGradient>
      </defs>
      <circle cx="200" cy="200" r="180" fill="#F5EFE5" />
      <path
        d="M20 260 L90 170 L140 220 L200 120 L260 210 L310 160 L380 260 Z"
        fill="url(#hero-grad)"
        opacity="0.9"
      />
      <path
        d="M20 300 L110 210 L170 260 L230 175 L290 250 L380 300 Z"
        fill="#3A332E"
        opacity="0.08"
      />
    </svg>
  );
}
