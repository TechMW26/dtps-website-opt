// New Year festive theme switch.
// Shows automatically between START and END (IST).
// Force it with NEXT_PUBLIC_NY_THEME=on or turn it off with NEXT_PUBLIC_NY_THEME=off.

export const NY_THEME_START = '2026-12-29T00:00:00+05:30';
export const NY_THEME_END = '2027-01-11T00:00:00+05:30';

export function isNewYearSeason(now: number = Date.now()): boolean {
  const flag = process.env.NEXT_PUBLIC_NY_THEME;
  if (flag === 'off') return false;
  if (flag === 'on') return true;
  return now >= new Date(NY_THEME_START).getTime() && now < new Date(NY_THEME_END).getTime();
}

export const NY_CONFETTI_EVENT = 'dtps:ny-confetti';

/** Fire a confetti burst: fireNewYearConfetti(x, y) */
export function fireNewYearConfetti(x?: number, y?: number) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(NY_CONFETTI_EVENT, { detail: { x, y } }));
}
