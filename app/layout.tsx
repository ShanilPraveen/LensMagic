import type { Metadata } from "next";
import Link from "next/link";
import { Aperture, ArrowUpRight } from "lucide-react";
import "@fontsource-variable/manrope/latin.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "./globals.css";
import { email } from "./photos";
import { Navigation } from "./navigation";

export const metadata: Metadata = {
  title: { default: "LensMajic — Photography", template: "%s — LensMajic" },
  description: "A personal photography archive of the natural world, the places we build, and studies in light.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <header className="site-header shell flex items-center justify-between">
          <Link href="/" className="brand inline-flex items-center" aria-label="LensMajic home"><Aperture aria-hidden="true" />Lens<span>Majic</span></Link>
          <Navigation />
        </header>
        <main id="main">{children}</main>
        <footer className="site-footer shell flex flex-wrap items-center justify-between">
          <Link href="/" className="brand inline-flex items-center"><Aperture aria-hidden="true" />Lens<span>Majic</span></Link>
          <p> A personal photography journal</p>
          <a className="text-link" href={`mailto:${email}`}>Say hello <ArrowUpRight aria-hidden="true" /></a>
        </footer>
      </body>
    </html>
  );
}
