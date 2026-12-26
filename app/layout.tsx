import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "./globals.css";
import { Navigation, Wordmark } from "./navigation";

export const metadata: Metadata = {
  title: { default: "LensMajic — A World Through My Lens", template: "%s — LensMajic" },
  description: "A personal photography collection by Shanil Praveen, exploring the quiet beauty of nature, light and everyday moments.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <Navigation />
        <main id="main">{children}</main>
        <footer className="gutter flex flex-wrap items-center justify-between gap-5">
          <Wordmark />
          <p>Photography by Shanil Praveen</p>
        </footer>
      </body>
    </html>
  );
}
