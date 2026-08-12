import { AlertBanner } from "@/components/alert-banner";
import { Hero } from "@/components/hero";
import { MountainDivider } from "@/components/mountain-divider";
import { StatsSection } from "@/components/stats-section";
import { NeedsToday } from "@/components/needs-today";
import { ExternalResources } from "@/components/external-resources";
import {
  getAlertas,
  getCategorias,
  getIndicadores,
  getRecursosExternos,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [alertas, indicadores, categorias, recursos] = await Promise.all([
    getAlertas(),
    getIndicadores(),
    getCategorias(),
    getRecursosExternos(),
  ]);

  return (
    <>
      <AlertBanner alertas={alertas} />
      <Hero />
      <MountainDivider />
      <StatsSection indicadores={indicadores} />
      <NeedsToday categorias={categorias} />
      <MountainDivider flip />
      <ExternalResources recursos={recursos} />
    </>
  );
}
