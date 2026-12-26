import type { Metadata } from "next";
import Image from "next/image";
import { portrait, photoSrc } from "../photos";
import { Contact } from "../contact";

export const metadata: Metadata = { title: "About Shanil" };

export default function About() {
  return (
    <>
      <article className="about spread inner">
        <div className="spread-heading">
          <p className="kicker">The person behind the lens</p>
          <h1>Hi, I&apos;m <em>Shanil.</em></h1>
          <p className="lede">I&apos;m a Computer Science and Engineering undergraduate at the University of Moratuwa, with a passion for photography and a curiosity about the world around me. Beyond technology, I enjoy exploring nature and capturing moments that often go unnoticed.</p>
        </div>
        <figure>
          <div className="portrait">
            <Image src={photoSrc(portrait)} alt={portrait.alt} width={portrait.width} height={portrait.height}
              sizes="(max-width: 760px) 92vw, 40vw" preload />
          </div>
        </figure>
        <div className="prose">
          <p>I primarily use my mobile phone for photography, experimenting with light, composition and different perspectives. Capturing a beautiful photograph gives me a great sense of satisfaction, whether it&apos;s a breathtaking landscape, a tiny detail in nature or an everyday object seen from a different angle. I use Adobe Lightroom and Snapseed to refine my photographs and bring my creative vision to life.</p>
          <p>LensMajic is my personal creative space where I share my photographic journey, express my perspective and connect with others who appreciate the beauty of the world through a lens.</p>
        </div>
      </article>
      <Contact />
    </>
  );
}
