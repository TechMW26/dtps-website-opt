'use client';

import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { usePathname } from 'next/navigation';
import { XMAS_MAGIC_EVENT, fireChristmasMagic, isChristmasSeason } from '@/lib/christmas';
import styles from './Christmas.module.css';

type Vars = CSSProperties & Record<`--${string}`, string | number | null | undefined>;

/** true only on the client, during the Christmas window (avoids hydration mismatch). */
export function useChristmasSeason() {
  const [active, setActive] = useState(false);
  useEffect(() => {
    setActive(isChristmasSeason());
  }, []);
  return active;
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/* ================= Symbols ================= */

const BALLS: Record<string, [string, string, string, string]> = {
  // color, light, dark, glow
  red: ['#e11d48', '#ff8fa3', '#7f0a1f', 'rgba(225, 29, 72, 0.55)'],
  gold: ['#e0a92e', '#fff1b8', '#8a5a00', 'rgba(245, 196, 81, 0.6)'],
  blue: ['#2563eb', '#9cc2ff', '#0b2a6b', 'rgba(37, 99, 235, 0.5)'],
  green: ['#16a34a', '#9ff0b8', '#0a4a22', 'rgba(22, 163, 74, 0.5)'],
  purple: ['#9333ea', '#dcb6ff', '#3f0b6e', 'rgba(147, 51, 234, 0.5)'],
  silver: ['#9ca3af', '#ffffff', '#4b5563', 'rgba(229, 231, 235, 0.7)'],
  pink: ['#ec4899', '#ffc2e0', '#831843', 'rgba(236, 72, 153, 0.5)'],
};
type BallColor = keyof typeof BALLS;

export function Bauble({ size = 22, color = 'red', delay = 0 }: { size?: number; color?: BallColor; delay?: number }) {
  const [c, light, dark, glow] = BALLS[color];
  const vars: Vars = {
    '--ball': `${size}px`,
    '--ball-color': c,
    '--ball-light': light,
    '--ball-dark': dark,
    '--ball-glow': glow,
    '--delay': `${delay}s`,
  };
  return (
    <span className={styles.bauble} style={vars} aria-hidden="true">
      <span className={styles.baubleCap} />
      <span className={styles.baubleBall} />
    </span>
  );
}

export function JingleBell({ size = 18, delay = 0 }: { size?: number; delay?: number }) {
  return (
    <span className={styles.bell} style={{ '--bell': `${size}px`, '--delay': `${delay}s` } as Vars} aria-hidden="true">
      <svg viewBox="0 0 40 46">
        <circle cx="20" cy="4" r="3" fill="none" stroke="#b8860b" strokeWidth="1.6" />
        <path d="M20 6 C11 6 9 15 9 23 L5 32 H35 L31 23 C31 15 29 6 20 6 Z" fill="#e0a92e" stroke="#a8770f" strokeWidth="1" />
        <path d="M14 12 C12 18 12 24 11 29" stroke="#fff3c4" strokeWidth="2" fill="none" opacity="0.75" strokeLinecap="round" />
        <rect x="4" y="31" width="32" height="5" rx="2.5" fill="#b8860b" />
        <circle cx="20" cy="40" r="4.2" fill="#a8770f" />
      </svg>
    </span>
  );
}

function starPoints(cx: number, cy: number, r: number, inner = 0.45) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * inner;
    pts.push(`${(cx + rr * Math.cos(rad)).toFixed(2)},${(cy + rr * Math.sin(rad)).toFixed(2)}`);
  }
  return pts.join(' ');
}

export function Star({ size = 18 }: { size?: number }) {
  return (
    <span className={styles.starSpin} style={{ '--star': `${size}px` } as Vars} aria-hidden="true">
      <svg viewBox="0 0 40 40" className={styles.svgBlock} width="100%">
        <polygon points={starPoints(20, 20, 19)} fill="#f5c451" stroke="#b8860b" strokeWidth="1.2" />
        <polygon points={starPoints(20, 20, 9)} fill="#fff6d5" opacity="0.8" />
      </svg>
    </span>
  );
}

export function CandyCane({ width = 14 }: { width?: number }) {
  return (
    <svg className={styles.svgBlock} width={width} viewBox="0 0 30 62" aria-hidden="true">
      <path d="M20 58 V18 A8 8 0 0 0 4 18" fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
      <path d="M20 58 V18 A8 8 0 0 0 4 18" fill="none" stroke="#dc2626" strokeWidth="7" strokeDasharray="5 6" />
      <path d="M20 58 V18 A8 8 0 0 0 4 18" fill="none" stroke="rgba(0,0,0,0.15)" strokeWidth="1" />
    </svg>
  );
}

export function Holly({ width = 34 }: { width?: number }) {
  return (
    <svg className={styles.svgBlock} width={width} viewBox="0 0 60 40" aria-hidden="true">
      <path d="M30 22 C22 8 10 6 2 12 C8 14 6 20 10 22 C8 26 14 28 16 26 C18 30 24 28 30 22 Z" fill="#1f7a3a" stroke="#14532d" strokeWidth="1" />
      <path d="M30 22 C38 8 50 6 58 12 C52 14 54 20 50 22 C52 26 46 28 44 26 C42 30 36 28 30 22 Z" fill="#2e8b47" stroke="#14532d" strokeWidth="1" />
      <circle cx="26" cy="26" r="5" fill="#dc2626" />
      <circle cx="34" cy="26" r="5" fill="#c8102e" />
      <circle cx="30" cy="20" r="5" fill="#ef4444" />
      <circle cx="28.5" cy="18.5" r="1.4" fill="#fff" opacity="0.8" />
    </svg>
  );
}

const TREE_LIGHTS: [number, number, string][] = [
  [42, 36, '#ef4444'], [58, 40, '#f5c451'], [36, 62, '#3b82f6'], [50, 66, '#ef4444'], [64, 60, '#a855f7'],
  [28, 96, '#f5c451'], [42, 100, '#22d3ee'], [58, 98, '#ef4444'], [72, 94, '#f5c451'], [50, 84, '#ffffff'],
];

export function Tree({ width = 80 }: { width?: number }) {
  return (
    <svg className={styles.svgBlock} width={width} viewBox="0 0 100 132" aria-hidden="true">
      <path d="M50 14 L22 50 L36 50 L14 82 L32 82 L8 112 L92 112 L68 82 L86 82 L64 50 L78 50 Z" fill="#2e8b47" />
      <path d="M50 14 L78 50 L64 50 L86 82 L68 82 L92 112 L50 112 Z" fill="#1f6b37" />
      <path d="M22 50 L36 50 L33 54 Z M14 82 L32 82 L29 86 Z M8 112 L92 112 L90 115 L10 115 Z" fill="#ffffff" opacity="0.85" />
      <path d="M31 44 Q50 54 69 42" stroke="#f5c451" strokeWidth="2.2" fill="none" />
      <path d="M22 76 Q50 92 78 72" stroke="#f5c451" strokeWidth="2.2" fill="none" />
      <path d="M14 104 Q50 120 86 102" stroke="#f5c451" strokeWidth="2.2" fill="none" />
      {TREE_LIGHTS.map(([x, y, c], i) => (
        <circle key={i} className={styles.treeLight} style={{ animationDelay: `${(i % 5) * 0.3}s` }} cx={x} cy={y} r="3.6" fill={c} />
      ))}
      <rect x="44" y="114" width="12" height="15" rx="2" fill="#7a4a21" />
      <polygon className={styles.treeStar} points={starPoints(50, 11, 10)} fill="#f5c451" stroke="#b8860b" strokeWidth="1" />
    </svg>
  );
}

const GIFT_COLORS: Record<string, [string, string, string]> = {
  // box, lid, ribbon
  red: ['#c8102e', '#e11d48', '#f5c451'],
  green: ['#15803d', '#16a34a', '#dc2626'],
  blue: ['#1d4ed8', '#2563eb', '#f5f5f5'],
  gold: ['#d4a017', '#e0a92e', '#c8102e'],
  purple: ['#7e22ce', '#9333ea', '#f5c451'],
};
type GiftColor = keyof typeof GIFT_COLORS;

export function Gift({ width = 40, color = 'red', lidClass }: { width?: number; color?: GiftColor; lidClass?: string }) {
  const [box, lid, ribbon] = GIFT_COLORS[color];
  return (
    <svg className={styles.svgBlock} width={width} viewBox="0 0 100 100" aria-hidden="true">
      <rect x="8" y="42" width="84" height="56" rx="3" fill={box} />
      <rect x="62" y="42" width="30" height="56" fill="#000" opacity="0.12" />
      <rect x="44" y="42" width="12" height="56" fill={ribbon} />
      <g className={lidClass}>
        <rect x="2" y="28" width="96" height="17" rx="3" fill={lid} />
        <rect x="44" y="28" width="12" height="17" fill={ribbon} />
        <ellipse cx="37" cy="19" rx="13" ry="8" transform="rotate(-22 37 19)" fill="none" stroke={ribbon} strokeWidth="6" />
        <ellipse cx="63" cy="19" rx="13" ry="8" transform="rotate(22 63 19)" fill="none" stroke={ribbon} strokeWidth="6" />
        <circle cx="50" cy="26" r="6" fill={ribbon} />
      </g>
    </svg>
  );
}

function Santa() {
  return (
    <svg viewBox="0 0 130 175" aria-hidden="true">
      {/* sack on the back */}
      <path d="M8 96 C2 70 18 50 40 54 C58 58 60 84 54 104 C48 122 14 124 8 96 Z" fill="#8b5a2b" stroke="#5c3a17" strokeWidth="1.5" />
      <path d="M36 54 C40 48 48 46 52 50" stroke="#5c3a17" strokeWidth="3" fill="none" />
      <rect x="16" y="40" width="10" height="16" rx="2" transform="rotate(-20 21 48)" fill="#16a34a" />
      <rect x="26" y="36" width="12" height="12" rx="2" fill="#dc2626" />
      <path d="M32 36 V48 M26 42 H38" stroke="#f5c451" strokeWidth="2" />
      {/* legs */}
      <g className={styles.legL}>
        <rect x="47" y="126" width="15" height="30" fill="#b30d27" />
        <rect x="44" y="150" width="24" height="13" rx="5" fill="#1f1f1f" />
      </g>
      <g className={styles.legR}>
        <rect x="66" y="126" width="15" height="30" fill="#c8102e" />
        <rect x="63" y="150" width="24" height="13" rx="5" fill="#262626" />
      </g>
      {/* coat */}
      <path d="M40 70 Q62 58 86 70 L94 128 Q64 140 32 128 Z" fill="#c8102e" />
      <rect x="30" y="122" width="66" height="11" rx="5.5" fill="#ffffff" />
      <rect x="60" y="70" width="8" height="54" fill="#ffffff" />
      <rect x="35" y="100" width="58" height="9" fill="#1f1f1f" />
      <rect x="57" y="98" width="15" height="13" rx="2" fill="none" stroke="#f5c451" strokeWidth="3" />
      {/* head */}
      <circle cx="66" cy="50" r="14" fill="#f5c6a5" />
      <circle cx="59" cy="53" r="3.5" fill="#f4a3a3" opacity="0.8" />
      <circle cx="76" cy="53" r="3.5" fill="#f4a3a3" opacity="0.8" />
      <circle cx="63" cy="47" r="1.7" fill="#2b2b2b" />
      <circle cx="72" cy="47" r="1.7" fill="#2b2b2b" />
      <path d="M52 52 Q50 76 67 84 Q84 76 82 52 Q76 62 67 62 Q58 62 52 52 Z" fill="#ffffff" />
      <path d="M58 58 Q63 53 67 57 Q71 53 77 58 Q72 62 67 59 Q62 62 58 58 Z" fill="#ffffff" stroke="#e5e7eb" strokeWidth="0.8" />
      <circle cx="69" cy="54" r="3" fill="#e89a83" />
      {/* hat */}
      <path d="M51 42 Q56 22 74 22 Q90 24 96 36 Q98 44 104 50 Q92 44 86 36 Q82 34 82 42 Z" fill="#c8102e" />
      <rect x="49" y="37" width="35" height="9" rx="4.5" fill="#ffffff" />
      <circle cx="104" cy="51" r="6" fill="#ffffff" />
      {/* arm that gives the gift */}
      <g className={styles.santaArm}>
        <g className={styles.santaWave}>
          <path d="M78 72 Q96 80 98 100 L89 104 Q86 88 74 82 Z" fill="#b30d27" />
          <rect x="86" y="98" width="14" height="6" rx="3" transform="rotate(-10 93 101)" fill="#ffffff" />
          <circle cx="94" cy="108" r="6" fill="#2b2b2b" />
        </g>
      </g>
    </svg>
  );
}

/* ================= Top: garland + lights + bells + corner swags ================= */


/* ---------- Corner swag (pine, bow, poinsettia, baubles) - top corners of every page ---------- */

function needlePath(x1: number, y1: number, x2: number, y2: number, len: number) {
  const n = Math.max(4, Math.round(Math.hypot(x2 - x1, y2 - y1) / 5));
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const d: string[] = [];
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1);
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t;
    const l = len * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, t * 1.15)));
    for (const side of [-1, 1]) {
      const a2 = ang + side * 0.9;
      d.push(`M${x.toFixed(1)} ${y.toFixed(1)}L${(x + Math.cos(a2) * l).toFixed(1)} ${(y + Math.sin(a2) * l).toFixed(1)}`);
    }
  }
  return d.join('');
}


function Poinsettia({ x, y, r = 22 }: { x: number; y: number; r?: number }) {
  const petal = (len: number, w: number) => `M0 0C${w} ${-len * 0.35} ${w * 0.6} ${-len * 0.85} 0 ${-len}C${-w * 0.6} ${-len * 0.85} ${-w} ${-len * 0.35} 0 0Z`;
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d={petal(r, r * 0.42)} transform={`rotate(${i * 45 + 22})`} fill="#b91c1c" stroke="#7f1d1d" strokeWidth="0.8" />
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <path key={`b${i}`} d={petal(r * 0.72, r * 0.36)} transform={`rotate(${i * 60})`} fill="#dc2626" stroke="#991b1b" strokeWidth="0.7" />
      ))}
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={(Math.cos((a * Math.PI) / 180) * 3.2).toFixed(2)} cy={(Math.sin((a * Math.PI) / 180) * 3.2).toFixed(2)} r="2" fill="#f5c451" stroke="#a16207" strokeWidth="0.5" />
      ))}
      <circle r="1.8" fill="#16a34a" />
    </g>
  );
}

function SwagBall({ x, y, r, color, thread = 0, stripes = false, delay = 0 }: { x: number; y: number; r: number; color: 'red' | 'gold'; thread?: number; stripes?: boolean; delay?: number }) {
  const fill = color === 'red' ? 'url(#xmasBallRed)' : 'url(#xmasBallGold)';
  return (
    <g className={styles.swagSway} style={{ animationDelay: `${delay}s` }}>
      {thread > 0 && <path d={`M${x} ${y - r - thread}V${y - r}`} stroke="#c9a227" strokeWidth="1" />}
      <rect x={x - r * 0.3} y={y - r - 3} width={r * 0.6} height="4" rx="1" fill="#d4a017" />
      <circle cx={x} cy={y} r={r} fill={fill} />
      {stripes && (
        <g stroke="#f5c451" strokeWidth={r * 0.16} fill="none" opacity="0.9">
          <path d={`M${x - r * 0.95} ${y - r * 0.25}Q${x} ${y - r * 0.05} ${x + r * 0.95} ${y - r * 0.25}`} />
          <path d={`M${x - r * 0.95} ${y + r * 0.3}Q${x} ${y + r * 0.5} ${x + r * 0.95} ${y + r * 0.3}`} />
        </g>
      )}
      <ellipse className={styles.swagGlint} cx={x - r * 0.35} cy={y - r * 0.38} rx={r * 0.28} ry={r * 0.16} transform={`rotate(-30 ${x - r * 0.35} ${y - r * 0.38})`} fill="#ffffff" opacity="0.85" />
    </g>
  );
}

function SwagStar({ x, y, r, thread = 0, delay = 0 }: { x: number; y: number; r: number; thread?: number; delay?: number }) {
  return (
    <g className={styles.swagSway} style={{ animationDelay: `${delay}s` }}>
      {thread > 0 && <path d={`M${x} ${y - r - thread}V${y - r + 1}`} stroke="#c9a227" strokeWidth="1" />}
      <polygon className={styles.swagStar} points={starPoints(x, y, r, 0.48)} fill="url(#xmasGold)" stroke="#a16207" strokeWidth="0.8" />
    </g>
  );
}

function Pinecone({ x, y, rot }: { x: number; y: number; rot: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <ellipse rx="7" ry="12" fill="#7c4a1e" />
      {[-7, -2, 3, 8].map((yy) => (
        <path key={yy} d={`M-6 ${yy}Q0 ${yy + 4} 6 ${yy}`} stroke="#4a2c10" strokeWidth="1.3" fill="none" />
      ))}
      <path d="M-3 -9Q0 -6 3 -9" stroke="#c08a4a" strokeWidth="1" fill="none" />
    </g>
  );
}

function Berries({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r="3.6" fill="#dc2626" />
      <circle cx={x + 6} cy={y + 2} r="3.4" fill="#b91c1c" />
      <circle cx={x + 2} cy={y + 6} r="3.4" fill="#ef4444" />
      <circle cx={x - 1} cy={y - 1} r="1" fill="#fff" opacity="0.8" />
    </g>
  );
}

// [x1, y1, x2, y2, needle length, colour] - tall and narrow so it stays in the side margin
const SIDE_BRANCHES: [number, number, number, number, number, string][] = [
  [4, 0, 116, 10, 10, '#14532d'],
  [14, 0, 30, 380, 11, '#14532d'],
  [10, 4, 70, 70, 12, '#1f6b37'],
  [20, 60, 58, 200, 10, '#1f6b37'],
  [26, 170, 48, 330, 10, '#2e8b47'],
  [40, 6, 110, 30, 9, '#2e8b47'],
  [8, 100, 40, 260, 9, '#3fa35f'],
  [30, 250, 36, 372, 8, '#3fa35f'],
];
const SIDE_NEEDLES = SIDE_BRANCHES.map(([x1, y1, x2, y2, len, c]) => ({ d: needlePath(x1, y1, x2, y2, len), stem: `M${x1} ${y1}L${x2} ${y2}`, c }));

function CornerSwagArt() {
  return (
    <svg viewBox="0 0 120 390" aria-hidden="true" style={{ display: 'block', width: '100%', height: 'auto', overflow: 'visible' }}>
      <defs>
        <radialGradient id="xmasBallRed" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#ffb4b4" />
          <stop offset="0.35" stopColor="#e11d48" />
          <stop offset="1" stopColor="#7f0a1f" />
        </radialGradient>
        <radialGradient id="xmasBallGold" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#fff6d5" />
          <stop offset="0.4" stopColor="#e0a92e" />
          <stop offset="1" stopColor="#8a5a00" />
        </radialGradient>
        <linearGradient id="xmasGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff1b8" />
          <stop offset="0.5" stopColor="#f5c451" />
          <stop offset="1" stopColor="#b8860b" />
        </linearGradient>
      </defs>

      {SIDE_NEEDLES.map((b, i) => (
        <g key={i}>
          <path d={b.d} stroke={b.c} strokeWidth="2.2" strokeLinecap="round" />
          <path d={b.stem} stroke="#4a2c10" strokeWidth="1.3" />
        </g>
      ))}
      <path d="M30 4q8-4 16 0M76 6q8-4 16 0M6 90q-3 8 0 16M10 190q-3 8 0 16M14 290q-3 8 0 16" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.95" />

      <g fill="none" strokeLinecap="round">
        <path d="M44 52C70 90 22 120 48 160C70 196 26 226 46 262C62 292 34 318 44 350" stroke="#f5c451" strokeWidth="9" />
        <path d="M44 52C70 90 22 120 48 160C70 196 26 226 46 262C62 292 34 318 44 350" stroke="#c8102e" strokeWidth="5.5" />
      </g>

      <Pinecone x={88} y={26} rot={-70} />
      <Pinecone x={22} y={118} rot={-15} />
      <Pinecone x={36} y={300} rot={10} />
      <Poinsettia x={78} y={60} r={17} />
      <Poinsettia x={26} y={232} r={14} />
      <Berries x={100} y={16} />
      <Berries x={50} y={196} />
      <Berries x={16} y={330} />

      <SwagBall x={66} y={128} r={10} color="gold" thread={10} delay={0.2} />
      <SwagBall x={58} y={210} r={11} color="red" stripes thread={6} delay={0.6} />
      <SwagStar x={64} y={286} r={8} thread={12} delay={0.9} />
      <SwagBall x={44} y={372} r={11} color="red" stripes thread={10} delay={0.4} />
      <SwagBall x={24} y={168} r={8} color="gold" delay={1.1} />

      <g transform="translate(14 8) scale(0.6)">
        <path d="M50 50C24 20 0 30 6 50C10 66 32 64 50 50Z" fill="#c8102e" stroke="#f5c451" strokeWidth="3" />
        <path d="M50 50C80 24 70 0 50 6C34 10 36 32 50 50Z" fill="#c8102e" stroke="#f5c451" strokeWidth="3" />
        <path d="M50 50C24 54 22 76 38 80C50 82 54 66 50 50Z" fill="#a50e25" stroke="#f5c451" strokeWidth="2.5" />
        <path d="M50 50C54 24 76 22 80 38C82 50 66 54 50 50Z" fill="#a50e25" stroke="#f5c451" strokeWidth="2.5" />
        <circle cx="50" cy="50" r="10" fill="#c8102e" stroke="#f5c451" strokeWidth="3" />
        <g transform="translate(50 50)" stroke="#fff6d5" strokeWidth="1.8" strokeLinecap="round">
          <path d="M0 -6V6M-5.2 -3L5.2 3M-5.2 3L5.2 -3" />
        </g>
      </g>
    </svg>
  );
}

/** Width of the empty side margin (matches the site's page padding). 0 = too small, hide. */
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

function CornerDecor({ side }: { side: 'left' | 'right' }) {
  const gutter = useSideGutter();
  if (!gutter) return null;
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        top: 0,
        zIndex: 41,
        pointerEvents: 'none',
        width: gutter,
        filter: 'drop-shadow(0 3px 4px rgba(0, 40, 10, 0.25))',
        ...(side === 'right' ? { right: 0, transform: 'scaleX(-1)' } : { left: 0 }),
      }}
    >
      <CornerSwagArt />
    </div>
  );
}

export function ChristmasTop() {
  const active = useChristmasSeason();
  if (!active) return null;
  return (
    <>
      <CornerDecor side="left" />
      <CornerDecor side="right" />
    </>
  );
}

/* ================= Home divider ================= */

export function ChristmasDivider() {
  const active = useChristmasSeason();
  if (!active) return null;
  return (
    <div className={styles.divider} aria-hidden="true">
      <span className={styles.dividerHang}>
        <Bauble size={26} color="red" />
      </span>
      <span className={styles.dividerMid}>
        <span className={styles.dividerLine} />
        <span className={styles.dividerItems}>
          <span className={styles.dividerOuter}>
            <Gift width={30} color="blue" />
          </span>
          <Gift width={34} color="red" />
          <Tree width={48} />
          <Gift width={34} color="green" />
          <span className={styles.dividerOuter}>
            <Gift width={30} color="gold" />
          </span>
        </span>
        <span className={styles.dividerLine} />
      </span>
      <span className={styles.dividerHang} style={{ animationDelay: '0.8s' }}>
        <Bauble size={26} color="gold" delay={0.6} />
      </span>
    </div>
  );
}

/* ================= Footer strip: trees + gifts ================= */

export function ChristmasFooterDecor() {
  const active = useChristmasSeason();
  if (!active) return null;
  return (
    <div className={`footer-shell ${styles.footerDecor}`} aria-hidden="true">
      <div className={styles.footerRow}>
        <span className={styles.footerGroup}>
          <Tree width={64} />
          <Gift width={30} color="red" />
          <Gift width={24} color="gold" />
          <span className={styles.hideMobile}>
            <Gift width={28} color="blue" />
          </span>
        </span>
        <span className={styles.footerGreeting}>
          <span className={styles.greetRow}>
            <Holly />
            <span className={styles.greetTitle}>Merry Christmas</span>
            <Holly />
          </span>
          <span className={styles.greetLine}>Ghar ka khana, festive wala pyaar - healthy rahiye, khush rahiye!</span>
        </span>
        <span className={styles.footerGroup}>
          <span className={styles.hideMobile}>
            <Gift width={28} color="purple" />
          </span>
          <Gift width={24} color="green" />
          <Gift width={30} color="red" />
          <Tree width={64} />
        </span>
      </div>
    </div>
  );
}

/* ================= Snow (every page) ================= */

const FLAKE = '\u2744';
const SNOW = Array.from({ length: 46 }, (_, i) => ({
  x: (i * 37 + 11) % 100,
  size: 8 + ((i * 7) % 12),
  dur: 9 + ((i * 13) % 10),
  delay: -((i * 1.7) % 16),
  sway: 12 + ((i * 11) % 30),
  op: 0.55 + ((i * 3) % 5) / 10,
  glyph: i % 3 === 0,
  extra: i >= 24,
}));

function Snow({ className = '' }: { className?: string }) {
  return (
    <div className={`${styles.snowLayer} ${className}`} aria-hidden="true">
      {SNOW.map((f, i) => (
        <span
          key={i}
          className={`${styles.flake} ${f.glyph ? '' : styles.flakeDot} ${f.extra ? styles.flakeExtra : ''}`}
          style={{
            '--x': `${f.x}%`,
            '--size': `${f.size}px`,
            '--dur': `${f.dur}s`,
            '--delay': `${f.delay}s`,
            '--sway': `${f.sway}px`,
            '--op': f.op,
          } as Vars}
        >
          {f.glyph ? FLAKE : null}
        </span>
      ))}
    </div>
  );
}

/* ================= Gift boxes tumbling down the side margins ================= */

const TUMBLE: { side: 'left' | 'right'; x: number; size: number; dur: number; delay: number; color: GiftColor; spin: number }[] = [
  { side: 'left', x: 18, size: 34, dur: 16, delay: 0, color: 'red', spin: 1 },
  { side: 'left', x: 52, size: 28, dur: 19, delay: -6, color: 'green', spin: -1 },
  { side: 'left', x: 30, size: 30, dur: 17, delay: -11, color: 'gold', spin: 1 },
  { side: 'left', x: 60, size: 24, dur: 21, delay: -15, color: 'blue', spin: -1 },
  { side: 'right', x: 22, size: 30, dur: 18, delay: -3, color: 'purple', spin: -1 },
  { side: 'right', x: 56, size: 34, dur: 16, delay: -9, color: 'red', spin: 1 },
  { side: 'right', x: 34, size: 26, dur: 20, delay: -13, color: 'green', spin: -1 },
  { side: 'right', x: 62, size: 24, dur: 22, delay: -18, color: 'gold', spin: 1 },
  { side: 'left', x: 40, size: 26, dur: 15, delay: -4, color: 'purple', spin: 1 },
  { side: 'left', x: 14, size: 22, dur: 23, delay: -19, color: 'red', spin: -1 },
  { side: 'right', x: 44, size: 28, dur: 15, delay: -7, color: 'blue', spin: 1 },
  { side: 'right', x: 12, size: 22, dur: 24, delay: -16, color: 'green', spin: -1 },
];

function TumblingGifts() {
  const gutter = useSideGutter();
  if (gutter < 96 || prefersReducedMotion()) return null;
  return (
    <div className={styles.tumbleLayer} aria-hidden="true">
      {TUMBLE.map((g, i) => (
        <span
          key={i}
          className={styles.tumbleGift}
          style={{
            [g.side]: `${(g.x / 100) * gutter}px`,
            width: g.size,
            '--dur': `${g.dur}s`,
            '--delay': `${g.delay}s`,
            '--spin': `${g.spin * 540}deg`,
          } as Vars}
        >
          <Gift width={g.size} color={g.color} />
        </span>
      ))}
    </div>
  );
}

/* ================= Magic burst + floating tree ================= */

const MAGIC_COLORS = ['#f5c451', '#ef4444', '#22c55e', '#ffffff', '#3b82f6', '#e879f9'];
const MAGIC_GIFTS: GiftColor[] = ['red', 'green', 'blue', 'gold', 'purple', 'red'];

interface Burst {
  id: number;
  x: number;
  y: number;
}
let burstSeq = 0;

function MagicLayer() {
  const [bursts, setBursts] = useState<Burst[]>([]);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const onMagic = (e: Event) => {
      const d = (e as CustomEvent<{ x?: number; y?: number }>).detail || {};
      const b: Burst = {
        id: ++burstSeq,
        x: typeof d.x === 'number' ? d.x : window.innerWidth / 2,
        y: typeof d.y === 'number' ? d.y : window.innerHeight / 2,
      };
      setBursts((prev) => [...prev, b].slice(-4));
      window.setTimeout(() => setBursts((prev) => prev.filter((x) => x.id !== b.id)), 2200);
    };
    window.addEventListener(XMAS_MAGIC_EVENT, onMagic);
    return () => window.removeEventListener(XMAS_MAGIC_EVENT, onMagic);
  }, []);

  if (bursts.length === 0) return null;
  return (
    <div className={styles.magicLayer} aria-hidden="true">
      {bursts.map((b) => (
        <span key={b.id} className={styles.magic} style={{ left: b.x, top: b.y }}>
          {Array.from({ length: 24 }, (_, i) => (
            <span
              key={i}
              className={styles.magicStar}
              style={{ '--a': `${(360 / 24) * i}deg`, '--d': `${70 + ((i * 17) % 60)}px`, '--c': MAGIC_COLORS[i % MAGIC_COLORS.length] } as Vars}
            />
          ))}
          {MAGIC_GIFTS.map((g, i) => (
            <span
              key={`g${i}`}
              className={styles.magicGift}
              style={{ '--dx': `${(i - 2.5) * 38}px`, '--dy': `${-90 - (i % 3) * 40}px`, '--r': `${(i - 2.5) * 14}deg`, '--delay': `${i * 0.06}s` } as Vars}
            >
              <Gift width={24} color={g} />
            </span>
          ))}
        </span>
      ))}
    </div>
  );
}

function FloatingTree() {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    const t = window.setTimeout(() => setOpen(false), 6000);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <button
      type="button"
      className={styles.floatBtn}
      aria-label="Merry Christmas - tap for a surprise"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        fireChristmasMagic(r.left + 24, r.top);
      }}
    >
      <Tree width={30} />
      <span className={`${styles.floatLabel} ${open ? styles.floatLabelOpen : ''}`}>Merry Christmas!</span>
    </button>
  );
}

/* ================= Intro: Santa walks in, gift opens by magic ================= */

const SKY_STARS = Array.from({ length: 34 }, (_, i) => ({
  x: (i * 29 + 7) % 100,
  y: (i * 17 + 3) % 55,
  delay: ((i * 37) % 180) / 100,
}));
const GIFT_SPARKS = Array.from({ length: 28 }, (_, i) => ({
  a: (360 / 28) * i,
  d: 80 + ((i * 23) % 110),
  c: MAGIC_COLORS[i % MAGIC_COLORS.length],
  delay: (i % 4) * 0.04,
}));

function IntroLetters({ text }: { text: string }) {
  return (
    <>
      {text.split('').map((ch, i) =>
        ch === ' ' ? (
          <span key={i} className={styles.merrySpace} />
        ) : (
          <span key={i} className={styles.merryLetter} style={{ '--i': i } as Vars}>
            {ch}
          </span>
        )
      )}
    </>
  );
}

function ChristmasIntro({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = window.setTimeout(onDone, 7900);
    return () => window.clearTimeout(t);
  }, [onDone]);

  return (
    <div className={styles.intro} aria-hidden="true">
      <div className={styles.sky}>
        {SKY_STARS.map((s, i) => (
          <span key={i} className={styles.skyStar} style={{ left: `${s.x}%`, top: `${s.y}%`, '--delay': `${s.delay}s` } as Vars} />
        ))}
      </div>

      <span className={styles.groundTrees} style={{ left: '4%' }}>
        <Tree width={46} />
        <Tree width={64} />
      </span>
      <span className={styles.groundTrees} style={{ right: '4%' }}>
        <Tree width={56} />
        <Tree width={40} />
      </span>
      <div className={styles.ground}>
        <svg viewBox="0 0 1000 200" preserveAspectRatio="none">
          <path d="M0 70 Q160 20 330 60 T680 50 T1000 60 V200 H0 Z" fill="#e8f1ff" />
          <path d="M0 110 Q220 70 480 100 T1000 95 V200 H0 Z" fill="#ffffff" />
        </svg>
      </div>

      <Snow className={styles.introSnow} />

      <div className={styles.introBells}>
        <span className={styles.introBellHang}>
          <JingleBell />
        </span>
        <span className={styles.introBellHang}>
          <JingleBell />
        </span>
      </div>

      <div className={styles.santa}>
        <span className={styles.santaBody}>
          <Santa />
        </span>
      </div>

      <div className={styles.giftStage}>
        <div className={styles.introGift}>
          <span className={styles.giftGlow} />
          <Gift width={200} color="red" lidClass={styles.giftLid} />
          <span className={styles.giftSparks}>
            {GIFT_SPARKS.map((s, i) => (
              <span key={i} className={styles.magicStar} style={{ '--a': `${s.a}deg`, '--d': `${s.d}px`, '--c': s.c, '--delay': `${s.delay}s` } as Vars} />
            ))}
          </span>
        </div>
      </div>

      <div className={styles.introText}>
        <div className={styles.merry}>
          <IntroLetters text="Merry Christmas" />
        </div>
        <div className={styles.introSmall}>With love from Team DTPS</div>
      </div>
    </div>
  );
}

/** Mount once in the layout: snow, home-page intro, magic burst and the floating tree. */
export default function ChristmasFestive() {
  const active = useChristmasSeason();
  const pathname = usePathname();
  // Intro only when the visitor lands on the home page.
  const [isHome] = useState(pathname === '/');
  const [showIntro, setShowIntro] = useState(isHome);
  const hideIntro = useCallback(() => setShowIntro(false), []);

  useEffect(() => {
    if (prefersReducedMotion()) setShowIntro(false);
  }, []);

  if (!active) return null;
  return (
    <>
      <Snow />
      <TumblingGifts />
      {showIntro && <ChristmasIntro onDone={hideIntro} />}
      <MagicLayer />
      <FloatingTree />
    </>
  );
}
