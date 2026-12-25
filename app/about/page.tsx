import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { featured, photoSrc } from "../photos";

export const metadata: Metadata = { title: "About" };

export default function About() {
  const photo = featured.about;
  return (
    <div className="shell interior about-layout">
      <header className="interior-header">
        <p className="eyebrow"><span /> About LensMajic</p>
        <h1>Behind <em>the lens.</em></h1>
        <p className="page-copy">LensMajic is my personal photography journal. I’m drawn to the natural world, from landscapes and wildlife to small details that are easy to pass by.</p>
        <p className="page-copy">I also photograph buildings, the spaces around them, and the occasional product. This is where I share the frames I keep coming back to.</p>
        <Link className="solid-link" href="/contact">Get in touch <ArrowUpRight size={17} aria-hidden="true" /></Link>
      </header>
      <figure className="about-image"><Image src={photoSrc(photo)} alt={photo.alt} fill sizes="(max-width: 700px) 90vw, 45vw" /></figure>
    </div>
  );
}
