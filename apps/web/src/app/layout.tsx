import type { Metadata } from "next";

import "@fontsource-variable/inter/index.css";
import "@promociones/ui-kit/styles.css";

import "./globals.css";

import Navigation from "@/components/Navigation";

export const metadata: Metadata = {
  title: "Mercado | Consola de promociones",
  icons: { icon: "/mercado.svg" },
  description: "Administración de promociones y recálculo de precios",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>
        <a href="#contenido" className="skip-link">
          Ir al contenido principal
        </a>

        <Navigation />

        <main id="contenido">{children}</main>
      </body>
    </html>
  );
}
