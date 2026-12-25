import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { email } from "../photos";

export const metadata: Metadata = { title: "Contact" };

export default function Contact() {
  return (
    <div className="shell interior">
      <header className="interior-header">
        <p className="eyebrow"><span /> Contact</p>
        <h1>Say <em>hello.</em></h1>
        <p className="page-copy">If a photograph caught your eye, you have a question about the work, or you’d just like to say hello, send me an email.</p>
        <a className="solid-link" href={`mailto:${email}`}>{email}<ArrowUpRight size={17} aria-hidden="true" /></a>
      </header>
    </div>
  );
}
