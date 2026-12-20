import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_SNAPSHOT } from './defaults';
import type { SiteSnapshot } from './schema';
import generatedJson from '../data/content.generated.json';

const BASE_SNAPSHOT: SiteSnapshot = (() => {
  const g = generatedJson as Partial<SiteSnapshot> | null;
  if (g && typeof g === 'object' && g.business && Array.isArray(g.pages)) {
    return {
      ...DEFAULT_SNAPSHOT,
      ...g,
      business: { ...DEFAULT_SNAPSHOT.business, ...g.business },
      heroFilm: { ...DEFAULT_SNAPSHOT.heroFilm, ...(g.heroFilm || {}) },
      navigation: { ...DEFAULT_SNAPSHOT.navigation, ...(g.navigation || {}) },
      footer: { ...DEFAULT_SNAPSHOT.footer, ...(g.footer || {}) },
    } as SiteSnapshot;
  }
  return DEFAULT_SNAPSHOT;
})();

interface ContentContextValue {
  snapshot: SiteSnapshot;
  isPreviewMode: boolean;
  setPreviewSnapshot: (next: SiteSnapshot | null) => void;
}

const ContentContext = createContext<ContentContextValue>({
  snapshot: BASE_SNAPSHOT,
  isPreviewMode: false,
  setPreviewSnapshot: () => {},
});

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [previewSnapshot, setPreviewSnapshot] = useState<SiteSnapshot | null>(null);

  // Listen for live draft updates from the /admin split-view preview iframe
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data;
      if (data && data.type === 'AKRUTI_CMS_PREVIEW' && data.snapshot) {
        setPreviewSnapshot(data.snapshot as SiteSnapshot);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const value = useMemo(
    () => ({
      snapshot: previewSnapshot || BASE_SNAPSHOT,
      isPreviewMode: Boolean(previewSnapshot),
      setPreviewSnapshot,
    }),
    [previewSnapshot]
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
};

export function useSiteContent() {
  return useContext(ContentContext);
}

export function useBusiness() {
  return useContext(ContentContext).snapshot.business;
}

export function usePageBySlug(slug: string) {
  const { snapshot } = useContext(ContentContext);
  return snapshot.pages.find((p) => p.slug === slug);
}

export function getDefaultSnapshot(): SiteSnapshot {
  return BASE_SNAPSHOT;
}
