import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { getMeta, absoluteUrl, getProjectJsonLd } from '../seo/meta';
import { getAsset } from '../utils/assets';

const setMeta = (attr, key, content) => {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

const setCanonical = (href) => {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
};

const setJsonLd = (data) => {
  document.head.querySelectorAll('script[data-seo="page"]').forEach((el) => el.remove());
  if (!data) return;
  const el = document.createElement('script');
  el.type = 'application/ld+json';
  el.dataset.seo = 'page';
  el.textContent = JSON.stringify(data);
  document.head.appendChild(el);
};

/**
 * Keeps <title>, description, canonical, Open Graph, Twitter, robots,
 * <html lang> and page JSON-LD in sync with the current route and language.
 * Mounted once in the layout; metadata comes from src/seo/meta.js.
 */
export function useSeo() {
  const { pathname } = useLocation();
  const { lang } = useLanguage();

  useEffect(() => {
    const meta = getMeta(pathname, lang);
    const url = absoluteUrl(meta.path === '/' ? '/' : meta.path);
    const assetUrl = meta.imageAsset && getAsset(meta.imageAsset);
    const image = absoluteUrl(assetUrl || meta.image);

    document.title = meta.title;
    document.documentElement.lang = lang;
    setCanonical(url);

    setMeta('name', 'title', meta.title);
    setMeta('name', 'description', meta.description);
    setMeta('name', 'robots', meta.noindex ? 'noindex, follow' : 'index, follow');

    setMeta('property', 'og:url', url);
    setMeta('property', 'og:title', meta.title);
    setMeta('property', 'og:description', meta.description);
    setMeta('property', 'og:image', image);
    setMeta('property', 'og:type', meta.project ? 'article' : 'website');
    setMeta('property', 'og:locale', lang === 'es' ? 'es_MX' : 'en_US');
    setMeta('property', 'og:locale:alternate', lang === 'es' ? 'en_US' : 'es_MX');

    setMeta('name', 'twitter:url', url);
    setMeta('name', 'twitter:title', meta.title);
    setMeta('name', 'twitter:description', meta.description);
    setMeta('name', 'twitter:image', image);

    setJsonLd(getProjectJsonLd(meta, image));
  }, [pathname, lang]);
}

export default useSeo;
