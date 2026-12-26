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
            <Image src={photoSrc(portrait)} alt={portrait.alt} fill sizes="(max-width: 760px) 165vw, 76vw" preload />
          </div>
          {portrait.sample && <figcaption>Portrait placeholder · Sample photograph</figcaption>}
        </figure>
        <div className="prose">
          <p>I’m a photography enthusiast who finds joy in observing the world and capturing moments that might otherwise go unnoticed. I’m particularly drawn to nature, its quiet beauty, intricate details and ever-changing landscapes.</p>
          <p>For me, photography is about more than taking pictures. It’s about discovering new perspectives, experimenting with light and composition, and appreciating the extraordinary in everyday surroundings.</p>
          <p>LensMajic is my personal space to share these discoveries, experiment creatively and connect with people who share an appreciation for photography.</p>
        </div>
      </article>
      <Contact />
    </>
  );
}
