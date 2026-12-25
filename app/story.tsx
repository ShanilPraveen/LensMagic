"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { chapters, photoSrc } from "./photos";

export function Story() {
  const story = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const container = story.current;
    if (!container || !window.IntersectionObserver) return;
    const steps = container.querySelectorAll<HTMLElement>("[data-chapter]");
    container.classList.add("story-enhanced");
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.chapter));
      }
    }, { rootMargin: "-42% 0px -42% 0px" });
    steps.forEach((step) => observer.observe(step));
    return () => {
      observer.disconnect();
      container.classList.remove("story-enhanced");
    };
  }, []);

  return (
    <div className="story-layout" ref={story}>
      <div className="story-stage" aria-hidden="true">
        {chapters.map(({ photo }, index) => (
          <Image key={photo.id} src={photoSrc(photo)} alt="" fill sizes="(min-width: 801px) 54vw, 1px" className={active === index ? "is-active" : ""} />
        ))}
        <span className="story-stage-count">0{active + 1} / 0{chapters.length}</span>
      </div>
      <div className="story-steps">
        {chapters.map(({ photo, title, body }, index) => (
          <article key={photo.id} data-chapter={index} className="story-step">
            <div className="story-still"><Image src={photoSrc(photo)} alt={photo.alt} fill sizes="(max-width: 800px) 90vw, 1px" /></div>
            <div className="story-description">
              <p className="eyebrow"><span /> Frame 0{index + 1}</p>
              <h3>{title}</h3>
              <span className="story-alt sr-only">{photo.alt}</span>
              <p>{body}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
