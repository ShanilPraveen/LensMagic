import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { Gallery } from "./gallery";
import { Story } from "./story";
import { photos, photoSrc } from "./photos";

export default function Home() {
  const hero = photos[1];

  return (
    <>
      <section className="hero shell" aria-labelledby="home-title">
        <div className="hero-stage">
          <div className="hero-media">
            <Image src={photoSrc(hero)} alt={hero.alt} fill sizes="(max-width: 700px) 100vw, 65vw" preload />
          </div>
          <div className="hero-copy">
            <p className="eyebrow"><span /> A photography journal</p>
            <h1 id="home-title">The quiet<br /><em>in between.</em></h1>
            <p className="hero-lede">A personal collection of wild places, built spaces, and the details worth a second look.</p>
            <Link href="/work" className="solid-link">Explore the photographs <ArrowUpRight size={17} aria-hidden="true" /></Link>
          </div>
          <div className="hero-caption">
            <span className="frame-marker" aria-hidden="true" />
            <span><span className="hero-caption-label">Selected photograph</span><br />{hero.title}</span>
          </div>
        </div>
        <div className="hero-bar flex items-center justify-between">
          <a href="#field-notes" className="scroll-link"><ArrowDown size={15} aria-hidden="true" /> Scroll to the photo story</a>
          <span>Nature · Wildlife · Architecture · Product</span>
        </div>
      </section>

      <section className="shell story-section" id="field-notes" aria-labelledby="story-title">
        <div className="section-heading flex flex-wrap items-end justify-between">
          <div><p className="eyebrow"><span /> Photo story</p><h2 id="story-title">From ridge <em>to petal.</em></h2></div>
          <Link className="text-link" href="/series/ridge-to-petal">View series <ArrowUpRight aria-hidden="true" /></Link>
        </div>
        <Story />
      </section>

      <section className="shell selected-section" aria-labelledby="selected-title">
        <div className="section-heading flex flex-wrap items-end justify-between">
          <h2 id="selected-title">Selected <em>frames.</em></h2>
          <Link className="text-link" href="/work">All photographs <ArrowUpRight aria-hidden="true" /></Link>
        </div>
        <Gallery items={[photos[3], photos[2], photos[4]]} />
      </section>

      <section className="shell home-contact">
        <h2>Something <em>caught your eye?</em></h2>
        <Link href="/contact" className="text-link">Get in touch <ArrowRight aria-hidden="true" /></Link>
      </section>
    </>
  );
}
