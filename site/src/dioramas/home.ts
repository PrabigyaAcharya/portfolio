// home.ts — a desk with a monitor writing away, above one tile per highlight
// (the portrait itself is already on the page beside it). Hovering a highlight on the page lights its tile.

import type { Gfx, Shade } from '../games/types';
import type { Page, Scene } from './types';

interface Highlight { id: string; label: string; kind: string }
interface Data { highlights: Highlight[] }
interface State extends Data { t: number }

/** Small glyphs, one per kind of highlight; "#" is ink. */
const GLYPHS: Record<string, string[]> = {
  paper:   ['.######..', '.#....##.', '.#.##..#.', '.#.....#.', '.#.###.#.', '.#.....#.', '.#.###.#.', '.#.....#.', '.#######.'],
  startup: ['....#....', '...###...', '..#####..', '..##.##..', '..#####..', '.#######.', '.#.###.#.', '...#.#...', '..#...#..'],
  project: ['....#....', '..#####..', '.###.###.', '.#.###.#.', '.#..#..#.', '.#..#..#.', '.##.#.##.', '..#####..', '....#....'],
  other:   ['.........', '.#######.', '.#.....#.', '.#.###.#.', '.#.###.#.', '.#.###.#.', '.#.....#.', '.#######.', '.........'],
};

function glyph(g: Gfx, rows: string[], x: number, y: number, shade: Shade) {
  rows.forEach((row, r) => [...row].forEach((c, i) => { if (c === '#') g.rect(x + i * 2, y + r * 2, 2, 2, shade); }));
}

const hovered = (s: State, page: Page) => s.highlights.find(h => h.id === page.hover) ?? null;

const scene: Scene<State, Data> = {
  create: (data) => ({ ...data, t: 0 }),
  tick(s) { s.t++; },

  draw(s, g, page) {
    g.clear(0);
    // A monitor on a desk, writing a page of lines over and over.
    g.rect(30, 14, 80, 56, 3);
    g.rect(33, 17, 74, 50, 0);
    g.rect(64, 70, 12, 7, 3);
    g.rect(52, 77, 36, 3, 3);
    const widths = [58, 44, 62, 30, 52, 40];
    let ink = (s.t * 3) % (widths.reduce((a, w) => a + w, 0) + 60);
    widths.forEach((w, i) => {
      const done = Math.max(0, Math.min(w, ink));
      ink -= w;
      if (done > 0) g.rect(39, 23 + i * 7, done, 3, i === 0 ? 3 : 2);
      if (done > 0 && done < w && Math.floor(s.t / 3) % 2 === 0) g.rect(40 + done, 22 + i * 7, 3, 5, 3);
    });
    // The desk and a keyboard, with keys going down in turn.
    g.rect(14, 84, g.W - 28, 3, 3);
    g.rect(40, 90, 60, 13, 3);
    g.rect(42, 92, 56, 9, 0);
    const key = Math.floor(s.t / 2) % 21;
    for (let i = 0; i < 18; i++) {
      const down = i === (key * 7) % 18 && key < 16;
      g.rect(44 + (i % 9) * 6, 93 + Math.floor(i / 9) * 4, 4, 2, down ? 3 : 2);
    }

    const n = s.highlights.length;
    const active = hovered(s, page);
    s.highlights.forEach((h, i) => {
      const x = g.W / 2 - (n * 34 - 6) / 2 + i * 34, y = 124;
      const on = h === active;
      g.rect(x, y, 28, 28, 3);
      g.rect(x + 2, y + 2, 24, 24, on ? 3 : 0);
      glyph(g, GLYPHS[h.kind] ?? GLYPHS.other, x + 5, y + 5, on ? 0 : 3);
      if (on) g.rect(x + 10, y + 32, 8, 3, 3);
    });
  },

  caption: (s, page) => hovered(s, page)?.label ?? 'Highlights',
};

export default scene;
