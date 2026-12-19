"use client";

import Image from "next/image";
import { useState } from "react";
import { IconZoom } from "./icons";

export function ProductGallery({ images, alt, zoomHint }: { images: string[]; alt: string; zoomHint: string }) {
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const gallery = images.length ? images : ["/images/amber.jpg"];
  const current = gallery[Math.min(index, gallery.length - 1)];

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigin(`${x}% ${y}%`);
  };

  return (
    <div className="flex flex-col gap-4">
      <div
        className="group relative aspect-square cursor-zoom-in overflow-hidden rounded-3xl border border-line bg-gradient-to-b from-[#15110c] to-[#090705]"
        onMouseEnter={() => setZoomed(true)}
        onMouseLeave={() => setZoomed(false)}
        onMouseMove={onMove}
        onClick={() => {
          setZoomed((z) => !z);
          setOrigin("50% 50%");
        }}
      >
        <Image
          key={current}
          src={current}
          alt={alt}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover transition-transform duration-300 ease-out"
          style={{ transform: zoomed ? "scale(1.9)" : "scale(1)", transformOrigin: origin }}
        />
        <span className="pointer-events-none absolute bottom-4 end-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/60 px-3 py-1.5 text-[0.68rem] text-champagne/90 backdrop-blur-md">
          <IconZoom className="h-3.5 w-3.5 text-gold" />
          {zoomHint}
        </span>
        {gallery.length > 1 && (
          <div className="absolute bottom-4 start-4 flex gap-1.5">
            {gallery.map((_, i) => (
              <span key={i} className={`h-1.5 rounded-full transition-all ${i === index ? "w-6 bg-gold" : "w-1.5 bg-white/30"}`} />
            ))}
          </div>
        )}
      </div>

      {gallery.length > 1 && (
        <div className="flex gap-3">
          {gallery.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => {
                setIndex(i);
                setZoomed(false);
              }}
              aria-label={`${alt} ${i + 1}`}
              className={`relative h-20 w-20 overflow-hidden rounded-xl border transition sm:h-24 sm:w-24 ${
                i === index ? "border-gold" : "border-line opacity-70 hover:opacity-100"
              }`}
            >
              <Image src={src} alt="" fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
