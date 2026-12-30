// Single source of truth for per-route SEO metadata.
// Plain ESM with no Vite-specific imports: it is used both by the app (useSeo)
// and by scripts/seo-build.mjs at build time.
import { PORT } from '../data.js';

export const SITE_URL = 'https://www.marcos-portfolio.com';
export const SITE_NAME = 'Marco Prado Portfolio';
export const DEFAULT_IMAGE = '/og-image.png';
export const DEFAULT_LANG = 'es';

const PAGES = {
  '/': {
    title: {
      es: 'Marco Prado — Full-Stack Engineer | Desarrollo Web y Apps',
      en: 'Marco Prado — Full-Stack Engineer | Web & App Development',
    },
    description: {
      es: 'Full-Stack Engineer con 5+ años de experiencia. Desarrollo aplicaciones web, móviles y plataformas SaaS con React, Spring Boot y Cloud. Basado en México.',
      en: 'Full-Stack Engineer with 5+ years of experience. I build web apps, mobile apps and SaaS platforms with React, Spring Boot and Cloud. Based in Mexico.',
    },
  },
  '/about': {
    title: {
      es: 'Sobre mí — Marco Prado | Full-Stack Engineer',
      en: 'About — Marco Prado | Full-Stack Engineer',
    },
    description: {
      es: 'Conoce mi experiencia: 4 años en IBM con microservicios Spring Boot para banca, fundador de productos SaaS y AWS Certified. Stack, formación y certificaciones.',
      en: 'My background: 4 years at IBM building Spring Boot microservices for banking, SaaS founder and AWS Certified. Stack, education and certifications.',
    },
  },
  '/portfolio': {
    title: {
      es: 'Portafolio — Proyectos Web, Móviles y SaaS | Marco Prado',
      en: 'Portfolio — Web, Mobile & SaaS Projects | Marco Prado',
    },
    description: {
      es: 'Casos de estudio de plataformas reales que diseñé y construí de principio a fin: SaaS con IA, logística, e-commerce, sistemas de registro y más.',
      en: 'Case studies of real platforms I designed and built end-to-end: AI SaaS, logistics, e-commerce, registration systems and more.',
    },
  },
};

const pick = (obj, lang) => (obj ? obj[lang] ?? obj.es ?? obj.en ?? '' : '');

const truncate = (text, max = 160) => {
  const clean = String(text).replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, max - 1).replace(/\s+\S*$/, '') + '…';
};

export const getProjects = () => PORT.projectList;

export const absoluteUrl = (path) => (/^https?:\/\//.test(path) ? path : SITE_URL + path);

/**
 * Metadata for a pathname.
 * `image` is either an absolute path under /public (default) or, for projects,
 * `imageAsset`: a path relative to src/assets that the caller resolves.
 */
export function getMeta(pathname, lang = DEFAULT_LANG) {
  const path = pathname !== '/' ? pathname.replace(/\/+$/, '') : '/';

  if (PAGES[path]) {
    return {
      path,
      title: pick(PAGES[path].title, lang),
      description: pick(PAGES[path].description, lang),
      image: DEFAULT_IMAGE,
      noindex: false,
    };
  }

  const match = path.match(/^\/project\/([^/]+)$/);
  const project = match && getProjects().find((p) => p.id === match[1]);
  if (project) {
    const role = pick(project.roleTag, lang);
    return {
      path,
      title: `${project.name} — ${lang === 'es' ? 'Caso de estudio' : 'Case study'} | Marco Prado`,
      description: truncate(pick(project.tagline, lang) || pick(project.lead, lang)),
      image: DEFAULT_IMAGE,
      imageAsset: project.media?.hero || null,
      noindex: false,
      project: { id: project.id, name: project.name, role, lead: pick(project.lead, lang), link: project.link },
    };
  }

  return {
    path,
    title: lang === 'es' ? 'Página no encontrada | Marco Prado' : 'Page not found | Marco Prado',
    description: pick(PAGES['/'].description, lang),
    image: DEFAULT_IMAGE,
    noindex: true,
  };
}

/** Routes to prerender and list in the sitemap. */
export function getIndexableRoutes() {
  return [
    { path: '/', priority: '1.0' },
    { path: '/portfolio', priority: '0.9' },
    { path: '/about', priority: '0.8' },
    ...getProjects().map((p) => ({ path: `/project/${p.id}`, priority: '0.7' })),
  ];
}

/** JSON-LD for project pages (CreativeWork + breadcrumbs). */
export function getProjectJsonLd(meta, imageUrl) {
  if (!meta.project) return null;
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name: meta.project.name,
      headline: meta.title,
      description: meta.description,
      url: absoluteUrl(meta.path),
      image: imageUrl,
      ...(meta.project.link ? { sameAs: meta.project.link } : {}),
      creator: { '@type': 'Person', name: 'Marco Antonio Prado García', url: SITE_URL },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL + '/' },
        { '@type': 'ListItem', position: 2, name: 'Portfolio', item: SITE_URL + '/portfolio' },
        { '@type': 'ListItem', position: 3, name: meta.project.name, item: absoluteUrl(meta.path) },
      ],
    },
  ];
}
