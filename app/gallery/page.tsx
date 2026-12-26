import type { Metadata } from "next";
import { Gallery } from "../gallery";
import { photos } from "../photos";
import { Viewer } from "../viewer";

export const metadata: Metadata = { title: "The Collection" };

export default function Collection() {
  return (
    <section className="collection inner">
      <header>
        <h1>The <em>collection.</em></h1>
        <p>Fragments of the world, captured one frame at a time.</p>
      </header>
      <Viewer><Gallery items={photos} /></Viewer>
    </section>
  );
}
