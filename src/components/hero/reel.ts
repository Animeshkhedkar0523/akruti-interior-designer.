export const SCENE_W = 1600;
export const SCENE_H = 900;
export const REEL_DURATION = 11;

/**
 * Piecewise-linear keyframes: [reel seconds, film seconds]
 * 0–1 intro · 1–4.4 living room fly-through · 4.4–5.4 turn to kitchen
 * 5.4–7.8 hold (service card, then project fan) · 7.8–9.2 rise to overhead · 9.2–11 overview slides
 * TODO: Step through the real akruti-day.mp4 / akruti-night.mp4 once supplied and tune KEYS + TURN_WINDOW.
 */
export const KEYS: ReadonlyArray<readonly [number, number]> = [
  [0, 0],
  [1.0, 0.3],
  [4.4, 2.6],
  [5.4, 3.6],
  [7.8, 4.4],
  [9.2, 6.0],
  [11, 6.5],
];

export const TURN_WINDOW = { start: 4.4, end: 5.4, shiftX: -900 } as const;
export const VP = { x: 800, y: 455 } as const;
export const PLAN_TIMES = [6.4, 6.6, 6.9] as const;
export const PLAN_SCALES = [0.78, 0.89, 1.0] as const;

export const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);

export const lin = (t: number, a: number, b: number): number =>
  b === a ? 0 : clamp((t - a) / (b - a));

export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

export const easeOut = (x: number): number => 1 - Math.pow(1 - clamp(x), 3);

export const easeIn = (x: number): number => {
  const c = clamp(x);
  return c * c * c;
};

export const easeIO = (x: number): number => {
  const c = clamp(x);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

export function filmTimeFromReel(T: number): number {
  if (T <= KEYS[0][0]) return KEYS[0][1];
  for (let i = 0; i < KEYS.length - 1; i++) {
    const [t0, f0] = KEYS[i];
    const [t1, f1] = KEYS[i + 1];
    if (T <= t1) {
      return mix(f0, f1, lin(T, t0, t1));
    }
  }
  return KEYS[KEYS.length - 1][1];
}

export function getSceneMetrics(viewportW: number, viewportH: number) {
  const S = Math.max(viewportW / SCENE_W, viewportH / SCENE_H);
  const VW = viewportW / S;
  const VX0 = SCENE_W / 2 - VW / 2;
  const narrow = VW < 760;
  const tight = VW < 560;
  return { S, VW, VX0, narrow, tight };
}

export function fx(x: number, w: number, VX0: number, VW: number, pad = 24): number {
  return Math.min(Math.max(x, VX0 + pad), VX0 + VW - w - pad);
}

export function show(
  el: HTMLElement | null,
  opacity: number,
  transform: string,
  blurPx = 0
): void {
  if (!el) return;
  const op = clamp(opacity, 0, 1);
  el.style.opacity = op.toFixed(4);
  el.style.visibility = op < 0.01 ? 'hidden' : 'visible';
  el.style.transform = transform;
  el.style.filter = blurPx > 0.08 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
}

export function placeSign(
  el: HTMLElement | null,
  q: number,
  off: { x: number; y: number },
  basePx: number,
  fadeIn: number,
  turn: number
): void {
  if (!el) return;
  const s = 1 / Math.max(0.06, 1 - q);
  const x = VP.x + turn * TURN_WINDOW.shiftX + off.x * s;
  const y = VP.y + off.y * s;
  const blur = Math.max(0, s - 2.6) * 1.6;
  const op = clamp(fadeIn) * (1 - lin(s, 5.5, 9));
  el.style.fontSize = `${basePx}px`;
  show(
    el,
    op,
    `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) scale(${s.toFixed(3)})`,
    blur / s
  );
}

export function setInteractive(el: HTMLElement | null, interactive: boolean): void {
  if (!el) return;
  el.style.pointerEvents = interactive ? 'auto' : 'none';
  const focusables = el.querySelectorAll<HTMLElement>('a, button');
  focusables.forEach((node) => {
    node.tabIndex = interactive ? 0 : -1;
  });
}
