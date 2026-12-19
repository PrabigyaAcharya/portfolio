// types.ts — the contract between the diorama frame and each tab's scene.
// A scene is a small animated picture of what its tab is about. It is
// decoration: it can read the page (scroll, hovered item) but never drives it.

import type { Gfx } from '../games/types';

/** What the page is doing right now. */
export interface Page {
  /** How far the LCD is scrolled, 0 at the top to 1 at the bottom. */
  scroll: number;
  /** `data-diorama` of the hovered or focused item, if any. */
  hover: string | null;
}

export interface Scene<S = any, D = any> {
  /** `data` is this tab's slice of the JSON that Diorama.astro builds from content/. */
  create(data: D): S;
  tick(state: S, page: Page): void;
  draw(state: S, g: Gfx, page: Page): void;
  /** One line under the picture. */
  caption(state: S, page: Page): string;
  /** Page events forwarded by the frame: `lab-status`, `ask-state`. */
  event?(state: S, name: string, detail: unknown): void;
}

/** Text cut to what fits `max` LCD characters. */
export const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}.` : text);

/** Words wrapped into lines of at most `max` characters. */
export function wrap(text: string, max: number, lines: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    if (line && (line + ' ' + word).length > max) { out.push(line); line = word; }
    else line = line ? `${line} ${word}` : word;
  }
  if (line) out.push(line);
  if (out.length > lines) { out.length = lines; out[lines - 1] = clip(`${out[lines - 1]}...`, max); }
  return out.map(l => clip(l, max));
}
