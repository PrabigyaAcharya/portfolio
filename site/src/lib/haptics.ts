// haptics.ts — a short tick when a handheld control is pressed.
// Android browsers have navigator.vibrate. iOS Safari does not, but toggling a
// native switch control gives the system's own tick (Safari 17.4+), so there a
// hidden switch is toggled inside the tap. Anywhere else this does nothing.

const canVibrate = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

let switchLabel: HTMLLabelElement | null = null;
function iosTick() {
  if (!switchLabel) {
    switchLabel = document.createElement('label');
    switchLabel.setAttribute('aria-hidden', 'true');
    switchLabel.style.display = 'none';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.setAttribute('switch', '');
    input.tabIndex = -1;
    switchLabel.append(input);
  }
  // Router swaps replace <body>, so put it back when it has gone.
  if (!switchLabel.isConnected) document.head.append(switchLabel);
  switchLabel.click();
}

/**
 * Tick on every press of an element matching `selector`. Listens on the
 * document, so it keeps working across client-side page swaps; call it once.
 */
export function hapticsFor(selector: string) {
  const hit = (e: Event) => {
    const el = e.target instanceof Element ? e.target.closest(selector) : null;
    return !!el && !(el instanceof HTMLButtonElement && el.disabled);
  };
  if (canVibrate) {
    // On the way down, like a real button.
    document.addEventListener('pointerdown', (e) => { if (hit(e)) navigator.vibrate(12); }, { passive: true });
  } else if (window.matchMedia('(pointer: coarse)').matches) {
    // The switch tick only fires from inside a tap, so it comes on release.
    // Capture phase: the router may cancel the click to navigate.
    document.addEventListener('click', (e) => { if (e.isTrusted && hit(e)) iosTick(); }, true);
  }
}
