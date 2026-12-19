// now.ts — the lab monitor: the live loss curve and GPU load while a run is
// training, and a flat trace with a dozing lamp when the workstation is idle.

import type { Scene } from './types';
import { clip } from './types';

interface Lab {
  status?: string;
  sparkline?: Array<{ t: number; loss: number }>;
  latest?: { run_name?: string; epoch?: number; total_epochs?: number; gpu_util?: number } | null;
}
interface State { lab: Lab; t: number }

const training = (s: State) => s.lab.status === 'training';

const scene: Scene<State, { lab: Lab }> = {
  create: (data) => ({ lab: data.lab ?? {}, t: 0 }),
  tick(s) { s.t++; },
  event(s, name, detail) { if (name === 'lab-status' && detail && typeof detail === 'object') s.lab = detail as Lab; },

  draw(s, g) {
    g.clear(0);
    // The monitor.
    g.rect(10, 22, 120, 92, 3);
    g.rect(13, 25, 114, 86, 0);
    for (let x = 13; x < 127; x += 19) for (let y = 25; y < 111; y += 4) g.rect(x, y, 1, 1, 1);
    for (let y = 39; y < 111; y += 14) for (let x = 13; x < 127; x += 4) g.rect(x, y, 1, 1, 1);
    g.rect(58, 114, 24, 8, 3);
    g.rect(40, 122, 60, 4, 3);

    const losses = (s.lab.sparkline ?? []).map(p => p.loss).filter(Number.isFinite);
    if (training(s) && losses.length > 1) {
      const lo = Math.min(...losses), hi = Math.max(...losses), span = hi - lo || 1;
      losses.forEach((loss, i) => {
        const x = 16 + (i / (losses.length - 1)) * 106;
        const y = 104 - ((loss - lo) / span) * 70;
        g.rect(x, y, 2, 2, 3);
      });
      const util = Math.max(0, Math.min(100, s.lab.latest?.gpu_util ?? 0));
      g.text('GPU', 10, 136, 3);
      g.rect(36, 136, 94, 8, 3);
      g.rect(38, 138, 90, 4, 0);
      g.rect(38, 138, Math.round(0.9 * util), 4, 3);
      const { epoch, total_epochs } = s.lab.latest ?? {};
      if (epoch != null && total_epochs) g.text(`epoch ${epoch}/${total_epochs}`, 10, 150, 2);
    } else {
      // Idle: a flat trace with one slow blip crossing it.
      const sweep = (s.t * 2) % 114;
      for (let x = 0; x < 114; x += 2) {
        const near = Math.abs(x - sweep);
        g.rect(13 + x, 68 - (near < 4 ? 8 - near * 2 : 0), 2, 2, near < 16 ? 3 : 2);
      }
      const z = Math.floor(s.t / 10) % 4;
      for (let i = 0; i < z; i++) g.text('z', 92 + i * 9, 150 - i * 7, i === z - 1 ? 3 : 2);
      g.text('standby', 10, 150, 2);
    }
  },

  caption: (s) => (training(s) ? `Training ${clip(s.lab.latest?.run_name ?? 'a run', 22)}` : 'Lab idle'),
};

export default scene;
