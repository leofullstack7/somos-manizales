import type { Metadata } from "next";
import { AportarFlow } from "@/components/aportar/aportar-flow";
import { getCategorias } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Quiero aportar | Somos Manizales",
};

export const dynamic = "force-dynamic";

export default async function QuieroAportarPage({
  searchParams,
}: {
  searchParams: { categoria?: string };
}) {
  const categorias = await getCategorias();
  return (
    <AportarFlow
      categoriaInicial={searchParams?.categoria}
      categorias={categorias}
    />
  );
}
