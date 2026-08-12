import type { Metadata } from "next";
import { AidWizard } from "@/components/wizard/aid-wizard";
import { getCategorias } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Necesito ayuda | Somos Manizales",
};

export const dynamic = "force-dynamic";

export default async function NecesitoAyudaPage() {
  const categorias = await getCategorias();
  return <AidWizard categorias={categorias} />;
}
