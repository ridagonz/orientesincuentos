import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SITE_URL } from "@/lib/env";
import "./globals.css";

const titular = localFont({
  src: "./fonts/asap-latin-wdth-normal.woff2",
  weight: "100 900", variable: "--font-titular", display: "swap",
  declarations: [{ prop: "font-stretch", value: "75% 125%" }],
});
const cursiva = localFont({
  src: "./fonts/asap-latin-wdth-italic.woff2", style: "italic",
  weight: "100 900", variable: "--font-cursiva", display: "swap", preload: false,
  declarations: [{ prop: "font-stretch", value: "75% 125%" }],
});

export const metadata: Metadata = { metadataBase: new URL(SITE_URL) };
export const viewport: Viewport = { themeColor: "#c4471a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CO" className={`${titular.variable} ${cursiva.variable}`}>
      <body>{children}</body>
    </html>
  );
}
