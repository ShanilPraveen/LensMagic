"use client";

import Link from "next/link";
import { ArrowUpRight, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const links = [
  { href: "/", label: "Home" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About" },
  { href: "/about#contact", label: "Get in touch" },
];

export function Wordmark() {
  return <Link href="/" aria-label="LensMajic home" className="brand">Lens<em>Majic</em><span>.</span></Link>;
}

export function Navigation() {
  const path = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const sync = () => header.current?.classList.toggle("scrolled", window.scrollY > 32);
    const desktop = matchMedia("(min-width: 761px)");
    const close = () => menu.current?.close();
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    desktop.addEventListener("change", close);
    window.addEventListener("popstate", close);
    return () => {
      window.removeEventListener("scroll", sync);
      desktop.removeEventListener("change", close);
      window.removeEventListener("popstate", close);
    };
  }, []);

  const items = links.map(({ href, label }) => (
    <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
      onClick={() => menu.current?.close()}>
      {label}{href.includes("#") && <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden />}
    </Link>
  ));

  return (
    <header ref={header} className="masthead">
      <div className="gutter flex items-center justify-between">
        <Wordmark />
        <nav className="links" aria-label="Main">{items}</nav>
        <button className="menu-button" aria-label="Open menu" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
          <span /><span />
        </button>
      </div>
      <dialog ref={menu} className="menu" aria-label="Main menu">
        <button className="round close" aria-label="Close menu" onClick={() => menu.current?.close()}><X /></button>
        <nav aria-label="Mobile">{items}</nav>
      </dialog>
    </header>
  );
}
