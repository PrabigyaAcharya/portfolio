// home.md.ts — machine-readable markdown twin of /home
export const prerender = true;

import type { APIRoute } from 'astro';
import { getHighlights, getNow, getPortrait, getSiteData } from '../lib/content';

export const GET: APIRoute = (context) => {
  const base = context.site?.href.replace(/\/$/, '') ?? 'https://prabigya.com.np';
  const site = getSiteData();
  const now = getNow();
  const portrait = getPortrait();
  const highlights = getHighlights().map(h => ({ ...h, href: h.href.startsWith('/') ? `${base}${h.href}` : h.href }));

  const lines: string[] = [
    `# ${site.name}`,
    `canonical: ${base}/home`,
    '',
    `*${site.role}*`,
    '',
    ...(portrait ? [`![${portrait.alt}](${base}${portrait.url})`, ''] : []),
    site.tagline,
    '',
    `Location: ${site.location}`,
    '',
    ...(highlights.length ? [
      `## Highlights`,
      '',
      ...highlights.map(h => `- **[${h.title}](${h.href})** (${h.label})${h.detail ? ` — ${h.detail}` : ''}`),
      '',
    ] : []),
    `## Research threads`,
    '',
    ...site.research_threads.map(t => `- **${t.name}** — ${t.blurb}`),
    '',
    `## Now`,
    '',
    ...now.working_on.map(item => `- ${item}`),
    '',
    `## Pages`,
    '',
    `- [Research](${base}/research.md)`,
    `- [Notebook](${base}/notebook)`,
    `- [Now](${base}/now.md)`,
    `- [CV](${base}/cv.md)`,
    `- [Colophon](${base}/colophon.md)`,
    '',
  ];

  return new Response(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
};
