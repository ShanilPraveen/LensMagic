import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Story } from "../../story";

export const metadata: Metadata = { title: "From ridge to petal" };

export default function RidgeToPetal() {
  return (
    <div className="shell interior">
      <header className="interior-header">
        <p className="eyebrow"><span /> Photo story</p>
        <h1>From ridge <em>to petal.</em></h1>
        <p className="page-copy">Three photographs moving from the scale of a mountain ridge to the texture of a petal.</p>
      </header>
      <Story />
      <Link className="text-link mt-7" href="/work"><ArrowLeft aria-hidden="true" /> Back to the archive</Link>
    </div>
  );
}
