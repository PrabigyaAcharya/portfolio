// research.ts — a point cloud of a tiered temple turning slowly, as a splat
// scene would. Hovering a paper swaps the object for one that fits its theme.

import type { Gfx, Shade } from '../games/types';
import { rng } from '../games/types';
import type { Page, Scene } from './types';

type Kind = 'cloud' | 'text' | 'cards';
interface Paper { kind: Kind; theme: string }
interface Data { papers: Record<string, Paper> }
interface State extends Data { points: Array<[number, number, number]>; angle: number; t: number }

/** Points on the surface of a three-tier temple: plinth, walls, sloped roofs. */
function temple(): Array<[number, number, number]> {
  const rand = rng(7);
  const pts: Array<[number, number, number]> = [];
  const ring = (y: number, hw: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const t = (rand() * 2 - 1) * hw;
      const side = Math.floor(rand() * 4);
      pts.push(side === 0 ? [t, y, hw] : side === 1 ? [t, y, -hw] : side === 2 ? [hw, y, t] : [-hw, y, t]);
    }
  };
  let y = 0;
  for (const hw of [36, 31, 26]) { ring(y, hw, 46); ring(y + 3, hw, 46); y += 4; }
  for (let tier = 0; tier < 3; tier++) {
    const wall = 17 - tier * 5;
    for (let h = 0; h < 12; h += 3) ring(y + h, wall, 16);
    y += 12;
    const eave = wall + 13, top = wall - 3;
    for (let h = 0; h <= 9; h++) ring(y + h, eave + (top - eave) * (h / 9), h === 0 ? 70 : 34);
    y += 10;
  }
  for (let h = 0; h < 12; h++) pts.push([0, y + h, 0]);
  return pts;
}

function cloud(s: State, g: Gfx) {
  const cos = Math.cos(s.angle), sin = Math.sin(s.angle);
  const drawn = s.points.map(([x, y, z]) => {
    const rx = x * cos + z * sin, rz = -x * sin + z * cos;
    return [g.W / 2 + rx * 1.3, 154 - y * 1.3 + rz * 0.34, rz] as const;
  }).sort((a, b) => a[2] - b[2]);
  for (const [px, py, depth] of drawn) {
    const shade: Shade = depth > 12 ? 3 : depth > -12 ? 2 : 1;
    g.rect(px, py, depth > 12 ? 2 : 1, depth > 12 ? 2 : 1, shade);
  }
}

/** Lines of text with some words blacked out, a few at a time. */
function maskedText(s: State, g: Gfx) {
  const rand = rng(11);
  for (let row = 0; row < 9; row++) {
    let x = 16;
    const y = 34 + row * 13;
    while (x < g.W - 24) {
      const w = 8 + Math.floor(rand() * 22);
      const masked = rand() < 0.3 && ((row * 7 + x + Math.floor(s.t / 20)) % 3 !== 0);
      g.rect(x, y, Math.min(w, g.W - 16 - x), masked ? 7 : 3, masked ? 3 : 2);
      x += w + 5;
    }
  }
}

/** Question cards, one of which keeps turning to the front. */
function cards(s: State, g: Gfx) {
  const front = Math.floor(s.t / 22) % 3;
  for (let i = 0; i < 3; i++) {
    const x = 18 + i * 12, y = 40 + i * 30;
    const on = i === front;
    g.rect(x, y, 92, 26, 3);
    g.rect(x + 2, y + 2, 88, 22, on ? 3 : 0);
    g.text('?', x + 12, y + 5, on ? 0 : 3, 'center', 16);
    g.rect(x + 26, y + 8, 54, 3, on ? 0 : 2);
    g.rect(x + 26, y + 15, 38, 3, on ? 0 : 2);
  }
}

const kindOf = (s: State, page: Page): Paper | null => (page.hover ? s.papers[page.hover] ?? null : null);

const scene: Scene<State, Data> = {
  create: (data) => ({ ...data, points: temple(), angle: 0.6, t: 0 }),
  tick(s) { s.t++; s.angle += 0.035; },
  draw(s, g, page) {
    g.clear(0);
    const kind = kindOf(s, page)?.kind ?? 'cloud';
    if (kind === 'text') maskedText(s, g);
    else if (kind === 'cards') cards(s, g);
    else cloud(s, g);
  },
  caption: (s, page) => kindOf(s, page)?.theme ?? 'A temple, as a point cloud',
};

export default scene;
