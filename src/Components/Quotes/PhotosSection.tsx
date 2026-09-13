import { useState, useEffect } from 'react';
import { QUOTE_PHOTOS } from './data';
import { IQuotePhoto } from '@/types';

export function PhotoLightbox({
  photos,
  startIndex,
  onClose,
}: {
  photos: IQuotePhoto[];
  startIndex: number;
  onClose: () => void;
}) {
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

  const photo = photos[idx];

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

      <div
        onClick={(e) => e.stopPropagation()}
        className="flex flex-col items-center gap-4 cursor-default"
        style={{ maxWidth: 720 }}
      >
        <div className="rounded-xl flex items-center justify-center" style={{ width: 600, height: 420, backgroundColor: photo.bg }}>
          <div className="text-center">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" className="mx-auto mb-3" style={{ opacity: 0.35 }}>
              <rect x="4" y="10" width="32" height="24" rx="3" stroke="white" strokeWidth="1.5" />
              <circle cx="20" cy="22" r="6" stroke="white" strokeWidth="1.5" />
              <path d="M14 10l2-4h8l2 4" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span className="text-sm" style={{ color: 'rgba(255,255,255,0.45)' }}>{photo.label}</span>
          </div>
        </div>
        <div className="text-sm" style={{ color: 'rgba(255,255,255,0.55)' }}>
          {idx + 1} / {photos.length}
        </div>
        <div className="flex gap-2">
          {photos.map((_, i) => (
            <button
              key={i}
              onClick={() => setIdx(i)}
              className="rounded-full transition-all cursor-pointer"
              style={{
                width: i === idx ? 20 : 8,
                height: 8,
                backgroundColor: i === idx ? '#ffffff' : 'rgba(255,255,255,0.3)',
              }}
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

export function PhotosSection({
  quoteId,
  photos: customPhotos,
}: {
  quoteId?: number | string;
  photos?: IQuotePhoto[];
}) {
  const photos = customPhotos || (quoteId ? QUOTE_PHOTOS[quoteId] : []) || [];
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  if (photos.length === 0) return null;

  return (
    <>
      <div>
        <div className="font-medium mb-2 text-[#9A9CA3] text-xs">PHOTOS</div>
        <div className="flex flex-wrap gap-2">
          {photos.map((photo, i) => (
            <button
              key={i}
              onClick={() => setLightboxIdx(i)}
              className="rounded-lg overflow-hidden flex items-center justify-center flex-shrink-0 transition-opacity cursor-pointer"
              style={{ width: 120, height: 120, backgroundColor: photo.bg, border: '1px solid rgba(255,255,255,0.06)' }}
              title={photo.label}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.85')}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
            >
              <div className="text-center px-2">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="mx-auto mb-1" style={{ opacity: 0.4 }}>
                  <rect x="2" y="6" width="20" height="15" rx="2" stroke="white" strokeWidth="1.2" />
                  <circle cx="12" cy="13.5" r="3.5" stroke="white" strokeWidth="1.2" />
                  <path d="M8 6l1.5-2.5h5L16 6" stroke="white" strokeWidth="1.2" strokeLinecap="round" />
                </svg>
                <span className="text-xs leading-tight block text-white/40">{photo.label}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
      {lightboxIdx !== null && (
        <PhotoLightbox photos={photos} startIndex={lightboxIdx} onClose={() => setLightboxIdx(null)} />
      )}
    </>
  );
}
