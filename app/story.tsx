import Image from "next/image";
import { story, photoSrc } from "./photos";

export function Story() {
  return (
    <section id="story" aria-label="A different way of seeing">
      <div className="story-stage">
        {story.map(({ photo, line, emphasis }) => (
          <figure key={photo.id} className="scene">
            <Image src={photoSrc(photo)} alt={photo.alt} fill
              sizes={`(max-width: 760px) max(100vw, ${Math.ceil(72 * photo.width / photo.height)}svh), 100vw`}
              style={{ objectPosition: photo.focalPoint }} />
            <figcaption>{line}<em>{emphasis}</em></figcaption>
          </figure>
        ))}
        <div className="meter" aria-hidden><span /></div>
      </div>
    </section>
  );
}
