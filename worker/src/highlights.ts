// worker/src/highlights.ts — site.yaml highlights with paper references filled in
// from publications.yaml (the same resolution the site does in getHighlights).

import { site, publications } from './content-bundle.js';

export interface Highlight {
  label: string;
  title: string;
  detail?: string;
  url: string;
}

export function resolveHighlights(siteUrl: string): Highlight[] {
  const base = siteUrl.replace(/\/$/, '');
  const abs = (href: string) => (href.startsWith('/') ? `${base}${href}` : href);
  const out: Highlight[] = [];
  for (const h of site.highlights ?? []) {
    if (!h.publication) {
      if (h.title && h.href) out.push({ label: h.label, title: h.title, detail: h.detail, url: abs(h.href) });
      continue;
    }
    const pub = publications.find(p => p.id === h.publication);
    if (!pub) continue;
    out.push({
      label: h.label,
      title: pub.title,
      detail: h.detail ?? pub.summary ?? pub.venue,
      url: abs(h.href ?? `/research#${pub.id}`),
    });
  }
  return out;
}
