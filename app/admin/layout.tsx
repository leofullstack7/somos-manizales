"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  Gift,
  Tags,
  MapPin,
  HandHeart,
  Settings,
  Search,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { AdminLogout } from "@/components/admin/logout-button";

const nav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin", label: "Solicitudes", icon: ClipboardList },
  { href: "/admin", label: "Donaciones", icon: Gift },
  { href: "/admin", label: "Categorías", icon: Tags },
  { href: "/admin", label: "Puntos de acopio", icon: MapPin },
  { href: "/admin", label: "Aliados", icon: HandHeart },
  { href: "/admin", label: "Configuración", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin/login")) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-sm-cream md:flex">
      <aside className="hidden w-64 shrink-0 border-r border-sm-border bg-sm-white md:block">
        <div className="p-5">
          <Logo className="text-lg" />
          <p className="mt-0.5 text-xs font-semibold uppercase tracking-wide text-sm-inksoft">
            Panel administrativo
          </p>
        </div>
        <nav className="space-y-0.5 px-3">
          {nav.map((item, i) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label + i}
                href={item.href}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-sm-ink/80 transition-colors hover:bg-sm-cream hover:text-sm-red"
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="flex-1">
        <header className="flex items-center justify-between border-b border-sm-border bg-sm-white px-5 py-4 md:px-8">
          <div className="flex items-center gap-2 rounded-full border border-sm-border px-3 py-2 text-sm text-sm-inksoft md:w-80">
            <Search className="h-4 w-4" />
            <span>Buscar SM-000000, teléfono, nombre...</span>
          </div>
          <AdminLogout />
        </header>
        <main className="p-5 md:p-8">{children}</main>
      </div>
    </div>
  );
}
