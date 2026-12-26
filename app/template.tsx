"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

function animateStory(section: HTMLElement) {
  const scenes = Array.from(section.querySelectorAll("figure"));
  section.classList.add("enhanced");
  const timeline = gsap.timeline({
    defaults: { ease: "power1.inOut" },
    scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: true },
  });
  const duration = scenes.length - 0.5;
  timeline.fromTo(section.querySelector(".meter span"), { scaleX: 0.08 },
    { scaleX: 1, duration, ease: "none" }, 0);

  scenes.forEach((scene, index) => {
    const start = index - 0.55;
    const caption = scene.querySelector("figcaption");
    if (index > 0) {
      timeline.to(scene, { opacity: 1, duration: 0.58 }, start);
      timeline.from(caption, { opacity: 0, y: 30, duration: 0.36 }, start + 0.25);
    }
    // Keep the final zoom within the meter so the frame and caption settle together.
    timeline.fromTo(scene.querySelector("img"), { scale: 1.075 },
      { scale: 1, duration: Math.min(1.5, duration - start), ease: "none" }, Math.max(0, start));
    if (index < scenes.length - 1) {
      timeline.to(caption, { opacity: 0, y: -24, duration: 0.32 }, start + 0.95);
    }
  });
  return () => section.classList.remove("enhanced");
}

export default function Template({ children }: { children: React.ReactNode }) {
  const page = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = page.current!;
    const motion = gsap.matchMedia();
    const story = root.querySelector<HTMLElement>("#story");
    const desktop = "(min-width: 961px) and (prefers-reduced-motion: no-preference)";
    if (story) {
      motion.add(desktop, () => {
        const hero = root.querySelector(".hero");
        // The full-bleed photograph settles into a print as the introduction arrives.
        const opening = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
        });
        opening.fromTo(hero, { clipPath: "inset(0% 0%)" }, { clipPath: "inset(0% 7%)", duration: 1 })
          .to(root.querySelector(".hero-bar"), { insetInline: "7%", duration: 1 }, 0)
          .to(root.querySelector(".hero-image"), { y: 60, duration: 1 }, 0);
        gsap.fromTo(root.querySelector(".intro-print img"), { scale: 1.12, yPercent: -4 }, {
          yPercent: 4, ease: "none",
          scrollTrigger: { trigger: root.querySelector(".intro"), start: "top bottom", end: "bottom top", scrub: true },
        });
        return animateStory(story);
      });
      motion.add("(max-width: 960px) and (prefers-reduced-motion: no-preference)", () => {
        story.querySelectorAll("figure").forEach((scene) => {
          gsap.from(scene.querySelector("figcaption"), {
            opacity: 0.2, y: 16, duration: 0.7, ease: "power2.out",
            scrollTrigger: { trigger: scene, start: "top 65%", once: true },
          });
        });
      });
    }

    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const elements = root.querySelectorAll<HTMLElement>(
        ".intro-print, .spread-heading, .spread .prose, .selection header, .frame, .contact h2, .portrait"
      );
      elements.forEach((element, index) => {
        if (element.getBoundingClientRect().top < innerHeight) return;
        const print = element.matches(".frame, .intro-print, .portrait");
        gsap.from(element, {
          scrollTrigger: { trigger: element, start: "top 98%", once: true },
          clipPath: print ? "inset(8% 0 0 0)" : undefined,
          y: print ? 24 : 16,
          opacity: 0.12,
          delay: print ? (index % 3) * 0.045 : 0,
          duration: 0.8, ease: "power3.out",
        });
      });
    });
    ScrollTrigger.refresh();
    return () => motion.revert();
  }, []);

  return <div ref={page}>{children}</div>;
}
