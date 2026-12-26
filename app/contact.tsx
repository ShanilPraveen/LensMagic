"use client";

import { ArrowUpRight, Check, Copy } from "lucide-react";
import { useRef, useState } from "react";
import { email } from "./photos";

export function Contact({ home = false }: { home?: boolean }) {
  const address = useRef<HTMLAnchorElement>(null);
  const [status, setStatus] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("Email copied");
    } catch {
      const selection = window.getSelection();
      if (selection && address.current) {
        selection.selectAllChildren(address.current);
        setStatus("Address selected. Use Copy on your device.");
      } else {
        setStatus("Select the email address to copy it.");
      }
    }
  }

  return (
    <section id="contact" className="contact gutter text-center">
      {home && <p className="kicker">Let’s connect</p>}
      <h2>{home ? <>Every moment has a story.<br /><em>I’d love to hear yours.</em></> : <>Let’s <em>connect.</em></>}</h2>
      <p className="prose">{home
        ? "If something here caught your eye, or you’d simply like to talk about photography, feel free to get in touch."
        : "Whether you’d like to share your thoughts, talk about photography or simply say hello, I’d love to hear from you."}</p>
      <a className="action" href={`mailto:${email}`}>Say hello <ArrowUpRight aria-hidden /></a>
      <div className="email flex justify-center items-center">
        <a ref={address} href={`mailto:${email}`}>{email}</a>
        <button aria-label="Copy email" title="Copy email" onClick={copy} onBlur={() => setStatus("")}>
          {status === "Email copied" ? <Check size={16} /> : <Copy size={16} />}
        </button>
      </div>
      <div role="status">{status}</div>
    </section>
  );
}
