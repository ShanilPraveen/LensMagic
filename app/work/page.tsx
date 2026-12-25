import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Gallery } from "../gallery";
import { photos } from "../photos";

export const metadata: Metadata = { title: "Work" };

export default function Work() {
  return (
    <div className="shell interior">
      <header className="interior-header">
        <p className="eyebrow"><span /> Portfolio</p>
        <h1>The <em>archive.</em></h1>
        <p className="page-copy">Browse photographs from the natural world, the built environment, and the studio.</p>
      </header>
      <Gallery items={photos} filterable />
      <section className="series-list flex flex-wrap items-center justify-between gap-5">
        <h2>From ridge <em>to petal.</em></h2>
        <Link className="text-link" href="/series/ridge-to-petal">View the photo story <ArrowUpRight aria-hidden="true" /></Link>
      </section>
    </div>
  );
}
