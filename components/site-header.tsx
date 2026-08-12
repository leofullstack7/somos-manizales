import Link from "next/link";
import { Logo } from "@/components/logo";

const links = [
  { href: "/necesito-ayuda", label: "Necesito ayuda" },
  { href: "/quiero-aportar", label: "Quiero aportar" },
  { href: "/fuera-de-manizales", label: "Fuera de Manizales" },
  { href: "/puntos-de-acopio", label: "Puntos de recepción" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-sm-border/70 bg-sm-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-8">
        <Link href="/" className="shrink-0">
          <Logo className="text-xl md:text-2xl" />
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-sm-ink/80 transition-colors hover:text-sm-red"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/necesito-ayuda"
          className="hidden rounded-full bg-sm-red px-4 py-2 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-sm-red-hover md:inline-block"
        >
          Necesito ayuda
        </Link>
      </div>
    </header>
  );
}
