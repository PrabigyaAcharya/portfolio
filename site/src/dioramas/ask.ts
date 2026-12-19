// ask.ts — the desk clerk behind the Ask box: it blinks while it waits for a
// question, hunts along its eye-line while the answer is fetched, and talks
// when one arrives.

import type { Gfx } from '../games/types';
import type { Scene } from './types';

type Mood = 'idle' | 'waiting' | 'answered' | 'error';
interface State { mood: Mood; since: number; t: number }

const MOODS: Mood[] = ['idle', 'waiting', 'answered', 'error'];

function bubble(g: Gfx, text: string) {
  g.rect(84, 14, 44, 22, 3);
  g.rect(86, 16, 40, 18, 0);
  g.rect(90, 36, 6, 3, 3);
  g.rect(88, 39, 3, 3, 3);
  g.text(text, 106, 21, 3, 'center');
}

const scene: Scene<State, unknown> = {
  create: () => ({ mood: 'idle', since: 0, t: 0 }),

  tick(s) {
    s.t++;
    // It has said its piece: back to waiting for the next question.
    if ((s.mood === 'answered' || s.mood === 'error') && s.t - s.since > 60) s.mood = 'idle';
  },

  event(s, name, detail) {
    if (name !== 'ask-state' || !MOODS.includes(detail as Mood)) return;
    s.mood = detail as Mood;
    s.since = s.t;
  },

  draw(s, g) {
    g.clear(0);
    const bob = s.mood === 'waiting' ? 0 : Math.floor(s.t / 12) % 2;
    const top = 48 + bob;
    // Antenna, head, neck, shoulders.
    g.rect(69, top - 12, 2, 12, 3);
    g.rect(66, top - 16, 8, 5, s.mood === 'waiting' && Math.floor(s.t / 3) % 2 ? 1 : 3);
    g.rect(30, top, 80, 62, 3);
    g.rect(33, top + 3, 74, 56, 0);
    g.rect(62, top + 62, 16, 8, 3);
    g.rect(22, top + 70, 96, 40, 3);
    g.rect(25, top + 73, 90, 37, 0);
    for (let i = 0; i < 5; i++) g.rect(34 + i * 16, top + 82, 8, 3, i === Math.floor(s.t / 5) % 5 && s.mood !== 'idle' ? 3 : 1);

    // Eyes.
    const blink = s.mood === 'idle' && s.t % 46 < 3;
    if (s.mood === 'waiting') {
      const look = Math.round(Math.sin(s.t / 3) * 6);
      for (const ex of [46, 82]) { g.rect(ex, top + 16, 14, 14, 3); g.rect(ex + 2, top + 18, 10, 10, 0); g.rect(ex + 5 + look, top + 21, 4, 4, 3); }
    } else if (s.mood === 'error') {
      for (const ex of [46, 82]) { g.rect(ex, top + 22, 14, 3, 3); }
    } else {
      for (const ex of [46, 82]) g.rect(ex, top + (blink ? 22 : 16), 14, blink ? 3 : 14, 3);
      if (!blink) for (const ex of [46, 82]) g.rect(ex + 3, top + 19, 4, 4, 0);
    }

    // Mouth.
    if (s.mood === 'answered') {
      const open = [2, 8, 4, 10, 3][Math.floor(s.t / 2) % 5];
      g.rect(56, top + 42 - open / 2, 28, open, 3);
    } else if (s.mood === 'error') {
      g.rect(58, top + 44, 24, 3, 3); g.rect(56, top + 47, 3, 3, 3); g.rect(81, top + 47, 3, 3, 3);
    } else {
      g.rect(58, top + 42, 24, 3, 3);
    }

    if (s.mood === 'waiting') bubble(g, '.'.repeat(1 + (Math.floor(s.t / 4) % 3)));
    else if (s.mood === 'answered') bubble(g, '!');
    else if (s.mood === 'error') bubble(g, '?');
  },

  caption: (s) => ({ idle: 'Ask me anything', waiting: 'Searching the site', answered: 'Found it', error: 'No luck' }[s.mood]),
};

export default scene;
