// cv.ts — a side-scroller: a walker passes one signpost per position, and the
// page's scroll position is what moves the road.

import type { Gfx } from '../games/types';
import type { Scene } from './types';
import { clip } from './types';

interface Stop { org: string; role: string; when: string }
interface State { stops: Stop[]; x: number; target: number; stride: number }

const GAP = 96;        // LCD pixels between signposts
const GROUND = 142;
const WALKER_X = 22;
const AHEAD = 52;      // a signpost stands this far in front of the walker

function walker(g: Gfx, x: number, y: number, stride: number) {
  g.rect(x + 2, y - 16, 6, 6, 3);                 // head
  g.rect(x + 1, y - 10, 8, 7, 3);                 // body
  g.rect(x + 3, y - 14, 1, 1, 0);                 // eye
  const step = Math.floor(stride / 3) % 2;
  g.rect(x + 2, y - 3, 2, step ? 3 : 2, 3);       // legs
  g.rect(x + 6, y - 3, 2, step ? 2 : 3, 3);
  g.rect(x + (step ? 9 : -1), y - 8, 1, 3, 3);    // swinging arm
}

const scene: Scene<State, { stops: Stop[] }> = {
  create: (data) => ({ stops: data.stops, x: 0, target: 0, stride: 0 }),

  tick(s, page) {
    s.target = page.scroll * Math.max(0, s.stops.length - 1) * GAP;
    const gap = s.target - s.x;
    if (Math.abs(gap) < 0.5) { s.x = s.target; return; }
    s.x += gap * 0.25;
    s.stride++;
  },

  draw(s, g) {
    g.clear(0);
    // Clouds, slower still.
    for (let i = -1; i < 3; i++) {
      const cx = i * 110 - ((s.x / 8) % 110) + 20, cy = 22 + (i & 1) * 16;
      g.rect(cx + 6, cy, 22, 4, 1); g.rect(cx, cy + 4, 36, 5, 1);
    }
    // Far hills drift at a third of the road's speed.
    for (let i = -1; i < 4; i++) {
      const hx = i * 70 - ((s.x / 3) % 70);
      for (let r = 0; r < 14; r++) g.rect(hx + 35 - r * 2.5, 96 + r * 3, r * 5, 3, 1);
    }
    g.rect(0, GROUND, g.W, 3, 3);
    for (let dx = -((s.x) % 12); dx < g.W; dx += 12) g.rect(dx, GROUND + 7, 6, 2, 2);

    s.stops.forEach((stop, i) => {
      const px = WALKER_X + AHEAD + i * GAP - s.x;
      if (px < -70 || px > g.W + 70) return;
      g.rect(px, GROUND - 44, 2, 44, 3);                    // post
      g.rect(px - 38, GROUND - 64, 78, 22, 3);              // board
      g.rect(px - 36, GROUND - 62, 74, 18, 0);
      g.text(clip(stop.org, 11), px + 1, GROUND - 61, 3, 'center');
      g.text(clip(stop.when, 11), px + 1, GROUND - 53, 2, 'center');
    });

    walker(g, WALKER_X, GROUND, s.stride);
  },

  caption(s) {
    const at = s.stops[Math.round(s.x / GAP)];
    return at ? at.role : '';
  },
};

export default scene;
