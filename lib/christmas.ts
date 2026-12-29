// Christmas festive theme switch.
// Shows automatically between START and END (IST).
// Force it with NEXT_PUBLIC_XMAS_THEME=on or turn it off with NEXT_PUBLIC_XMAS_THEME=off.

export const XMAS_THEME_START = '2026-12-15T00:00:00+05:30';
// Ends when the New Year theme starts (see lib/newyear.ts).
export const XMAS_THEME_END = '2026-12-29T00:00:00+05:30';

export function isChristmasSeason(now: number = Date.now()): boolean {
  const flag = process.env.NEXT_PUBLIC_XMAS_THEME;
  if (flag === 'off') return false;
  if (flag === 'on') return true;
  return now >= new Date(XMAS_THEME_START).getTime() && now < new Date(XMAS_THEME_END).getTime();
}

export const XMAS_MAGIC_EVENT = 'dtps:xmas-magic';

/** Fire a burst of gifts + sparkles: fireChristmasMagic(x, y) */
export function fireChristmasMagic(x?: number, y?: number) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(XMAS_MAGIC_EVENT, { detail: { x, y } }));
}
