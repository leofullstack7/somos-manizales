import {
  Soup,
  Baby,
  Droplets,
  BedDouble,
  Shirt,
  HeartPulse,
  Home,
  HeartHandshake,
  MapPin,
  Search,
  PawPrint,
  Menu,
  Building2,
  Truck,
  Users,
  DollarSign,
  Package,
  Building,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export const iconMap: Record<string, LucideIcon> = {
  Soup,
  Baby,
  Droplets,
  BedDouble,
  Shirt,
  HeartPulse,
  Home,
  HeartHandshake,
  MapPin,
  Search,
  PawPrint,
  Menu,
  Building2,
  Truck,
  Users,
  DollarSign,
  Package,
  Building,
  Sparkles,
};

export function getIcon(nombre: string): LucideIcon {
  return iconMap[nombre] ?? Sparkles;
}
