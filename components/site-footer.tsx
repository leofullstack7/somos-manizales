import Link from "next/link";
import { Logo } from "@/components/logo";

export function SiteFooter() {
  return (
    <footer className="hidden border-t border-sm-border bg-sm-cream md:block">
      <div className="mx-auto max-w-6xl px-8 py-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div>
            <Logo className="text-xl" />
            <p className="mt-3 max-w-xs text-sm text-sm-inksoft">
              Una ciudad conectada para cuidar a su gente.
            </p>
          </div>
          <div className="text-sm">
            <p className="mb-3 font-semibold text-sm-ink">Plataforma</p>
            <ul className="space-y-2 text-sm-inksoft">
              <li><Link href="/necesito-ayuda" className="hover:text-sm-red">Necesito ayuda</Link></li>
              <li><Link href="/quiero-aportar" className="hover:text-sm-red">Quiero aportar</Link></li>
              <li><Link href="/fuera-de-manizales" className="hover:text-sm-red">Fuera de Manizales</Link></li>
              <li><Link href="/puntos-de-acopio" className="hover:text-sm-red">Puntos de recepción</Link></li>
            </ul>
          </div>
          <div className="text-sm">
            <p className="mb-3 font-semibold text-sm-ink">Confianza</p>
            <ul className="space-y-2 text-sm-inksoft">
              <li><Link href="/consulta" className="hover:text-sm-red">Consulta tu solicitud</Link></li>
              <li><Link href="#" className="hover:text-sm-red">Política de privacidad</Link></li>
              <li><Link href="#" className="hover:text-sm-red">Tratamiento de datos</Link></li>
            </ul>
          </div>
          <div className="text-sm">
            <p className="mb-3 font-semibold text-sm-ink">Contacto</p>
            <p className="text-sm-inksoft">Canales oficiales — por confirmar (DEMO)</p>
          </div>
        </div>
        <p className="mt-10 max-w-3xl text-xs leading-relaxed text-sm-inksoft">
          Somos Manizales es una herramienta de coordinación. Las emergencias médicas
          o de riesgo vital deben comunicarse directamente a los organismos oficiales
          de emergencia.
        </p>
      </div>
    </footer>
  );
}
