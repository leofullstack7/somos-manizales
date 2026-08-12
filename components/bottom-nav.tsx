"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, HeartHandshake, HandCoins, MapPin, Search } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Inicio", icon: Home },
  { href: "/necesito-ayuda", label: "Necesito ayuda", icon: HeartHandshake },
  { href: "/quiero-aportar", label: "Aportar", icon: HandCoins },
  { href: "/puntos-de-acopio", label: "Puntos", icon: MapPin },
  { href: "/consulta", label: "Consultar", icon: Search },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-sm-border bg-sm-white/95 backdrop-blur md:hidden">
      <div className="grid grid-cols-5">
        {items.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium"
            >
              <Icon
                className={cn(
                  "h-5 w-5 transition-colors",
                  active ? "text-sm-red" : "text-sm-inksoft"
                )}
                strokeWidth={active ? 2.4 : 2}
              />
              <span className={cn(active ? "text-sm-red" : "text-sm-inksoft")}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
