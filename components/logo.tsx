import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "font-serif italic tracking-tight text-gradient-brand select-none",
        className
      )}
    >
      Somos Manizales
    </span>
  );
}
