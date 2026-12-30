import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { track, classifyContactLink, getLinkLocation } from '../utils/analytics';

/**
 * Mounted once in the layout, after useSeo so the title is already updated.
 * - Pushes virtual_page_view on every route change (including first load).
 * - Delegated click listener: tracks WhatsApp / email / phone / LinkedIn links
 *   anywhere in the app, so new links are covered without extra code.
 */
export function useAnalytics() {
  const { pathname, search } = useLocation();
  const { lang } = useLanguage();
  const lastTracked = useRef(null);

  useEffect(() => {
    const path = pathname + search;
    // Guard against StrictMode double effects and language toggles.
    if (lastTracked.current === path) return;
    lastTracked.current = path;
    track('virtual_page_view', {
      page_path: path,
      page_location: window.location.href,
      page_title: document.title,
      page_language: lang,
    });
  }, [pathname, search, lang]);

  useEffect(() => {
    const onClick = (e) => {
      const link = e.target.closest?.('a[href]');
      if (!link) return;
      const href = link.getAttribute('href');
      const match = classifyContactLink(href);
      if (!match) return;
      track(match.event, {
        contact_method: match.method,
        link_url: href,
        link_location: getLinkLocation(link),
        page_path: window.location.pathname,
      });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);
}

export default useAnalytics;
