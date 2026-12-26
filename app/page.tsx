import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Contact } from "./contact";
import { Gallery } from "./gallery";
import { cover, intro, photoSrc, selected } from "./photos";
import { Story } from "./story";
import { CoverControl, Viewer } from "./viewer";

export default function Home() {
  return (
    <Viewer>
      <section className="hero" aria-labelledby="home-title">
        <div className="hero-image">
          <Image src={photoSrc(cover)} alt={cover.alt} style={{ objectPosition: cover.focalPoint }}
            fill sizes="(max-width: 760px) max(100vw, 106svh), max(128vw, 134svh)" preload />
        </div>
        <div className="hero-copy">
          <p className="kicker">The world through my lens</p>
          <h1 id="home-title">In the quiet<br /><em>of a moment.</em></h1>
          <p>See the extraordinary in the ordinary.</p>
        </div>
        <div className="hero-bar gutter flex items-center justify-between">
          <a className="explore" href="#introduction">
            <span className="round"><ArrowDown size={19} aria-hidden /></span>
            Scroll to explore
          </a>
          <CoverControl />
        </div>
      </section>

      <section id="introduction" className="spread intro inner">
        <div className="spread-heading">
          <p className="kicker">Behind the lens</p>
          <h2>There’s more to see when we <em>slow down.</em></h2>
        </div>
        <figure className="intro-print">
          <Image src={photoSrc(intro)} alt={intro.alt} fill sizes="(max-width: 760px) 92vw, 42vw" />
        </figure>
        <p className="prose">Photography is my way of pausing, observing and preserving the little things that often go unnoticed. Through LensMajic, I share the moments, details and perspectives that inspire me to look at the world differently.</p>
      </section>

      <Story />

      <section className="selection inner">
        <header>
          <h2>Selected <em>frames.</em></h2>
          <p>A few moments that stayed with me.</p>
        </header>
        <Gallery items={selected} featured />
        <div className="text-center">
          <Link className="action" href="/gallery">Explore the full gallery <ArrowUpRight aria-hidden /></Link>
        </div>
      </section>
      <Contact home />
    </Viewer>
  );
}
