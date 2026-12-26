"use client";

import Image from "next/image";
import { Expand } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { type Photo, photoSrc } from "./photos";
import { useViewer } from "./viewer";

function Frame({ photo, featured, placement }: { photo: Photo; featured: boolean; placement?: CSSProperties }) {
  const open = useViewer();
  const [failed, setFailed] = useState(false);
  return (
    <button
      type="button"
      aria-label={`View ${photo.title}${photo.sample ? " (sample)" : ""}`}
      aria-haspopup="dialog"
      className="frame"
      style={{ ...placement, "--ratio": photo.width / photo.height } as CSSProperties}
      onClick={(event) => open(photo.id, event.currentTarget)}
    >
      <span className="print">
        {failed ? <span className="missing">Photograph unavailable</span> : (
          <Image src={photoSrc(photo)} alt={photo.alt} fill onError={() => setFailed(true)}
            style={{ objectPosition: photo.focalPoint }}
            sizes={featured ? "(max-width: 640px) 92vw, 51vw" : "(max-width: 640px) 92vw, (max-width: 960px) 62vw, 45vw"} />
        )}
        <span className="print-label">
          <span>{photo.title}{photo.sample && <small> · Sample</small>}</span>
          <Expand aria-hidden size={17} />
        </span>
      </span>
    </button>
  );
}

// Place each successive print in the shortest column. Coordinates are in
// column widths, so the layout can scale before images and scripts load.
function masonry(items: Photo[], columns: number) {
  const heights = Array<number>(columns).fill(0);
  const positions = items.map(({ width, height }) => {
    const column = heights.indexOf(Math.min(...heights));
    const top = heights[column];
    // The print occupies 96% of its column, leaving a 4% gutter.
    heights[column] += 0.96 * height / width + 0.04;
    return { column, top };
  });
  const height = Math.max(...heights);
  return {
    ratio: columns / height,
    styles: positions.map(({ column, top }) => ({
      [`--x${columns}`]: `${100 * column / columns}%`,
      [`--y${columns}`]: `${100 * top / height}%`,
    })),
  };
}

export function Gallery({ items, featured = false }: { items: Photo[]; featured?: boolean }) {
  const desktop = masonry(items, 3);
  const tablet = masonry(items, 2);
  return (
    <div className={featured ? "wall" : "prints"}
      style={{ "--desktop": desktop.ratio, "--tablet": tablet.ratio } as CSSProperties}>
      {items.map((photo, index) => (
        <Frame key={photo.id} photo={photo} featured={featured}
          placement={{ ...desktop.styles[index], ...tablet.styles[index] } as CSSProperties} />
      ))}
    </div>
  );
}
