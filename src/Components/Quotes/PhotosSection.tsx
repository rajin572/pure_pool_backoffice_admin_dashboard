import { useState, useEffect } from 'react';
import { resolveImageUrl } from '@/helpers/config/envConfig';

export function PhotoLightbox({ photos, startIndex, onClose }: { photos: string[]; startIndex: number; onClose: () => void }) {
  const [idx, setIdx] = useState(startIndex);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') setIdx((i) => (i - 1 + photos.length) % photos.length);
      if (e.key === 'ArrowRight') setIdx((i) => (i + 1) % photos.length);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [photos.length, onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center cursor-pointer"
      style={{ backgroundColor: 'rgba(0,0,0,0.88)' }}
      onClick={onClose}
    >
      <button
        onClick={(e) => {
          e.stopPropagation();
          setIdx((i) => (i - 1 + photos.length) % photos.length);
        }}
        className="absolute flex items-center justify-center rounded-full cursor-pointer"
        style={{ left: 32, width: 44, height: 44, backgroundColor: 'rgba(255,255,255,0.12)', color: '#ffffff' }}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div onClick={(e) => e.stopPropagation()} className="flex flex-col items-center gap-4 cursor-default" style={{ maxWidth: 720 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={resolveImageUrl(photos[idx])}
          alt={`Photo ${idx + 1}`}
          className="rounded-xl object-contain"
          style={{ maxWidth: 600, maxHeight: 420, backgroundColor: '#1a1a1a' }}
        />
        <div className="text-sm" style={{ color: 'rgba(255,255,255,0.55)' }}>
          {idx + 1} / {photos.length}
        </div>
        <div className="flex gap-2">
          {photos.map((_, i) => (
            <button
              key={i}
              onClick={() => setIdx(i)}
              className="rounded-full transition-all cursor-pointer"
              style={{ width: i === idx ? 20 : 8, height: 8, backgroundColor: i === idx ? '#ffffff' : 'rgba(255,255,255,0.3)' }}
            />
          ))}
        </div>
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          setIdx((i) => (i + 1) % photos.length);
        }}
        className="absolute flex items-center justify-center rounded-full cursor-pointer"
        style={{ right: 32, width: 44, height: 44, backgroundColor: 'rgba(255,255,255,0.12)', color: '#ffffff' }}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <button
        onClick={onClose}
        className="absolute flex items-center justify-center rounded-full cursor-pointer"
        style={{ top: 24, right: 24, width: 40, height: 40, backgroundColor: 'rgba(255,255,255,0.12)', color: '#ffffff' }}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}

export function PhotosSection({ photos = [] }: { photos?: string[] }) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  if (photos.length === 0) return null;

  return (
    <>
      <div>
        <div className="font-medium mb-2 text-[#9A9CA3] text-xs">PHOTOS</div>
        <div className="flex flex-wrap gap-2">
          {photos.map((photo, i) => (
            <button
              key={photo}
              onClick={() => setLightboxIdx(i)}
              className="rounded-lg overflow-hidden flex-shrink-0 transition-opacity cursor-pointer border border-[#E8E8E4] hover:opacity-85"
              style={{ width: 120, height: 120 }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={resolveImageUrl(photo)} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      </div>
      {lightboxIdx !== null && <PhotoLightbox photos={photos} startIndex={lightboxIdx} onClose={() => setLightboxIdx(null)} />}
    </>
  );
}
