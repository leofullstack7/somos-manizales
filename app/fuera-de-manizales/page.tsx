import type { Metadata } from "next";
import { FueraFlow } from "@/components/fuera/fuera-flow";
import { getCategorias } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Fuera de Manizales | Somos Manizales",
};

export const dynamic = "force-dynamic";

export default async function FueraDeManizalesPage() {
  const categorias = await getCategorias();
  return <FueraFlow categorias={categorias} />;
}
