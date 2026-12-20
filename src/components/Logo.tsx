import React from 'react';

interface LogoProps {
  compact?: boolean;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ compact = false, className = '' }) => {
  return (
    <span className={`inline-flex items-center gap-2.5 group ${className}`}>
      {/* Single SVG emblem using currentColor + theme accent */}
      <svg
        width="30"
        height="30"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-500 group-hover:scale-105"
        aria-hidden="true"
      >
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="6"
          stroke="var(--accent)"
          strokeWidth="1.25"
        />
        <path
          d="M10.5 26L17.2 10H18.8L25.5 26"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M13.5 20.5H22.5"
          stroke="var(--accent)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="font-serif-display text-[1.45rem] sm:text-[1.6rem] font-semibold tracking-[0.22em] text-[var(--text)] relative pb-1">
          AKRUTI
          <span
            className="block absolute left-0 bottom-0 h-[1.5px] w-full origin-left bg-[var(--accent)] transition-transform duration-500 group-hover:scale-x-105"
            aria-hidden="true"
          />
        </span>
        {!compact && (
          <span className="text-[0.58rem] uppercase tracking-[0.28em] text-[var(--text-secondary)] mt-1 font-medium">
            Interior Designer
          </span>
        )}
      </span>
    </span>
  );
};
