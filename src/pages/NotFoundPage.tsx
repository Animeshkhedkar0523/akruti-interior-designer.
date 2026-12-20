import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  useEffect(() => {
    document.title = 'Page Not Found | Akruti Interior Designer';
  }, []);

  return (
    <div className="min-h-[75vh] pt-32 pb-20 flex flex-col items-center justify-center px-5 text-center bg-[var(--bg)]">
      <p className="text-xs uppercase tracking-[0.26em] text-[var(--accent-text)] font-semibold mb-3">
        404
      </p>
      <h1 className="font-serif-display text-5xl sm:text-6xl font-medium text-[var(--text)] mb-4">
        Page Not Found
      </h1>
      <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-md mb-8">
        The page you are looking for may have been moved, hidden, or renamed.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs font-semibold uppercase tracking-[0.14em]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </Link>
    </div>
  );
};
