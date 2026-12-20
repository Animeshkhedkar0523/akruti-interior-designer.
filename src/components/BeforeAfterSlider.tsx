import React, { useRef, useState, useCallback } from 'react';
import { MoveHorizontal } from 'lucide-react';

interface BeforeAfterSliderProps {
  beforeImage: string;
  afterImage: string;
  beforeLabel: string;
  afterLabel: string;
  alt: string;
  beforeStyle?: 'photo' | 'concept';
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  beforeImage,
  afterImage,
  beforeLabel,
  afterLabel,
  alt,
  beforeStyle = 'photo',
}) => {
  const [pos, setPos] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.max(4, Math.min(96, pct)));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      data-cursor="expand"
      className="relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-[var(--border)] select-none touch-none shadow-[var(--shadow-soft)] cursor-ew-resize bg-[var(--surface)]"
    >
      {/* After Image (Full Background) */}
      <img
        src={afterImage}
        alt={`${alt} — After`}
        draggable={false}
        className="w-full h-full object-cover"
        loading="lazy"
      />

      {/* Before Image (Clipped Overlay) */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
      >
        <img
          src={beforeImage}
          alt={`${alt} — Before`}
          draggable={false}
          className="w-full h-full object-cover"
          style={
            beforeStyle === 'concept'
              ? { filter: 'grayscale(1) contrast(1.22) brightness(1.06) sepia(0.18)' }
              : undefined
          }
          loading="lazy"
        />
        {beforeStyle === 'concept' && (
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(43,39,36,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(43,39,36,0.12) 1px, transparent 1px)',
              backgroundSize: '42px 42px',
              backgroundColor: 'rgba(242, 236, 226, 0.22)',
            }}
          />
        )}
      </div>

      {/* Labels */}
      <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/55 backdrop-blur-sm text-white text-[0.7rem] font-medium tracking-wider uppercase pointer-events-none">
        {beforeLabel}
      </span>
      <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-[var(--accent)] text-[var(--accent-contrast)] text-[0.7rem] font-semibold tracking-wider uppercase pointer-events-none">
        {afterLabel}
      </span>

      {/* Divider Line & Handle */}
      <div
        className="absolute top-0 bottom-0 w-[2px] bg-white/90 shadow-[0_0_12px_rgba(0,0,0,0.45)] pointer-events-none"
        style={{ left: `${pos}%` }}
      >
        <div className="w-11 h-11 rounded-full bg-[var(--bg)] border-2 border-[var(--accent)] text-[var(--accent-text)] shadow-xl flex items-center justify-center absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <MoveHorizontal className="w-5 h-5" />
        </div>
      </div>

      {/* Accessible range control */}
      <input
        type="range"
        min={4}
        max={96}
        value={Math.round(pos)}
        aria-label={`Compare ${alt} before and after`}
        onChange={(e) => setPos(Number(e.target.value))}
        className="sr-only"
      />
    </div>
  );
};
