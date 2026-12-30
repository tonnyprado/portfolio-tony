// Thin wrapper over the GTM dataLayer. Tags in GTM listen for these events.
//
// Events pushed:
//   virtual_page_view  { page_path, page_location, page_title, page_language }
//   whatsapp_click | email_click | phone_click | linkedin_click
//                      { contact_method, link_url, link_location, page_path }
//   get_in_touch_click { page_path }

export function track(event, params = {}) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
}

const CONTACT_PATTERNS = [
  { method: 'whatsapp', event: 'whatsapp_click', test: (h) => /^https?:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//i.test(h) },
  { method: 'email', event: 'email_click', test: (h) => /^mailto:/i.test(h) },
  { method: 'phone', event: 'phone_click', test: (h) => /^tel:/i.test(h) },
  { method: 'linkedin', event: 'linkedin_click', test: (h) => /linkedin\.com\//i.test(h) },
];

export function classifyContactLink(href) {
  if (!href) return null;
  return CONTACT_PATTERNS.find((p) => p.test(href)) || null;
}

/** Where on the page the link sits: footer, or the nearest section id. */
export function getLinkLocation(el) {
  if (el.closest('footer')) return 'footer';
  const section = el.closest('section[id], [data-track-location]');
  return section?.dataset.trackLocation || section?.id || 'page';
}
