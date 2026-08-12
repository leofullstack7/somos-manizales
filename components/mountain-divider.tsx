import { cn } from "@/lib/utils";

export function MountainDivider({
  className,
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "section-divider-mountains h-14 w-full bg-sm-cream md:h-20",
        flip && "rotate-180",
        className
      )}
    />
  );
}
