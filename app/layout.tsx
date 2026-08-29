import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { PublicChrome } from "@/components/public-chrome";

const logoFont = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["italic", "normal"],
  variable: "--font-logo",
  display: "swap",
});

const bodyFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  title: "Somos Manizales | Una ciudad ayudando a una ciudad",
  description:
    "Una red para conectar a quienes necesitan ayuda en Manizales con quienes pueden brindarla.",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
  },
  openGraph: {
    title: "Somos Manizales",
    description: "Cuando uno nos necesita, somos todos.",
    locale: "es_CO",
    type: "website",
    images: [
      {
        url: "/images/manizales-panorama.jpg",
        width: 1920,
        height: 1440,
        alt: "Panorámica de Manizales",
      },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#7A1E2E",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body
        className={`${logoFont.variable} ${bodyFont.variable} font-sans bg-sm-white text-sm-ink antialiased`}
      >
        <PublicChrome>{children}</PublicChrome>
      </body>
    </html>
  );
}
