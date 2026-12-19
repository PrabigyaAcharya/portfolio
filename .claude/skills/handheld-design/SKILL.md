---
name: handheld-design
description: The complete visual design system for this portfolio — a retro handheld console. Covers the shell/bezel/LCD palette, the three typefaces, materials (grain, LCD inset, domed buttons), motion, the Screen layout and LCD primitives, and what to keep out. Use this skill whenever writing or editing any HTML, CSS, Astro component, page layout, or visual element in site/, including small tweaks like spacing, link styles, or adding a new page. Also use it when reviewing visual output or screenshots.
---

# Handheld design system

The site is a handheld console. `/` shows the device floating on a warm-grey ground; clicking it "switches it on". Every other page is the handheld's screen filling the window: a lilac **bezel** framing an unlit olive **LCD**, a tab strip inside the screen, and printed lettering on the shell. The palette and layout are borrowed from an original-model handheld; **the trademarks are not** — no brand names, logos or slogans from real hardware, ever.

Source handoff: `handoff/DESIGN.md` and `handoff/reference/*.html` (the reference HTML uses a canvas runtime — `<sc-if>`, `{{holes}}` — ignore that; the markup and CSS are the spec).

## Tokens (`site/src/styles/tokens.css`)

Every colour goes through a token; never put a raw hex in a component. The only exceptions are the extrusion-face colour ramp (computed from `--shell-edge-near/far` with `color-mix`) and the Shiki theme object in `astro.config.mjs`, which can't read CSS variables.

| token | hex | use |
|---|---|---|
| `--shell` | `#d3cfc7` | page ground, device body |
| `--shell-edge-near` → `--shell-edge-far` | `#cbc6be` → `#9b968e` | 13 extrusion faces, front to back |
| `--bezel` | `#9a94ab` | screen surround |
| `--screen` | `#aaa82c` | unlit LCD — the ground for all reading |
| `--screen-edge` | `#8f8d24` | LCD inner ring; tab hover ground |
| `--screen-ink` | `#2f3317` | **all** text on the LCD (5.2:1 on `--screen`) |
| `--screen-lit` / `--screen-lit-ink` | `#9bbc0f` / `#0f380f` | landing hover "powered on" state only |
| `--print-blue` | `#2b35a6` | lettering printed on the shell (6.2:1 on `--shell`) |
| `--print-blue-deep` | `#1b2275` | lettering on the **bezel** — plain blue is only 3.3:1 there |
| `--magenta` (+ `-hi/-lo/-shadow/-letter`) | `#b2386f` | A/B buttons, top pinstripe |
| `--lozenge` (+ `-shadow`) | `#a9a4ae` | select/start buttons, key hints; idle LED |
| `--pad` | `#2a2a2d` | d-pad |
| `--led` | `#c23a2b` | battery light — lit only while the lab is training |

Two shells, one screen. The grey handheld is the light theme; the **black edition** is dark mode. Shell, bezel, lettering and button tokens are `light-dark(grey, black)` pairs in `tokens.css`, so they follow `color-scheme`: the system preference by default, overridden by `[data-theme="light"|"dark"]` on `<html>`. The LCD tokens are not paired; `.lcd` and `.dev-lcd` set `color-scheme: light`, so the screen is the same olive glass in both. The page behind the device is `--ground` (equal to `--shell` in grey, darker than the shell in black so the device still separates from it).

- The only switch is the **A button on the landing handheld** (label "Theme"): a real `<button data-theme-toggle aria-pressed>` with `aria-label="Dark mode"`. It renders `disabled`, and its script enables it, so without JS the shell just follows the system. The inside view has no toggle. The choice is stored in `localStorage.theme` and applied before paint on every page by an inline script in `Base.astro`. A button can't sit inside a link, so the device body is a `<div>`. The link is an absolutely positioned `.device-link` layer under the decoration, the decoration is `pointer-events: none`, and `.dev-controls` and `.dev-bottom` sit at `translateZ(1px)` with `pointer-events: auto` on their links and button, so the controls win the hit test.
- Any new shell-side colour must be a `light-dark()` pair; check both shells before calling a change done.

Contrast rules: reading text on the LCD is always `--screen-ink` on `--screen` (or inverted). `--screen-ink-soft` is for placeholders only (2.6:1). Never put blue or magenta text on the LCD or on `--screen-deep`. Verify any new pairing (4.5:1 body, 3:1 large).

## Typography

- **Silkscreen** 400/700 (`--font-lcd`) — LCD headings (`h1`, `h2`), the tab strip, key hints, buttons, dates and small on-screen labels. **Never body copy.**
- **Jost** italic 600/700 (`--font-print`) — anything "printed on the shell": wordmark, landing byline.
- **Public Sans** 400/500/600 (`--font-body`) — all reading text, 16–17px, line-height 1.5–1.65. `h3` and row titles are Public Sans 600.
- Code uses the system monospace stack (`--font-code`).

## Materials and shapes

- Device and bezel corners are large bottom-right only: `--radius-device` (`16px 16px 84px 16px`) on the landing device; the full-window bezel uses `0 0 64px 0`.
- Shell grain: `--shell-grain`. LCD inset: `--lcd-inset`. Bezel bevel: `--bezel-bevel` (the full-window bezel has no drop shadow).
- Pinstripe under the bezel top edge: 3px magenta over 3px blue (`.pinstripe`).
- CRT glass over the whole LCD (`.lcd::after`): 1-on-2-off ink scanlines, a fainter vertical dot-matrix grid, a radial vignette plus inset tube shadow; `.lcd::before` is a faint scan band rolling down every 9s in `steps(270)` (30 moves a second: smooth, at a sixth of the per-frame cost) (off ≤700px and under reduced motion). `.lcd-scroll` text gets a ±0.6px magenta/blue phosphor fringe. All of it is `pointer-events: none` and hidden in print. Keep it subtle — body copy must stay AA readable.
- On the LCD, rules are 3px solid ink (`--rule-ink`); left-rule blocks are 4px (`.ink-rule`). No hairlines, no shadows, no rounded corners inside the screen.
- D-pad arms are ribbed with `repeating-linear-gradient` and have a centre dimple; A/B are domed (radial highlight at 35% 28%, 4px hard shadow, engraved letters).

## Layout

- `/` — `src/pages/index.astro` + `src/components/Handheld.astro`. The device body is a `<div>` with a full-size `a.device-link` to `/home` underneath; the bezel, LCD, wordmark and speaker are `aria-hidden` decoration, but the controls are real: d-pad Work/Notes/CV/Now are links to `/research`, `/notebook`, `/cv`, `/now`, but with JS they **preview** the section on the device's own LCD instead (a "trailer": Silkscreen section title + up to 3 square-bulleted, single-line ellipsised lines, built at build time from `content/`, with "Press start" kept below; panels swap with a 3-step fade). Pressing the lit arm again returns to the title screen, the arrow keys press the arms, and a visually-hidden live region announces the preview; **B = Start** (and the device body) opens whatever is on screen, `/home` by default; **A = Theme** (button, see above); lozenges → `site.links.github` / `site.links.scholar`. Each control has a pressed state: the domes sink onto their shadow, the arms darken and their labels nudge in, the lozenges drop 2px. A visually-hidden nav lists the routes for crawlers.
- Everything else uses `src/layouts/Screen.astro` with an `active` tab prop. The tabs are real `<a>` links to real routes (`/home /research /notebook /now /cv /ask`). Pages outside the tab set either light their parent tab (colophon → CV, posts → Notebook) or none (404).
- The bezel fills the whole window edge to edge (no grey margin) and is a thin purple border (~10px) around the LCD. Like the device body, only its bottom-right corner curves (64px desktop, 28px phone), letting the shell ground show through; the LCD inside keeps square 4px corners. Keep a few px between the LCD corner and that curve — clearance ≈ R − √((R−dx)² + (R−dy)²). Top bar, left to right: the round red-tinted **power button** (links back to `/`, "Switch off"; red `--led` icon on lozenge plastic mixed with `--led`), the lab LED (no visible text; the state is in a visually-hidden live region and the `title`), the pinstripe stretching across all remaining width, and the wordmark at the far right (hidden ≤700px; the pinstripe stays). The bottom band is empty bezel (44px, matching the top bar) so the LCD corner clears the curve. Key hints (← → Browse, Enter Ask, Esc Back) are drawn **on the LCD** at the right end of the tab row (`.tab-row` holds `nav.tabs` and `ul.key-hints` above one ink rule), as 12px Silkscreen labels with 26px, 2px ink-outlined keys; they wrap below the tabs on narrow screens.
- The LCD frame (`.lcd`) never scrolls; its child `.lcd-scroll` does, 4px inside the edge ring. Its scrollbar is pixel art (dotted ink rail, block ink thumb with grip lines) Note Chromium ignores `::-webkit-scrollbar` once `scrollbar-color` is set, so the standard properties are only an `@supports` fallback.
- Desktop: the window never scrolls; the LCD scrolls internally. ≤700px the page stays a handheld and the window still never scrolls: the shell fills it, the bezel (8px corners, 30px bottom-right) and LCD take the upper part, and a control deck (`nav.deck` in `Screen.astro`, styled in `global.css`) sits beneath with the wordmark, d-pad, A/B, lozenges and speaker. The deck is real navigation: d-pad left/right are links to the previous/next tab (their arms carry the short tab name), up/down are buttons that scroll the LCD (rendered `disabled`, enabled by script), B is Home (Off, to `/`, on Home itself), A is Ask, the lozenges are GitHub and Scholar. The bezel wordmark and key hints hide. Every deck control, and every control on the landing device, gives a short haptic tick on touch (`src/lib/haptics.ts`: `navigator.vibrate` on Android, a hidden native switch toggled inside the tap on iOS Safari 17.4+, nothing elsewhere). Under 520px tall (a phone on its side) the deck hides and the screen takes the window.
- Content sits in `.view` (max 980px); prose in `.prose` (68ch).

## LCD primitives (`global.css`)

Use these before inventing anything:

- `.lcd-display` — giant Silkscreen name with a 5px hard `--screen-deep` shadow (Home, 404 only).
- `.lcd-lede`, `.lcd-small`, `.lcd-label` — large lede, 15px secondary, Silkscreen 11px label.
- `.lcd-btn` — 3px ink outline button; also used on `<summary>` for `<details>` toggles (abstract, BibTeX), which keeps them working without JS.
- `.lcd-rows` > `li` > `a.lcd-row` (`.row-main/.row-title/.row-sub/.row-meta`) — ruled list rows for posts and links.
- `.ink-list` — ruled plain list. `.chip-list`, `.tag` — 2px outlined Silkscreen chips.
- `.lcd-input` — bottom-ruled input, no box.
- `.cursor.blink` — block cursor.

## Motion and interaction

- Landing turn: the device rests angled (`rotateY(-32deg) rotateX(8deg)`, perspective 1400px) and turns to face the viewer only while hovered or focused, swinging back when the pointer leaves — a `.9s cubic-bezier(.45,0,.15,1)` transition, never an autoplay loop. Hover is read off the untransformed `.scale` wrapper so the turning device can't slip out from under the cursor. Idle float: an eased sine `translateY(0 → -8px)` over 7s, in eight keyframe segments of `steps(13, end)` each, so it moves in sub-pixel increments about 15 times a second. That looks smooth at a quarter of the compositing cost of a per-frame animation (the 3D device is many layers). Hover/focus also lights the screen with a `.4s ease` colour change. **No scale or lift on hover.**
- Motion is smooth, never visibly stepped or jerky. On the LCD, hovers invert ink and screen with a short fade (`--invert`, `.14s ease-out`). The active tab is permanently inverted. Panel changes and the game boot fade in with `ease-out`.
- Continuous animations must stay cheap: anything that moves forever (the float, the scan band) updates on a `steps()` budget fine enough to look smooth, never every display frame. Measure GPU time before adding one.
- The block cursor blinks with `steps(1,end)`.
- Landing → screen uses a cross-document View Transition on `view-transition-name: lcd` (CSS only).
- `prefers-reduced-motion`: kill the idle float, the blink, the transitions and the view transition. The hover turn may stay. Below 700px (no hover) the device simply faces the viewer.
- Inside pages show no game: the right side of the LCD stays empty. Games play only on the landing handheld.
- Cursors: inside `.screen-wrap` the pointer is a 2× pixel-art arrow, and a pixel hand on anything clickable (ink outline, `--screen-hi` fill, SVG data URIs ≤32px). Text fields keep the native I-beam. The landing page keeps the system cursor. The arrow sits on `html:has(.screen-wrap)`, and tab changes must never be full document loads (see the ClientRouter note below), or the system arrow flashes while the cursor image is decoded again.
- Inside pages use Astro's `<ClientRouter />` (passed into `Base.astro`'s `head` slot by `Screen.astro`) with `transition:animate="none"`: tabs stay real links, but swap in one document. The landing page has no router, so entering and leaving it are full loads that keep the CSS cross-document LCD transition. Inside-page scripts must survive swaps: run per-page setup on `astro:page-load`, register document-level listeners once and query the current page inside them, and navigate with `navigate()` from `astro:transitions/client`. `Base.astro` re-applies `data-theme` on `astro:after-swap`.
- Keyboard (Screen.astro): ← → previous/next tab, Enter → Ask (focuses the input when already there), Esc → Home. Ignored while typing, with modifiers, or when Enter lands on a link/button/summary. Game keys (landing only, while a cartridge is selected): arrows, Z/Space = A, X = B, Enter = Start. Document changes in the colophon.

## Cartridges and games

- Dioramas (`Diorama.astro` inside `.lcd`, not the scroller; scenes in `src/dioramas/`): a 280×360 ink-ruled picture on the right of the screen with a one-line Silkscreen caption, showing one animated 8-bit scene per tab at 15 Hz in the four LCD shades (same drawing surface as the cartridges, `makeGfx` in `games/runtime.ts`). Home: a desk and monitor over one tile per highlight; Research: a turning point-cloud temple; Notebook: a page writing itself; Now: the lab monitor; CV: a walker passing a signpost per position; Ask: a desk clerk. Each reads the page and never drives it: scroll position (the CV walk), the hovered or focused `[data-diorama]` item (highlight tiles, a paper's theme object, a post's title), and the `lab-status` and `ask-state` document events. Decorative: `aria-hidden`, no pointer events, never takes the keyboard. It persists across tab swaps and steps in with a 3-frame fade. It sits as a second column beside the page: level with the top of the content and a fixed 36px gutter right of the 980px measure (never pinned to the window edge). Shown only ≥1440×660, where that column fits inside the tab rule; rendered `hidden` and shown by its script, so there is none without JS; one still frame under `prefers-reduced-motion`; hidden in print. Scene data is built from `content/` into a JSON block, never hardcoded in a scene.
- Drawer (`Cartridges.astro`, landing only): a shell-plastic tray pinned to the window's right edge with only a vertical "Cartridges" handle showing. It slides open (`.32s cubic-bezier(.2,.8,.2,1)`) on hover, keyboard focus or a tap on the handle (`aria-expanded`); closed, the tray is `visibility: hidden` so its cartridges leave the tab order. ≤700px it sits below the device and the handle toggles it. Rendered `hidden` and shown by the script, so there is none without JS. A cartridge is shell plastic (`--shell` + grain, ribbed grip at the top, contacts along the bottom, hard `--shell-edge-far` shadow) with a recessed `--screen` label: magenta/blue pinstripe, an 8×8 ink pixel glyph, Silkscreen title, one Public Sans line. No real-hardware cartridge lettering or shapes. Hover/focus inverts the label like an LCD control; the selected one stays inverted with a print-blue outline (`aria-pressed`).
- Selecting: nothing is added to the device and nothing flies. Picking a cartridge boots its game on `.dev-game`; picking it again stops it. `.scale.has-cart` keeps the device facing you and the LCD unlit olive. While one is selected, the d-pad, A and B (and the keys) drive the game, `.device-link` is `inert`, the theme button is paused, and the lozenges stay links. The selected id lives in `localStorage.cartridge`.
- Games (`src/games/`): a 120×100 canvas stored at 2× and shown at 240×200 with `image-rendering: pixelated`, drawn only in four shades read from tokens (`--screen`, `--screen-deep`, `--screen-ink-soft`, `--screen-ink`) and Silkscreen text. Never raw colours. A fixed 30 Hz tick; title, play and game-over screens come from `runtime.ts`; each game is lazy-loaded and has an autopilot for attract mode. Games are original. Never recreate a specific existing game.

## Portrait

- `Portrait.astro`: a hand-drawn 64×64 cartoon sprite (`content/portrait.txt`, four ink levels), turned into an ink alpha mask by `scripts/build-portrait.ts` and painted with `mask-image` over `var(--screen-ink)`. Use only whole multiples of the sprite side (192 on `/home`, 128 on the landing title screen and on phones: 3 and 2 screen pixels per sprite pixel) so pixels stay square. Without a mask it renders a dotted-ink `TODO(prabigya)` frame.
- Focus: 3px `--print-blue` outline on the shell, 3px ink outline inside the LCD; LCD controls show focus by inverting.

## Keep out

- No brand lettering or slogans from real hardware.
- No emoji, no generic SaaS card grids, no gradient washes outside the materials above, no drop-shadow cards on the LCD.
- No second accent colour on the screen — the LCD is monochrome. Code highlighting is monochrome too (weight/italic/underline only).
- Don't hardcode personal copy in components; it comes from `content/` (see the content-schema skill).

## Self-check before finishing any visual task

Screenshot at 1440×900 and 390×844 (and 360px wide), and compare against `handoff/reference/`. Check: does it still read as one physical device? Is every on-screen colour ink or screen? Does it work with JS disabled (tabs navigate, `<details>` open, Ask falls back to mailto)? Is anything a stock web component wearing a costume? Remove one thing.
