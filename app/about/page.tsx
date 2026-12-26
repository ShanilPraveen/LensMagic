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
          <h1>Hi, I’m <em>Shanil.</em></h1>
          <p className="lede">A curious observer, nature enthusiast and someone who finds joy in capturing the world through a lens.</p>
        </div>
        <figure>
          <div className="portrait">
            <Image src={photoSrc(portrait)} alt={portrait.alt} width={portrait.width} height={portrait.height}
              sizes="(max-width: 760px) 92vw, 40vw" preload />
          </div>
        </figure>
        <div className="prose">
          <p>I take most of my photographs with my phone. I like having a camera in my pocket when the light changes, whether I’m looking out over the hills or stopping to see the rain on a flower.</p>
          <p>Nature is what draws me outside, but I’m just as curious about the curve of a railway line, the face of a clock tower or the way a familiar object catches the light.</p>
          <p>LensMajic is where I keep the moments I want to revisit and share them with people who love photography too.</p>
        </div>
      </article>
      <Contact />
    </>
  );
}
