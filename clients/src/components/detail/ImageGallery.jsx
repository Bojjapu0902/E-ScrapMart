import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, CloseIcon, ZoomIcon } from '../common/Icons';

export default function ImageGallery({ images, title }) {
  const [active, setActive] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);

  if (!images?.length) return null;

  return (
    <>
      <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
        {/* Main image */}
        <div className="relative cursor-zoom-in" onClick={() => setFullscreen(true)}>
          <img
            src={images[active]}
            alt={`${title} – image ${active + 1}`}
            className="w-full h-72 md:h-[420px] object-cover"
          />
          {images.length > 1 && (
            <>
              <button
                onClick={e => { e.stopPropagation(); setActive(a => (a - 1 + images.length) % images.length); }}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 shadow flex items-center justify-center hover:bg-white transition"
              >
                <ChevronLeft className="w-5 h-5 text-ink" />
              </button>
              <button
                onClick={e => { e.stopPropagation(); setActive(a => (a + 1) % images.length); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 shadow flex items-center justify-center hover:bg-white transition"
              >
                <ChevronRight className="w-5 h-5 text-ink" />
              </button>
            </>
          )}
          <div className="absolute bottom-3 right-3 bg-black/50 text-white text-xs px-2.5 py-1 rounded-full backdrop-blur-sm">
            {active + 1} / {images.length}
          </div>
          <div className="absolute top-3 right-3 bg-black/50 text-white text-xs px-2.5 py-1 rounded-full backdrop-blur-sm flex items-center gap-1">
            <ZoomIcon className="w-3 h-3" />
            Zoom
          </div>
        </div>

        {/* Thumbnails */}
        {images.length > 1 && (
          <div className="flex gap-2 p-3 overflow-x-auto scroll-hide">
            {images.map((img, i) => (
              <img
                key={i}
                src={img}
                alt=""
                onClick={() => setActive(i)}
                className={`w-16 h-16 object-cover rounded-lg cursor-pointer flex-shrink-0 border-2 transition ${active === i ? 'border-primary shadow-sm' : 'border-transparent opacity-70 hover:opacity-100'}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen */}
      {fullscreen && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" onClick={() => setFullscreen(false)}>
          <img src={images[active]} alt={title} className="max-w-full max-h-full object-contain rounded-xl shadow-2xl" />
          <button className="absolute top-4 right-4 w-10 h-10 bg-white/20 rounded-full text-white flex items-center justify-center hover:bg-white/30 transition">
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>
      )}
    </>
  );
}
