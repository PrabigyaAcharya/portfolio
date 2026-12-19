// notebook.ts — a notebook page writing itself: a post's title, then its
// lines. It works through the posts in turn, or the one being hovered.

import type { Scene } from './types';
import { wrap } from './types';

interface Post { slug: string; title: string; date: string }
interface State { posts: Post[]; at: number; typed: number; hovered: string | null }

const BODY_LINES = 7;
const HOLD = 30;

const lengths = (title: string[]) => title.join('').length;

const scene: Scene<State, { posts: Post[] }> = {
  create: (data) => ({ posts: data.posts, at: 0, typed: 0, hovered: null }),

  tick(s, page) {
    if (!s.posts.length) return;
    if (page.hover !== s.hovered) {
      s.hovered = page.hover;
      const found = s.posts.findIndex(p => p.slug === page.hover);
      if (found !== -1) { s.at = found; s.typed = 0; }
    }
    s.typed++;
    const total = lengths(wrap(s.posts[s.at].title, 15, 3)) + BODY_LINES * 8 + HOLD;
    if (s.typed > total && !s.hovered) { s.at = (s.at + 1) % s.posts.length; s.typed = 0; }
  },

  draw(s, g) {
    g.clear(0);
    // The page, with a spiral binding down the left edge.
    g.rect(14, 10, 116, 160, 3);
    g.rect(16, 12, 112, 156, 0);
    for (let y = 18; y < 164; y += 10) { g.rect(10, y, 10, 3, 3); g.rect(20, y, 2, 3, 0); }
    const post = s.posts[s.at];
    if (!post) return;

    const title = wrap(post.title, 15, 3);
    let left = s.typed;
    let cursor: [number, number] = [30, 22];
    title.forEach((line, i) => {
      const shown = line.slice(0, Math.max(0, left));
      left -= line.length;
      g.text(shown, 30, 22 + i * 10, 3);
      if (shown.length && left <= 0) cursor = [30 + shown.length * 6.4, 22 + i * 10];
    });
    const top = 22 + title.length * 10 + 6;
    g.rect(30, top - 4, 90, 2, left > 0 ? 3 : 1);

    for (let i = 0; i < BODY_LINES; i++) {
      const width = [88, 80, 86, 62, 88, 74, 40][i];
      const done = Math.max(0, Math.min(1, left / 8));
      left -= 8;
      if (done > 0) g.rect(30, top + 4 + i * 11, Math.round(width * done), 3, 2);
      if (done > 0 && done < 1) cursor = [30 + Math.round(width * done) + 2, top + 1 + i * 11];
    }
    if (Math.floor(g.frame / 4) % 2 === 0) g.rect(cursor[0], cursor[1], 4, 8, 3);
  },

  caption: (s) => s.posts[s.at]?.date ?? '',
};

export default scene;
