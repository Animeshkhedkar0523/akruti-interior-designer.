import React, { useEffect, useRef, useCallback } from 'react';
import { X, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import type { GalleryItem, GalleryCategory } from '../data/siteData';

const CATEGORY_LABELS: Record<GalleryCategory, string> = {
  living: 'Living Room',
  bedroom: 'Bedroom',
  kitchen: 'Kitchen',
  office: 'Office',
  exterior: 'Exterior',
  other: 'Interior',
};

interface LightboxProps {
  items: GalleryItem[];
  index: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export const Lightbox: React.FC<LightboxProps> = ({
  items,
  index,
  onClose,
  onChangeIndex,
}) => {
  const isOpen = index !== null && items.length > 0 && items[index] !== undefined;
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const goPrev = useCallback(() => {
    if (index === null || items.length <= 1) return;
    onChangeIndex((index - 1 + items.length) % items.length);
  }, [index, items.length, onChangeIndex]);

  const goNext = useCallback(() => {
    if (index === null || items.length <= 1) return;
    onChangeIndex((index + 1) % items.length);
  }, [index, items.length, onChangeIndex]);

  // Save/restore focus + body scroll lock + keyboard + focus trap
  useEffect(() => {
    if (!isOpen) return;
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Move focus into lightbox
    window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 10);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
      lastFocusedRef.current?.focus?.();
    };
  }, [isOpen, onClose, goPrev, goNext]);

  // Touch swipe support on mobile
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX;
    if (typeof endX !== 'number') return;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) > 48) {
      if (delta > 0) goPrev();
      else goNext();
    }
  };

  if (!isOpen || index === null) return null;
  const item = items[index];

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title} — Photo ${index + 1} of ${items.length}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
    >
      {/* Top Bar */}
      <div
        className="w-full max-w-6xl flex items-center justify-between gap-4 pb-4 text-white/90"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 text-xs sm:text-sm tracking-[0.14em] uppercase">
          <span className="font-semibold text-[#D4AF72]">
            {index + 1} / {items.length}
          </span>
          <span className="text-white/30">·</span>
          <span className="text-white/80">{CATEGORY_LABELS[item.category]}</span>
        </div>

        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close lightbox"
          className="w-10 h-10 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 hover:border-[#D4AF72] text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Image Frame */}
      <div
        className="relative w-full max-w-6xl flex-1 min-h-0 flex items-center justify-center"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        {items.length > 1 && (
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous photo"
            className="absolute left-1 sm:left-3 z-10 w-11 h-11 rounded-full border border-white/25 bg-black/55 hover:bg-black/80 hover:border-[#D4AF72] text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        <figure
          className="relative max-h-[72vh] max-w-full flex flex-col items-center justify-center"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="relative rounded-xl overflow-hidden border border-white/15 shadow-2xl photo-theme-overlay bg-[#141210]">
            <img
              key={item.id}
              src={item.src}
              alt={item.alt}
              decoding="async"
              className="max-h-[68vh] max-w-[90vw] sm:max-w-[82vw] w-auto h-auto object-contain block motion-safe:transition-opacity motion-safe:duration-300"
            />
          </div>
          <figcaption className="mt-4 text-center px-4 max-w-2xl">
            <p className="font-serif-display text-2xl sm:text-3xl text-white font-medium leading-snug">
              {item.title}
            </p>
            <p className="mt-1 text-xs sm:text-sm text-white/75 flex items-center justify-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#D4AF72]" />
              <span>{item.area}</span>
              <span className="text-white/35">·</span>
              <span>
                {index + 1} / {items.length}
              </span>
            </p>
          </figcaption>
        </figure>

        {items.length > 1 && (
          <button
            type="button"
            onClick={goNext}
            aria-label="Next photo"
            className="absolute right-1 sm:right-3 z-10 w-11 h-11 rounded-full border border-white/25 bg-black/55 hover:bg-black/80 hover:border-[#D4AF72] text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      <p className="pt-3 text-[0.68rem] uppercase tracking-[0.2em] text-white/45 hidden sm:block">
        Use ← → arrow keys or swipe · Esc to close
      </p>
    </div>
  );
};
