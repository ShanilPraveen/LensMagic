"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { useRef, useState } from "react";
import { collections, type Photo, photoSrc } from "./photos";

type Filter = "All" | Photo["category"];
const filters: Filter[] = ["All", ...collections.map(({ name }) => name)];

export function Gallery({ items, filterable = false }: { items: Photo[]; filterable?: boolean }) {
  const [filter, setFilter] = useState<Filter>("All");
  const [current, setCurrent] = useState(0);
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const swipeStart = useRef<number | null>(null);
  const visible = filter === "All" ? items : items.filter((photo) => photo.category === filter);
  const activePhoto = visible[current];

  function move(direction: number) {
    setCurrent((index) => (index + direction + visible.length) % visible.length);
  }

  return (
    <>
      {filterable && <div className="filters flex flex-wrap items-center" role="group" aria-label="Filter photographs">
        {filters.map((name) => <button type="button" key={name} aria-pressed={filter === name} onClick={() => setFilter(name)}>{name === "All" ? "All photographs" : name}</button>)}
        <span role="status">{visible.length} {visible.length === 1 ? "photograph" : "photographs"}</span>
      </div>}
      {visible.length === 0 && <p className="empty-gallery">{collections.find(({ name }) => name === filter)?.empty}</p>}
      <div className={`photo-grid grid ${filterable ? "photo-grid--archive" : ""}`}>
        {visible.map((photo, index) => (
          <button
            key={photo.id}
            type="button"
            className="photo-card"
            aria-label={`View ${photo.title}`}
            onClick={(event) => {
              trigger.current = event.currentTarget;
              setCurrent(index);
              setOpen(true);
              dialog.current?.showModal();
            }}
          >
            <div className="photo-card-image" style={filterable ? { aspectRatio: `${photo.width} / ${photo.height}` } : undefined}>
              <Image src={photoSrc(photo)} alt={photo.alt} fill sizes="(max-width: 600px) 90vw, (max-width: 900px) 45vw, 32vw" />
              <span className="photo-open"><ArrowUpRight size={19} aria-hidden="true" /></span>
            </div>
            <div className="photo-card-caption flex items-baseline justify-between">
              <span>{photo.title}</span>
              <small>{photo.category}</small>
            </div>
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="viewer"
        aria-label="Photograph viewer"
        onClose={() => { setOpen(false); trigger.current?.focus(); }}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            move(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        <button type="button" className="viewer-close viewer-control" aria-label="Close photograph viewer" autoFocus onClick={() => dialog.current?.close()}><X aria-hidden="true" /></button>
        {open && activePhoto && (
          <div
            className="viewer-inner"
            onTouchStart={(event) => { swipeStart.current = event.touches[0].clientX; }}
            onTouchCancel={() => { swipeStart.current = null; }}
            onTouchEnd={(event) => {
              if (swipeStart.current === null) return;
              const distance = event.changedTouches[0].clientX - swipeStart.current;
              if (Math.abs(distance) > 45) move(distance > 0 ? -1 : 1);
              swipeStart.current = null;
            }}
          >
            <div className="viewer-image"><Image key={activePhoto.id} src={photoSrc(activePhoto)} alt={activePhoto.alt} fill sizes="90vw" loading="eager" /></div>
            <div className="viewer-caption">
              <button type="button" className="viewer-control" aria-label="Previous photograph" onClick={() => move(-1)}><ArrowLeft aria-hidden="true" /></button>
              <div aria-live="polite"><p>{activePhoto.title}</p><small>{current + 1} / {visible.length}</small></div>
              <button type="button" className="viewer-control" aria-label="Next photograph" onClick={() => move(1)}><ArrowRight aria-hidden="true" /></button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
