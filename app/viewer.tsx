"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, Scan, X } from "lucide-react";
import { createContext, useContext, useRef, useState } from "react";
import { cover, photos, photoSrc, type Photo } from "./photos";

type OpenViewer = (id: string, trigger: HTMLButtonElement) => void;
const ViewerContext = createContext<OpenViewer | null>(null);

export function useViewer() {
  const open = useContext(ViewerContext);
  if (!open) throw new Error("Missing photograph viewer");
  return open;
}

export function CoverControl() {
  const open = useViewer();
  return (
    <button className="cover-control" aria-haspopup="dialog" aria-label={`View full photograph, ${cover.title}`}
      onClick={(event) => open(cover.id, event.currentTarget)}>
      <span className="caption">{cover.title}{cover.sample && <small>Sample<span> photograph</span></small>}</span>
      <span className="round"><Scan size={20} aria-hidden /></span>
    </button>
  );
}

function FullFrame({ photo }: { photo: Photo }) {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  return (
    <div className="full-frame" data-state={state}>
      {state !== "ready" && <span role="status">{state === "error" ? "Photograph unavailable" : "Loading photograph…"}</span>}
      <Image src={photoSrc(photo)} alt={photo.alt} fill sizes="95vw" loading="eager"
        onLoad={() => setState("ready")} onError={() => setState("error")} />
    </div>
  );
}

export function Viewer({ children }: { children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const photo = index === null ? null : photos[index];

  function move(direction: number) {
    setIndex((current) => current === null ? null : (current + direction + photos.length) % photos.length);
  }

  function open(id: string, button: HTMLButtonElement) {
    trigger.current = button;
    setIndex(photos.findIndex((item) => item.id === id));
    dialog.current?.showModal();
  }

  return (
    <ViewerContext.Provider value={open}>
      {children}
      <dialog className="viewer" ref={dialog} aria-label="Photograph viewer"
        onClose={() => {
          setIndex(null);
          trigger.current?.focus({ preventScroll: true });
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            move(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
        onTouchStart={({ touches }) => {
          swipe.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
        }}
        onTouchCancel={() => { swipe.current = null; }}
        onTouchEnd={({ changedTouches }) => {
          if (!swipe.current) return;
          const dx = changedTouches[0].clientX - swipe.current.x;
          const dy = changedTouches[0].clientY - swipe.current.y;
          swipe.current = null;
          if (Math.abs(dx) > Math.max(55, Math.abs(dy) * 1.5)) move(dx > 0 ? -1 : 1);
        }}>
        <button className="round close" aria-label="Close viewer" onClick={() => dialog.current?.close()}><X /></button>
        {photo && <FullFrame photo={photo} key={photo.id} />}
        <div className="viewer-bar">
          <button className="round" aria-label="Previous photograph" onClick={() => move(-1)}><ArrowLeft /></button>
          <div aria-live="polite" aria-atomic="true">
            {photo && index !== null && <>
              <p>{photo.title}</p>
              <small>{photo.sample && "Sample · "}{index + 1} / {photos.length}</small>
            </>}
          </div>
          <button className="round" aria-label="Next photograph" onClick={() => move(1)}><ArrowRight /></button>
        </div>
      </dialog>
    </ViewerContext.Provider>
  );
}
