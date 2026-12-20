import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useSiteContent } from '../content/useContent';
import { GenericBlockRenderer, getVisibilityClasses } from '../content/sectionRegistry';
import { NotFoundPage } from './NotFoundPage';

export const CustomPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { snapshot } = useSiteContent();
  const normalizedSlug = `/${(slug || '').replace(/^\/+/, '')}`;
  const page = snapshot.pages.find(
    (p) => p.slug === normalizedSlug && p.status === 'published'
  );

  useEffect(() => {
    if (page) {
      document.title = page.seo?.title || `${page.title} | ${snapshot.business.name}`;
    }
  }, [page, snapshot.business.name]);

  if (!page) {
    return <NotFoundPage />;
  }

  return (
    <div className="pt-24 bg-[var(--bg)] min-h-screen">
      {page.sections
        .filter((s) => s.enabled !== false)
        .map((section) => (
          <div key={section.id} className={getVisibilityClasses(section.visibility)}>
            <GenericBlockRenderer section={section} snapshot={snapshot} />
          </div>
        ))}
    </div>
  );
};
