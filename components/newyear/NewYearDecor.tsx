'use client';

import { useEffect, useId, useState, type CSSProperties } from 'react';
import { NY_CONFETTI_EVENT, fireNewYearConfetti, isNewYearSeason } from '@/lib/newyear';
import styles from './NewYear.module.css';

type Vars = CSSProperties & Record<`--${string}`, string | number | null | undefined>;

/** true only on the client, during the New Year window (avoids hydration mismatch). */
export function useNewYearSeason() {
  const [active, setActive] = useState(false);
  useEffect(() => {
    setActive(isNewYearSeason());
  }, []);
  return active;
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function useSideGutter() {
  const [w, setW] = useState(0);
  useEffect(() => {
    const calc = () => {
      const vw = window.innerWidth;
      setW(vw < 768 ? 0 : vw < 1024 ? 40 : vw < 1280 ? 96 : 116);
    };
    calc();
    window.addEventListener('resize', calc);
    return () => window.removeEventListener('resize', calc);
  }, []);
  return w;
}

/* ================= Numbers made of healthy food (and one junk-food 6) ================= */

type DigitChar = '2' | '0' | '6' | '7';
type Food =
  | 'broccoli' | 'peas' | 'spinach' | 'cucumber' | 'kiwi' | 'lemon'
  | 'carrot' | 'tomato' | 'mint' | 'donut' | 'fries' | 'pizza';

// Points along the middle line of each number (100 x 140 box). Each point gets one food piece.
const DIGIT_POINTS: Record<DigitChar, [number, number][]> = {
  '2': [[26.0, 44.0], [29.8, 33.4], [39.1, 26.8], [50.3, 24.2], [61.6, 25.5], [71.4, 31.3], [76.0, 41.6], [74.5, 52.9], [69.3, 63.1], [62.4, 72.3], [54.8, 80.9], [46.9, 89.3], [39.0, 97.7], [31.3, 106.2], [34.5, 110.0], [46.0, 110.0], [57.5, 110.0], [69.0, 110.0], [78.0, 110.0]],
  '0': [[50.0, 24.0], [60.8, 27.5], [68.7, 35.7], [73.7, 46.0], [76.4, 57.2], [76.9, 68.7], [75.4, 80.1], [71.7, 90.9], [65.4, 100.5], [56.0, 106.9], [44.7, 107.2], [35.2, 101.1], [28.6, 91.7], [24.7, 80.9], [23.1, 69.5], [23.5, 58.0], [26.0, 46.8], [30.8, 36.4], [38.5, 28.0]],
  '6': [[70.0, 30.0], [59.3, 26.1], [48.1, 28.2], [39.2, 35.3], [33.1, 45.0], [29.1, 55.8], [26.8, 67.0], [26.0, 78.5], [27.0, 86.0], [29.8, 75.0], [37.6, 66.6], [48.4, 63.1], [59.6, 65.1], [68.4, 72.2], [72.8, 82.8], [71.5, 94.1], [65.0, 103.4], [54.8, 108.5], [43.5, 108.1], [33.7, 102.2], [27.9, 92.4]],
  '7': [[24.0, 28.0], [35.5, 28.0], [47.0, 28.0], [58.5, 28.0], [70.0, 28.0], [74.0, 33.1], [69.8, 43.8], [65.6, 54.5], [61.5, 65.3], [57.3, 76.0], [53.1, 86.7], [48.9, 97.4], [44.7, 108.1]],
};

const DIGIT_LAYOUT: Record<DigitChar, { face: [number, number]; shoulders: [[number, number], [number, number]]; legs: [number, number] }> = {
  '2': { face: [50, 24], shoulders: [[34, 92], [70, 60]], legs: [40, 66] },
  '0': { face: [50, 24], shoulders: [[22, 68], [78, 68]], legs: [40, 60] },
  '6': { face: [50, 104], shoulders: [[26, 86], [74, 86]], legs: [42, 58] },
  '7': { face: [50, 28], shoulders: [[52, 72], [66, 72]], legs: [38, 52] },
};

/** One food piece, drawn around (0,0), about 28 units wide. */
function FoodArt({ kind }: { kind: Food }) {
  switch (kind) {
    case 'broccoli':
      return (
        <g>
          <path d="M-3 2 L-4.5 13 L4.5 13 L3 2 Z" fill="#a3e635" stroke="#4d7c0f" strokeWidth="1" />
          <circle cx="-7" cy="-1" r="6.5" fill="#15803d" />
          <circle cx="7" cy="-1" r="6.5" fill="#166534" />
          <circle cx="0" cy="-7" r="7.5" fill="#16a34a" />
          <circle cx="-3" cy="-10" r="2.2" fill="#4ade80" />
          <circle cx="4" cy="-4" r="1.8" fill="#4ade80" />
          <circle cx="-8" cy="-3" r="1.6" fill="#4ade80" />
        </g>
      );
    case 'peas':
      return (
        <g>
          <path d="M-13 3 C-8 -9 8 -9 13 3 C8 9 -8 9 -13 3 Z" fill="#65a30d" stroke="#3f6212" strokeWidth="1" />
          <circle cx="-6" cy="1" r="4.2" fill="#84cc16" />
          <circle cx="1" cy="0" r="4.4" fill="#84cc16" />
          <circle cx="8" cy="1" r="4" fill="#84cc16" />
          <circle cx="-7" cy="-0.5" r="1.3" fill="#ecfccb" />
          <circle cx="0" cy="-1.5" r="1.3" fill="#ecfccb" />
        </g>
      );
    case 'spinach':
      return (
        <g>
          <path d="M-12 8 C-12 -6 0 -14 12 -10 C12 4 2 12 -12 8 Z" fill="#15803d" stroke="#14532d" strokeWidth="1" />
          <path d="M-12 8 L9 -8 M-4 2 L-3 -6 M2 -3 L5 3" stroke="#86efac" strokeWidth="1.3" strokeLinecap="round" />
        </g>
      );
    case 'cucumber':
      return (
        <g>
          <circle r="12" fill="#166534" />
          <circle r="10" fill="#bbf7d0" />
          <circle r="6" fill="#dcfce7" />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse key={a} cx="0" cy="-4.2" rx="1" ry="1.8" fill="#86efac" transform={`rotate(${a})`} />
          ))}
        </g>
      );
    case 'kiwi':
      return (
        <g>
          <circle r="12" fill="#854d0e" />
          <circle r="10.5" fill="#65a30d" />
          <circle r="7" fill="#a3e635" />
          <circle r="3.2" fill="#fef9c3" />
          {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((a) => (
            <ellipse key={a} cx="0" cy="-5.2" rx="0.7" ry="1.3" fill="#1c1917" transform={`rotate(${a})`} />
          ))}
        </g>
      );
    case 'lemon':
      return (
        <g>
          <circle r="12" fill="#facc15" />
          <circle r="10" fill="#fef9c3" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <path key={a} d="M0 -1.2 L-3 -8.6 A9 9 0 0 1 3 -8.6 Z" fill="#fde047" transform={`rotate(${a})`} />
          ))}
        </g>
      );
    case 'carrot':
      return (
        <g>
          <circle r="11" fill="#ea580c" />
          <circle r="8.5" fill="#fb923c" />
          <circle r="4" fill="#fdba74" />
        </g>
      );
    case 'tomato':
      return (
        <g>
          <circle r="11" fill="#dc2626" />
          <ellipse cx="-4" cy="-4" rx="3" ry="2" fill="#fca5a5" opacity="0.8" />
          <path d="M0 -11 L2 -7 L6 -9 L3 -6 L6 -3 L1 -5 L0 -1 L-1 -5 L-6 -3 L-3 -6 L-6 -9 L-2 -7 Z" fill="#16a34a" />
        </g>
      );
    case 'mint':
      return (
        <g>
          <path d="M0 12 C-12 4 -10 -10 0 -12 C10 -10 12 4 0 12 Z" fill="#22c55e" stroke="#15803d" strokeWidth="1" />
          <path d="M0 11 L0 -10 M0 4 L-5 -1 M0 -2 L5 -6 M0 -2 L-4 -6 M0 4 L5 0" stroke="#bbf7d0" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      );
    case 'donut':
      return (
        <g>
          <circle r="12" fill="#d97706" />
          <path d="M-11 -2 C-11 -11 11 -11 11 -2 C9 2 6 -1 4 3 C1 6 -2 1 -5 4 C-8 6 -10 2 -11 -2 Z" fill="#f472b6" />
          <circle r="4" fill="#7c2d12" />
          <path d="M-6 -6 l2 1 M3 -8 l2 -1 M7 -3 l1 2 M-8 -1 l1 -2" stroke="#fef08a" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    case 'fries':
      return (
        <g>
          <path d="M-7 -12 L-5 2 M-2 -14 L-1 2 M3 -13 L2 2 M7 -11 L5 2" stroke="#facc15" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M-10 0 L10 0 L8 13 L-8 13 Z" fill="#dc2626" stroke="#991b1b" strokeWidth="1" />
          <path d="M-4 6 q4 3 8 0" stroke="#fef2f2" strokeWidth="1.4" fill="none" />
        </g>
      );
    case 'pizza':
    default:
      return (
        <g>
          <path d="M-12 -9 C-4 -13 4 -13 12 -9 L0 13 Z" fill="#fbbf24" stroke="#b45309" strokeWidth="1" />
          <path d="M-12 -9 C-4 -13 4 -13 12 -9" stroke="#b45309" strokeWidth="3.4" fill="none" />
          <circle cx="-3" cy="-4" r="2.4" fill="#dc2626" />
          <circle cx="4" cy="-3" r="2.2" fill="#dc2626" />
          <circle cx="0" cy="3" r="2" fill="#dc2626" />
        </g>
      );
  }
}

/** The 7 is a glass of green juice with a straw, lemon and mint. */
function JuiceSeven({ still }: { still: boolean }) {
  const d = 'M24 28 L76 28 L44 110';
  return (
    <g>
      <path d="M70 26 L88 -8" stroke="#f472b6" strokeWidth="5" strokeLinecap="round" />
      <path d="M70 26 L88 -8" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" strokeDasharray="4 5" opacity="0.8" />
      <path d={d} fill="none" stroke="#0f766e" strokeWidth="34" strokeLinecap="round" strokeLinejoin="round" opacity="0.55" transform="translate(4 4)" />
      <path d={d} fill="none" stroke="#e0f2fe" strokeWidth="32" strokeLinecap="round" strokeLinejoin="round" opacity="0.55" />
      <path d={d} fill="none" stroke="#ffffff" strokeWidth="27" strokeLinecap="round" strokeLinejoin="round" opacity="0.25" />
      <path
        d={d}
        pathLength={100}
        className={still ? undefined : styles.pour}
        fill="none"
        stroke="#4ade80"
        strokeWidth="22"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d={d} fill="none" stroke="#16a34a" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" opacity="0.35" transform="translate(2 3)" />
      <path d="M30 22 L64 22" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      <g className={still ? undefined : styles.bubbles}>
        <circle cx="40" cy="30" r="2.4" fill="#dcfce7" />
        <circle cx="60" cy="27" r="1.8" fill="#dcfce7" />
        <circle cx="62" cy="60" r="2.2" fill="#dcfce7" />
        <circle cx="52" cy="86" r="1.8" fill="#dcfce7" />
      </g>
      <g transform="translate(20 22) rotate(-20) scale(0.85)">
        <FoodArt kind="lemon" />
      </g>
      <g transform="translate(34 14) rotate(25) scale(0.6)">
        <FoodArt kind="mint" />
      </g>
    </g>
  );
}

interface FoodDigitProps {
  ch: DigitChar;
  foods: Food[];
  dark: string;
  className?: string;
  sad?: boolean;
  still?: boolean;
}

/** A number made of food pieces, with a cute face, hands and legs. */
export function FoodDigit({ ch, foods, dark, className = '', sad = false, still = false }: FoodDigitProps) {
  const layout = DIGIT_LAYOUT[ch];
  const [fx, fy] = layout.face;
  const [[lx, ly], [rx, ry]] = layout.shoulders;
  const pts = DIGIT_POINTS[ch];
  return (
    <span className={`${styles.buddy} ${className}`} aria-hidden="true">
      <svg viewBox="0 0 100 140" className={styles.buddySvg}>
        <g className={still ? undefined : styles.late}>
          <ellipse cx="50" cy="137" rx="30" ry="4" fill="rgba(0,0,0,0.28)" />
          <g className={styles.legL} style={{ transformOrigin: `${layout.legs[0]}px 116px` }}>
            <path d={`M${layout.legs[0]} 114 L${layout.legs[0]} 130`} stroke={dark} strokeWidth="5" strokeLinecap="round" />
            <ellipse cx={layout.legs[0] - 3} cy="132" rx="8" ry="4.5" fill="#1f2937" />
          </g>
          <g className={styles.legR} style={{ transformOrigin: `${layout.legs[1]}px 116px` }}>
            <path d={`M${layout.legs[1]} 114 L${layout.legs[1]} 130`} stroke={dark} strokeWidth="5" strokeLinecap="round" />
            <ellipse cx={layout.legs[1] + 3} cy="132" rx="8" ry="4.5" fill="#1f2937" />
          </g>
        </g>
        {ch === '7' ? (
          <JuiceSeven still={still} />
        ) : (
          pts.map(([x, y], i) => {
            const a = (i * 137.5 * Math.PI) / 180;
            const vars: Vars = {
              '--fx': `${Math.round(Math.cos(a) * 240)}px`,
              '--fy': `${Math.round(Math.sin(a) * 240 - 120)}px`,
              '--fr': `${(i % 2 ? 1 : -1) * 220}deg`,
              '--pd': `${(i * 0.035).toFixed(3)}s`,
            };
            return (
              <g key={i} className={still ? undefined : styles.piece} style={vars}>
                <g transform={`translate(${x} ${y}) rotate(${(i * 53) % 360}) scale(${(0.92 + ((i * 7) % 5) * 0.05).toFixed(2)})`}>
                  <FoodArt kind={foods[i % foods.length]} />
                </g>
              </g>
            );
          })
        )}
        <g className={still ? undefined : styles.late}>
          <g className={styles.armL} style={{ transformOrigin: `${lx}px ${ly}px` }}>
            <path d={`M${lx + 4} ${ly} Q${lx - 12} ${ly + 4} ${lx - 18} ${ly - 8}`} stroke={dark} strokeWidth="6" fill="none" strokeLinecap="round" />
            <circle cx={lx - 19} cy={ly - 10} r="6" fill="#ffffff" stroke="#334155" strokeWidth="1.5" />
          </g>
          <g className={styles.armR} style={{ transformOrigin: `${rx}px ${ry}px` }}>
            <path d={`M${rx - 4} ${ry} Q${rx + 12} ${ry + 4} ${rx + 18} ${ry - 8}`} stroke={dark} strokeWidth="6" fill="none" strokeLinecap="round" />
            <circle cx={rx + 19} cy={ry - 10} r="6" fill="#ffffff" stroke="#334155" strokeWidth="1.5" />
          </g>
          <g transform={`translate(${fx} ${fy})`}>
            <g className={styles.eyes}>
              <circle cx="-7" cy="-2" r="4.6" fill="#ffffff" stroke="#1f2937" strokeWidth="0.8" />
              <circle cx="7" cy="-2" r="4.6" fill="#ffffff" stroke="#1f2937" strokeWidth="0.8" />
              <circle cx={sad ? -7 : -6.2} cy={sad ? 0 : -1.4} r="2.4" fill="#111827" />
              <circle cx={sad ? 7 : 7.8} cy={sad ? 0 : -1.4} r="2.4" fill="#111827" />
              <circle cx="-5.6" cy="-2.6" r="0.9" fill="#ffffff" />
              <circle cx="8.4" cy="-2.6" r="0.9" fill="#ffffff" />
            </g>
            {sad ? (
              <>
                <path d="M-11 -9 L-4 -7 M11 -9 L4 -7" stroke="#1f2937" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M-4.5 8 q4.5 -5 9 0" stroke="#1f2937" strokeWidth="2.2" fill="none" strokeLinecap="round" />
                <path d="M10 2 q2 4 0 6 q-2 -2 0 -6 Z" fill="#7dd3fc" />
              </>
            ) : (
              <>
                <circle cx="-12" cy="5" r="3.2" fill="#f472b6" opacity="0.75" />
                <circle cx="12" cy="5" r="3.2" fill="#f472b6" opacity="0.75" />
                <path d="M-4.5 4.5 q4.5 5.5 9 0 Z" stroke="#7f1d1d" strokeWidth="1.8" fill="#ef4444" strokeLinejoin="round" />
              </>
            )}
          </g>
        </g>
      </svg>
    </span>
  );
}

const GREENS: Food[] = ['broccoli', 'peas', 'spinach', 'broccoli', 'peas'];
const DETOX: Food[] = ['cucumber', 'kiwi', 'lemon', 'cucumber', 'mint'];
const COLOURFUL: Food[] = ['carrot', 'tomato', 'mint', 'carrot', 'spinach'];
const JUNK: Food[] = ['donut', 'fries', 'pizza'];

/* ================= Home hero: junk 2026 -> healthy 2027 show ================= */

const SPARKS = Array.from({ length: 22 }, (_, i) => ({
  a: (360 / 22) * i,
  d: 110 + ((i * 37) % 90),
  c: ['#facc15', '#84cc16', '#2dd4bf', '#ffffff', '#fb923c', '#4ade80'][i % 6],
}));

const INTRO_MS = 10900;

function NewYearIntro({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = window.setTimeout(onDone, INTRO_MS);
    return () => window.clearTimeout(t);
  }, [onDone]);
  return (
    <div className={styles.stage} aria-hidden="true">
      <div className={styles.stageShade} />
      <div className={styles.stageCenter}>
        <div className={styles.row}>
          <span className={styles.rowGlow} />
          <span className={`${styles.slot} ${styles.s0}`}>
            <FoodDigit ch="2" foods={GREENS} dark="#14532d" />
          </span>
          <span className={`${styles.slot} ${styles.s1}`}>
            <FoodDigit ch="0" foods={DETOX} dark="#166534" />
          </span>
          <span className={`${styles.slot} ${styles.s2}`}>
            <FoodDigit ch="2" foods={COLOURFUL} dark="#9a3412" />
          </span>
          <span className={`${styles.slot} ${styles.s6}`}>
            <FoodDigit ch="6" foods={JUNK} dark="#7c2d12" sad className={styles.six} />
          </span>
          <span className={`${styles.slot} ${styles.s7}`}>
            <FoodDigit ch="7" foods={[]} dark="#0f766e" className={styles.seven} />
          </span>
          <span className={styles.junkTag}>Junk food?</span>
          <span className={styles.sparks}>
            {SPARKS.map((s, i) => (
              <span key={i} className={styles.spark} style={{ '--a': `${s.a}deg`, '--d': `${s.d}px`, '--c': s.c } as Vars} />
            ))}
          </span>
        </div>
        <div className={styles.wish}>
          <span className={styles.wishTitle}>Happy New Year</span>
          <span className={styles.wishLine}>Junk ko bye-bye, healthy 2027 ko hi!</span>
        </div>
      </div>
    </div>
  );
}

/* ================= Hero shine: fireworks, glitter stars, golden edge, light sweep ================= */

const FIREWORKS = [
  { x: 52, y: 20, delay: 0.4, c: '#facc15' },
  { x: 92, y: 16, delay: 1.9, c: '#f472b6' },
  { x: 74, y: 78, delay: 3.1, c: '#4ade80' },
  { x: 8, y: 22, delay: 4.3, c: '#2dd4bf' },
  { x: 38, y: 86, delay: 5.6, c: '#fb923c' },
];
const FW_BITS = Array.from({ length: 24 }, (_, i) => (360 / 24) * i);
const GLINTS = Array.from({ length: 26 }, (_, i) => ({
  x: (i * 37 + 5) % 100,
  y: (i * 53 + 11) % 100,
  size: 10 + ((i * 5) % 12),
  delay: -((i * 0.37) % 3),
  dur: 1.8 + ((i * 7) % 10) / 10,
  gold: i % 3 !== 0,
}));

function HeroShine() {
  return (
    <div className={styles.heroShine} aria-hidden="true">
      <span className={styles.goldEdge} />
      <span className={styles.sheen} />
      {GLINTS.map((g, i) => (
        <span
          key={i}
          className={styles.glint}
          style={{
            left: `${g.x}%`,
            top: `${g.y}%`,
            width: g.size,
            height: g.size,
            background: g.gold ? '#fde68a' : '#ffffff',
            '--delay': `${g.delay}s`,
            '--dur': `${g.dur}s`,
          } as Vars}
        />
      ))}
      {FIREWORKS.map((f, i) => (
        <span key={i} className={styles.firework} style={{ left: `${f.x}%`, top: `${f.y}%`, '--delay': `${f.delay}s`, '--c': f.c } as Vars}>
          <span className={styles.fwFlash} />
          {FW_BITS.map((a) => (
            <span key={a} className={`${styles.fwBit} ${a % 30 === 0 ? styles.fwInner : ''}`} style={{ '--a': `${a}deg` } as Vars} />
          ))}
        </span>
      ))}
    </div>
  );
}

function ParkedYear({ onReplay }: { onReplay: () => void }) {
  return (
    <button type="button" className={styles.parked} onClick={onReplay} aria-label="Happy New Year 2027 - play again">
      <span className={styles.parkSparks}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <span key={i} className={styles.parkSpark} style={{ '--i': i } as Vars} />
        ))}
      </span>
      <span className={styles.parkedRow}>
        <FoodDigit ch="2" foods={GREENS} dark="#14532d" still />
        <FoodDigit ch="0" foods={DETOX} dark="#166534" still />
        <FoodDigit ch="2" foods={COLOURFUL} dark="#9a3412" still />
        <FoodDigit ch="7" foods={[]} dark="#0f766e" still />
      </span>
    </button>
  );
}

/** Put inside the home hero card (the element with relative + overflow-hidden). */
export function NewYearHero() {
  const active = useNewYearSeason();
  const [phase, setPhase] = useState<'intro' | 'parked'>('intro');
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion()) setPhase('parked');
  }, []);

  if (!active) return null;
  return (
    <>
      <HeroShine />
      {phase === 'intro' ? (
        <NewYearIntro key={run} onDone={() => setPhase('parked')} />
      ) : (
        <ParkedYear
          onReplay={() => {
            if (prefersReducedMotion()) return;
            setRun((r) => r + 1);
            setPhase('intro');
          }}
        />
      )}
    </>
  );
}

/* ================= Small symbols ================= */

function Apple({ size = 26 }: { size?: number }) {
  return (
    <svg viewBox="0 0 40 44" width={size} height={size * 1.1} aria-hidden="true">
      <path d="M20 12 C10 4 0 12 2 24 C4 36 12 44 20 40 C28 44 36 36 38 24 C40 12 30 4 20 12 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />
      <path d="M9 18 C10 14 13 12 16 12" stroke="#fecaca" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M20 12 C20 7 22 4 24 2" stroke="#78350f" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M22 7 C28 0 36 4 34 8 C28 10 25 9 22 7 Z" fill="#22c55e" />
    </svg>
  );
}

function OrangeSlice({ size = 26 }: { size?: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="#fb923c" stroke="#c2410c" strokeWidth="2" />
      <circle cx="20" cy="20" r="14" fill="#fed7aa" />
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d="M20 20 L20 7" stroke="#fb923c" strokeWidth="1.6" transform={`rotate(${i * 45} 20 20)`} />
      ))}
      <circle cx="20" cy="20" r="2" fill="#fff7ed" />
    </svg>
  );
}

function JuiceGlass({ size = 26 }: { size?: number }) {
  return (
    <svg viewBox="0 0 36 48" width={size * 0.75} height={size} aria-hidden="true">
      <path d="M6 10 L30 10 L27 44 L9 44 Z" fill="rgba(255,255,255,0.55)" stroke="#0f766e" strokeWidth="2" strokeLinejoin="round" />
      <path d="M7.5 20 L28.5 20 L27 42 L9 42 Z" fill="#84cc16" />
      <path d="M22 2 L18 26" stroke="#f472b6" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="29" cy="11" r="5" fill="#facc15" stroke="#a16207" strokeWidth="1" />
    </svg>
  );
}

function Sparkle({ size = 16, color = '#facc15' }: { size?: number; color?: string }) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} className={styles.twinkle} aria-hidden="true">
      <path d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z" fill={color} />
    </svg>
  );
}

const BALLOON_COLORS: Record<string, [string, string]> = {
  orange: ['#fb923c', '#c2410c'],
  teal: ['#14b8a6', '#0f766e'],
  gold: ['#facc15', '#a16207'],
  pink: ['#f472b6', '#be185d'],
  green: ['#4ade80', '#15803d'],
};

function Balloon({ width = 40, color = 'orange', label }: { width?: number; color?: keyof typeof BALLOON_COLORS; label?: string }) {
  const [c, d] = BALLOON_COLORS[color];
  return (
    <svg viewBox="0 0 40 110" width={width} height={width * 2.75} aria-hidden="true" style={{ overflow: 'visible' }}>
      <path d="M20 52 C16 64 24 74 19 86 C15 96 22 102 20 110" stroke="rgba(255,255,255,0.85)" strokeWidth="1.2" fill="none" />
      <path d="M20 52 C16 64 24 74 19 86 C15 96 22 102 20 110" stroke="rgba(15,60,60,0.45)" strokeWidth="0.6" fill="none" />
      <ellipse cx="20" cy="24" rx="18" ry="23" fill={c} stroke={d} strokeWidth="1.2" />
      <path d="M17 47 L23 47 L20 52 Z" fill={d} />
      <ellipse cx="13" cy="14" rx="4" ry="7" fill="#ffffff" opacity="0.45" transform="rotate(-20 13 14)" />
      {label ? (
        <text x="20" y="29" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff" stroke={d} strokeWidth="0.6">
          {label}
        </text>
      ) : null}
    </svg>
  );
}

/* ================= Home divider ================= */

export function NewYearDivider() {
  const active = useNewYearSeason();
  if (!active) return null;
  return (
    <div className={styles.divider} aria-hidden="true">
      <span className={styles.dividerLine} />
      <span className={styles.dividerItems}>
        <span className={styles.hideMobile}>
          <OrangeSlice size={24} />
        </span>
        <span className={styles.bob}>
          <Apple size={24} />
        </span>
        <span className={styles.dividerPill}>
          <Sparkle size={12} />
          Cheers to a healthy 2027!
          <Sparkle size={12} color="#2dd4bf" />
        </span>
        <span className={styles.bob} style={{ animationDelay: '0.6s' }}>
          <JuiceGlass size={30} />
        </span>
        <span className={styles.hideMobile}>
          <OrangeSlice size={24} />
        </span>
      </span>
      <span className={styles.dividerLine} />
    </div>
  );
}

/* ================= Footer strip ================= */

export function NewYearFooterDecor() {
  const active = useNewYearSeason();
  if (!active) return null;
  return (
    <div className={`footer-shell ${styles.footerDecor}`} aria-hidden="true">
      <div className={styles.footerRow}>
        <span className={styles.footerGroup}>
          <span className={styles.sway}>
            <Balloon width={30} color="orange" />
          </span>
          <span className={styles.sway} style={{ animationDelay: '0.7s' }}>
            <Balloon width={26} color="teal" />
          </span>
          <span className={styles.hideMobile}>
            <Apple size={26} />
          </span>
        </span>
        <span className={styles.footerGreeting}>
          <span className={styles.greetRow}>
            <Sparkle size={18} />
            <span className={styles.greetTitle}>Happy New Year 2027</span>
            <Sparkle size={18} color="#2dd4bf" />
          </span>
          <span className={styles.greetLine}>Naya saal, nayi sehat - ghar ka khana, khush rahiye!</span>
        </span>
        <span className={styles.footerGroup}>
          <span className={styles.hideMobile}>
            <JuiceGlass size={30} />
          </span>
          <span className={styles.sway} style={{ animationDelay: '0.3s' }}>
            <Balloon width={26} color="pink" />
          </span>
          <span className={styles.sway} style={{ animationDelay: '1.1s' }}>
            <Balloon width={30} color="gold" label="27" />
          </span>
        </span>
      </div>
    </div>
  );
}

/* ================= Confetti (every page) ================= */

const CONFETTI_COLORS = ['#facc15', '#fb923c', '#2dd4bf', '#f472b6', '#4ade80', '#ffffff'];
const CONFETTI = Array.from({ length: 34 }, (_, i) => ({
  x: (i * 41 + 7) % 100,
  w: 5 + ((i * 5) % 5),
  h: i % 3 === 0 ? 5 + ((i * 5) % 5) : 10 + ((i * 3) % 6),
  dur: 10 + ((i * 13) % 9),
  delay: -((i * 1.9) % 18),
  sway: 14 + ((i * 11) % 28),
  spin: (i % 2 ? 1 : -1) * (360 + ((i * 47) % 360)),
  c: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  round: i % 3 === 0,
  extra: i >= 18,
}));

const GLITTER = Array.from({ length: 18 }, (_, i) => ({
  x: (i * 29 + 17) % 100,
  size: 8 + ((i * 5) % 8),
  dur: 11 + ((i * 7) % 8),
  delay: -((i * 2.3) % 18),
  sway: 10 + ((i * 13) % 24),
  c: i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#fde047' : '#fbbf24',
  extra: i >= 10,
}));

function Confetti() {
  if (prefersReducedMotion()) return null;
  return (
    <div className={styles.confettiLayer} aria-hidden="true">
      {GLITTER.map((g, i) => (
        <span
          key={`s${i}`}
          className={`${styles.glitter} ${g.extra ? styles.confettiExtra : ''}`}
          style={{
            '--x': `${g.x}%`,
            '--dur': `${g.dur}s`,
            '--delay': `${g.delay}s`,
            '--sway': `${g.sway}px`,
            '--spin': '0deg',
            width: g.size,
            height: g.size,
            background: g.c,
          } as Vars}
        />
      ))}
      {CONFETTI.map((f, i) => (
        <span
          key={i}
          className={`${styles.confetti} ${f.extra ? styles.confettiExtra : ''}`}
          style={{
            '--x': `${f.x}%`,
            '--dur': `${f.dur}s`,
            '--delay': `${f.delay}s`,
            '--sway': `${f.sway}px`,
            '--spin': `${f.spin}deg`,
            width: f.w,
            height: f.h,
            background: f.c,
            borderRadius: f.round ? '50%' : '2px',
          } as Vars}
        />
      ))}
    </div>
  );
}

/* ================= Balloons rising up the side margins ================= */

const SIDE_BALLOONS: { side: 'left' | 'right'; x: number; size: number; dur: number; delay: number; color: keyof typeof BALLOON_COLORS; label?: string }[] = [
  { side: 'left', x: 20, size: 34, dur: 18, delay: 0, color: 'orange' },
  { side: 'left', x: 55, size: 28, dur: 22, delay: -7, color: 'teal' },
  { side: 'left', x: 32, size: 30, dur: 20, delay: -13, color: 'gold', label: '2027' },
  { side: 'left', x: 60, size: 26, dur: 24, delay: -18, color: 'pink' },
  { side: 'right', x: 24, size: 30, dur: 19, delay: -4, color: 'green' },
  { side: 'right', x: 58, size: 34, dur: 17, delay: -10, color: 'gold', label: '2027' },
  { side: 'right', x: 36, size: 26, dur: 23, delay: -15, color: 'orange' },
  { side: 'right', x: 62, size: 28, dur: 21, delay: -20, color: 'teal' },
];

function SideBalloons() {
  const gutter = useSideGutter();
  if (gutter < 96 || prefersReducedMotion()) return null;
  return (
    <div className={styles.balloonLayer} aria-hidden="true">
      {SIDE_BALLOONS.map((b, i) => (
        <span
          key={i}
          className={styles.riseBalloon}
          style={{
            [b.side]: `${(b.x / 100) * gutter - b.size / 2}px`,
            '--dur': `${b.dur}s`,
            '--delay': `${b.delay}s`,
          } as Vars}
        >
          <Balloon width={b.size} color={b.color} label={b.label} />
        </span>
      ))}
    </div>
  );
}

/* ================= Shiny gold foil number balloons in the side margins ================= */

function FoilDigit({ ch, size }: { ch: string; size: number }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 60 110" width={size} height={size * 1.83} aria-hidden="true" style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff7c2" />
          <stop offset="0.35" stopColor="#facc15" />
          <stop offset="0.6" stopColor="#d97706" />
          <stop offset="0.8" stopColor="#fde68a" />
          <stop offset="1" stopColor="#b45309" />
        </linearGradient>
      </defs>
      <path d="M30 78 C26 88 34 96 29 110" stroke="rgba(255,255,255,0.9)" strokeWidth="1.2" fill="none" />
      <path d="M30 78 C26 88 34 96 29 110" stroke="rgba(120,80,0,0.5)" strokeWidth="0.5" fill="none" />
      <text
        x="30"
        y="72"
        textAnchor="middle"
        fontSize="86"
        fontWeight="900"
        fontFamily="Poppins, Arial, sans-serif"
        fill={`url(#g${id})`}
        stroke="#92400e"
        strokeWidth="2"
        strokeLinejoin="round"
      >
        {ch}
      </text>
      <text x="27" y="68" textAnchor="middle" fontSize="86" fontWeight="900" fontFamily="Poppins, Arial, sans-serif" fill="none" stroke="#ffffff" strokeWidth="1.2" opacity="0.55" strokeDasharray="14 60">
        {ch}
      </text>
    </svg>
  );
}

function FoilYear() {
  const gutter = useSideGutter();
  if (gutter < 96) return null;
  const size = Math.round(gutter * 0.42);
  return (
    <>
      <div className={`${styles.foil} ${styles.foilLeft}`} style={{ width: gutter }} aria-hidden="true">
        <span className={styles.foilBob}>
          <FoilDigit ch="2" size={size} />
        </span>
        <span className={styles.foilBob} style={{ animationDelay: '0.8s' }}>
          <FoilDigit ch="0" size={size} />
        </span>
        <span className={styles.foilGlint} />
      </div>
      <div className={`${styles.foil} ${styles.foilRight}`} style={{ width: gutter }} aria-hidden="true">
        <span className={styles.foilBob} style={{ animationDelay: '0.4s' }}>
          <FoilDigit ch="2" size={size} />
        </span>
        <span className={styles.foilBob} style={{ animationDelay: '1.2s' }}>
          <FoilDigit ch="7" size={size} />
        </span>
        <span className={styles.foilGlint} style={{ animationDelay: '1.5s' }} />
      </div>
    </>
  );
}

/* ================= Confetti burst + party popper button ================= */

interface Burst {
  id: number;
  x: number;
  y: number;
}
let burstSeq = 0;

function BurstLayer() {
  const [bursts, setBursts] = useState<Burst[]>([]);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const onBurst = (e: Event) => {
      const d = (e as CustomEvent<{ x?: number; y?: number }>).detail || {};
      const b: Burst = {
        id: ++burstSeq,
        x: typeof d.x === 'number' ? d.x : window.innerWidth / 2,
        y: typeof d.y === 'number' ? d.y : window.innerHeight / 2,
      };
      setBursts((prev) => [...prev, b].slice(-4));
      window.setTimeout(() => setBursts((prev) => prev.filter((x) => x.id !== b.id)), 2000);
    };
    window.addEventListener(NY_CONFETTI_EVENT, onBurst);
    return () => window.removeEventListener(NY_CONFETTI_EVENT, onBurst);
  }, []);

  if (bursts.length === 0) return null;
  return (
    <div className={styles.burstLayer} aria-hidden="true">
      {bursts.map((b) => (
        <span key={b.id} className={styles.burst} style={{ left: b.x, top: b.y }}>
          {Array.from({ length: 28 }, (_, i) => (
            <span
              key={i}
              className={styles.burstBit}
              style={{
                '--a': `${-150 + (i * 120) / 27}deg`,
                '--d': `${90 + ((i * 23) % 90)}px`,
                '--spin': `${(i % 2 ? 1 : -1) * 540}deg`,
                background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                borderRadius: i % 3 === 0 ? '50%' : '2px',
              } as Vars}
            />
          ))}
        </span>
      ))}
    </div>
  );
}

function PartyPopper() {
  return (
    <svg viewBox="0 0 40 40" width="28" height="28" aria-hidden="true">
      <path d="M6 36 L14 12 L28 26 Z" fill="#facc15" stroke="#a16207" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M9 27 L19 31 M11 20 L24 25" stroke="#ec4899" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M22 10 q4 -6 10 -4 M28 16 q6 -2 8 4" stroke="#2dd4bf" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <circle cx="20" cy="5" r="2.4" fill="#fb923c" />
      <circle cx="34" cy="24" r="2.2" fill="#4ade80" />
      <circle cx="30" cy="4" r="1.8" fill="#ffffff" />
    </svg>
  );
}

function FloatingPopper() {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    const t = window.setTimeout(() => setOpen(false), 6000);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <button
      type="button"
      className={styles.floatBtn}
      aria-label="Happy New Year - tap for confetti"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        fireNewYearConfetti(r.left + 22, r.top + 6);
      }}
    >
      <PartyPopper />
      <span className={`${styles.floatLabel} ${open ? styles.floatLabelOpen : ''}`}>Happy New Year!</span>
    </button>
  );
}

/** Mount once in the layout: confetti, side balloons, confetti bursts and the party popper. */
export default function NewYearFestive() {
  const active = useNewYearSeason();
  if (!active) return null;
  return (
    <>
      <Confetti />
      <FoilYear />
      <SideBalloons />
      <BurstLayer />
      <FloatingPopper />
    </>
  );
}
