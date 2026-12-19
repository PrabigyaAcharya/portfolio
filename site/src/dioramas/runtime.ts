// runtime.ts — runs one scene on the diorama canvas at a fixed 15 Hz, drawing
// in the four LCD shades through the same surface the cartridges use.

import { makeGfx } from '../games/runtime';
import type { Page, Scene } from './types';

export const W = 140;
export const H = 180;
const SCALE = 2;
const STEP = 1000 / 15;

export interface Running {
  event(name: string, detail: unknown): void;
  /** Animate, or hold one frame (reduced motion, hidden tab). */
  setMoving(moving: boolean): void;
  stop(): void;
}

export function runScene(
  canvas: HTMLCanvasElement,
  scene: Scene,
  data: unknown,
  page: () => Page,
  onCaption: (text: string) => void,
  moving: boolean,
): Running {
  const surface = makeGfx(canvas, W, H, SCALE);
  const state = scene.create(data);
  let raf = 0;
  let last = 0;
  let owed = 0;
  let stopped = false;
  let caption = '';

  const paint = () => {
    const p = page();
    scene.draw(state, surface.g, p);
    const next = scene.caption(state, p);
    if (next !== caption) { caption = next; onCaption(next); }
  };
  const step = () => { surface.frame++; scene.tick(state, page()); };

  const loop = (now: number) => {
    if (stopped) return;
    owed += Math.min(now - (last || now), 250);
    last = now;
    let ticked = false;
    while (owed >= STEP) { step(); owed -= STEP; ticked = true; }
    if (ticked) paint();
    raf = requestAnimationFrame(loop);
  };

  // A still frame is taken a little way in, so every scene has settled.
  const still = () => { for (let i = 0; i < 24; i++) step(); paint(); };

  const setMoving = (on: boolean) => {
    cancelAnimationFrame(raf);
    last = 0;
    if (stopped) return;
    if (on) raf = requestAnimationFrame(loop); else still();
  };
  setMoving(moving);
  // Repaint once the pixel font arrives.
  document.fonts?.ready.then(() => { if (!stopped) paint(); });

  return {
    event(name, detail) { scene.event?.(state, name, detail); if (!stopped) paint(); },
    setMoving,
    stop() { stopped = true; cancelAnimationFrame(raf); },
  };
}

export type Tab = 'home' | 'research' | 'notebook' | 'now' | 'cv' | 'ask';

/** Each tab's scene, loaded on demand. */
export const scenes: Record<Tab, () => Promise<Scene>> = {
  home:     () => import('./home').then(m => m.default),
  research: () => import('./research').then(m => m.default),
  notebook: () => import('./notebook').then(m => m.default),
  now:      () => import('./now').then(m => m.default),
  cv:       () => import('./cv').then(m => m.default),
  ask:      () => import('./ask').then(m => m.default),
};
