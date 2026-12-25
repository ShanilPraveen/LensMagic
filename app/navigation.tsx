"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { usePathname } from "next/navigation";

const links = [
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Navigation() {
  const path = usePathname();
  return (
    <nav className="site-nav flex items-center" aria-label="Main navigation">
      {links.map(({ href, label }) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className={path.startsWith(href + "/") ? "nav-section-active" : undefined}>
          {label}{href === "/contact" && <ArrowUpRight size={13} aria-hidden="true" />}
        </Link>
      ))}
    </nav>
  );
}
