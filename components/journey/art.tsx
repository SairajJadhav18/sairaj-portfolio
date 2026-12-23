// Poster-style scene layers for the scroll journey, with light, haze and shading for depth.
// Every scene frame is 1600 × 900 units. Layers wider than 1600 are panned by Journey.
// Shared ground: the road runs from y 724 to y 860; car wheels sit at y 842.
import type { ReactNode } from 'react';

export const FRAME = { w: 1600, h: 900 };
export const ROAD_TOP = 724;
export const CAR_BASE = 842;

function rng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function Svg({ w = 1600, h = 900, children }: { w?: number; h?: number; children: ReactNode }) {
  return <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">{children}</svg>;
}

type Stop = [number, string, number?];
const V = (id: string, stops: Stop[]) => (
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
    {stops.map(([o, c, a = 1]) => <stop key={o} offset={o} stopColor={c} stopOpacity={a} />)}
  </linearGradient>
);
const H = (id: string, stops: Stop[]) => (
  <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
    {stops.map(([o, c, a = 1]) => <stop key={o} offset={o} stopColor={c} stopOpacity={a} />)}
  </linearGradient>
);
const Glow = (id: string, color: string, a = 0.85) => (
  <radialGradient id={id}><stop offset="0" stopColor={color} stopOpacity={a} /><stop offset="1" stopColor={color} stopOpacity="0" /></radialGradient>
);

function Cloud({ x, y, s = 1, tone = '#fff', shade = '#dfe7ea', o = 0.9 }: { x: number; y: number; s?: number; tone?: string; shade?: string; o?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <ellipse cx="0" cy="10" rx="150" ry="22" fill={shade} />
      <circle cx="-70" cy="-6" r="38" fill={tone} />
      <circle cx="-10" cy="-28" r="52" fill={tone} />
      <circle cx="58" cy="-10" r="40" fill={tone} />
      <ellipse cx="0" cy="4" rx="140" ry="22" fill={tone} />
      <ellipse cx="0" cy="18" rx="130" ry="10" fill={shade} opacity=".8" />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Shared track + foreground                                           */
/* ------------------------------------------------------------------ */
// 1760 wide so it can shift by one 160-unit period and wrap seamlessly; every detail repeats every 160.
export function Track({ id, asphalt = ['#5a626b', '#40474f'], kerbA = '#d8392f', kerbB = '#f4f1ea', edge = '#f4f1ea', pit = false, wet = false }: { id: string; asphalt?: [string, string]; kerbA?: string; kerbB?: string; edge?: string; pit?: boolean; wet?: boolean }) {
  const per = Array.from({ length: 11 }, (_, i) => i * 160);
  return (
    <Svg w={1760}>
      <defs>
        {V(`road-${id}`, [[0, asphalt[0]], [1, asphalt[1]]])}
        {V(`grass-${id}`, [[0, wet ? '#0f1a24' : '#6e9b6a'], [1, wet ? '#0a121a' : '#4f7a52']])}
        {V(`refl-${id}`, [[0, '#ffd88a', 0.5], [1, '#ffd88a', 0]])}
      </defs>
      <rect x={0} y={724} width={1760} height={136} fill={`url(#road-${id})`} />
      <rect x={0} y={800} width={1760} height={46} fill="#000" opacity={0.1} />
      {per.map(x => <g key={x} opacity={0.12}><rect x={x + 12} y={760} width={70} height={1.5} fill="#fff" /><rect x={x + 96} y={784} width={44} height={1.5} fill="#fff" /><rect x={x + 40} y={826} width={90} height={1.5} fill="#000" /></g>)}
      {!pit && per.map(x => (
        <g key={'k' + x}>
          <rect x={x} y={716} width={80} height={16} fill={kerbA} />
          <rect x={x + 80} y={716} width={80} height={16} fill={kerbB} />
          <rect x={x} y={716} width={160} height={4} fill="#fff" opacity={0.25} />
          <rect x={x} y={730} width={160} height={4} fill="#000" opacity={0.25} />
        </g>
      ))}
      {pit && <><rect x={0} y={716} width={1760} height={12} fill="#cdd3d6" /><rect x={0} y={726} width={1760} height={4} fill="#000" opacity={0.2} /></>}
      {pit && per.map(x => <rect key={'y' + x} x={x + 20} y={790} width={90} height={6} fill="#e8c547" />)}
      {wet && per.map(x => <g key={'r' + x}><rect x={x + 62} y={736} width={5} height={104} rx={2.5} fill={`url(#refl-${id})`} opacity={0.55} /><rect x={x + 70} y={742} width={3} height={70} rx={1.5} fill={`url(#refl-${id})`} opacity={0.35} /></g>)}
      <rect x={0} y={850} width={1760} height={5} fill={edge} opacity={0.85} />
      <rect x={0} y={855} width={1760} height={45} fill={`url(#grass-${id})`} />
    </Svg>
  );
}

export function NearFence({ id, grass = ['#5d8b5f', '#3e6644'], post = '#252c33', night = false, w = 3200 }: { id: string; grass?: [string, string]; post?: string; night?: boolean; w?: number }) {
  const els = [];
  const r = rng(w + (night ? 7 : 1));
  for (let x = 120; x < w; x += 520) {
    els.push(<rect key={'p' + x} x={x} y={690} width={9} height={210} rx={2} fill={`url(#post-${id})`} />);
    if (night) els.push(<circle key={'g' + x} cx={x + 4} cy={692} r={44} fill={`url(#lamp-${id})`} />);
  }
  const tufts = [];
  for (let x = 0; x < w; x += 28 + r() * 40) tufts.push(<path key={x} d={`M${x} 900 Q${x + 4} ${872 - r() * 18} ${x + 10} ${866 - r() * 16} Q${x + 12} 880 ${x + 16} 900 Z`} fill={grass[0]} opacity={0.9} />);
  return (
    <Svg w={w}>
      <defs>
        {H(`post-${id}`, [[0, post], [0.5, night ? '#33404d' : '#4a545d'], [1, post]])}
        {V(`fg-${id}`, [[0, grass[0]], [1, grass[1]]])}
        {Glow(`lamp-${id}`, '#ffe9b0', 0.8)}
      </defs>
      {[702, 782].map(y => <line key={y} x1={0} y1={y} x2={w} y2={y} stroke={post} strokeWidth={1.5} opacity={0.35} />)}
      {els}
      <path d={`M0 884 C ${w * 0.2} 870 ${w * 0.4} 880 ${w * 0.6} 872 S ${w * 0.9} 882 ${w} 874 L ${w} 900 L 0 900 Z`} fill={`url(#fg-${id})`} />
      {tufts}
    </Svg>
  );
}

/* ------------------------------------------------------------------ */
/* Scene 1 — Halifax waterfront at dawn (About + Education)            */
/* ------------------------------------------------------------------ */
export function S1Sky() {
  return (
    <Svg>
      <defs>
        {V('s1sky', [[0, '#9fc1cf'], [0.45, '#d9e2db'], [0.68, '#f6e2c2'], [1, '#f7d6a8']])}
        {Glow('s1sun', '#fff3d6', 0.95)}
        {Glow('s1sunw', '#ffd9a0', 0.5)}
      </defs>
      <rect width="1600" height="900" fill="url(#s1sky)" />
      <circle cx="1180" cy="560" r="520" fill="url(#s1sunw)" />
      <g opacity=".12" fill="#fff">
        {[-0.5, -0.25, 0, 0.22, 0.45, 0.7].map(a => <path key={a} d={`M1180 560 L${1180 + Math.cos(a - 1.57) * 1200 - 40} ${560 + Math.sin(a - 1.57) * 1200} L${1180 + Math.cos(a - 1.57) * 1200 + 40} ${560 + Math.sin(a - 1.57) * 1200} Z`} />)}
      </g>
      <circle cx="1180" cy="560" r="230" fill="url(#s1sun)" />
      <circle cx="1180" cy="560" r="58" fill="#fff8e8" />
      <Cloud x={300} y={190} s={1.1} shade="#d7e1e3" />
      <Cloud x={980} y={150} s={0.8} shade="#e8dccb" o={0.8} />
      <Cloud x={1460} y={250} s={0.6} shade="#efd8bc" o={0.7} />
    </Svg>
  );
}

export function S1Far() {
  const r = rng(11);
  const towers = [];
  let x = 220;
  while (x < 1020) {
    const w = 36 + r() * 50, h = 70 + r() * 170, top = 604 - h;
    towers.push(<rect key={x} x={x} y={top} width={w} height={h} fill="url(#s1tower)" />);
    towers.push(<rect key={x + 'l'} x={x + w * 0.62} y={top} width={w * 0.38} height={h} fill="#6f8f99" opacity={0.45} />);
    for (let wy = top + 14; wy < 594; wy += 20) for (let wx = x + 7; wx < x + w * 0.6 - 4; wx += 12) if (r() > 0.5) towers.push(<rect key={`${wx}-${wy}`} x={wx} y={wy} width={5} height={8} fill={r() > 0.7 ? '#ffe8bd' : '#d6e4e7'} opacity={0.8} />);
    x += w + 6 + r() * 14;
  }
  const hangers = [];
  for (let hx = 1460; hx <= 1820; hx += 20) {
    const t = (hx - 1460) / 360, cy = 420 + 124 * (1 - Math.pow(2 * t - 1, 2));
    hangers.push(<line key={hx} x1={hx} y1={cy} x2={hx} y2={560} stroke="#7898a1" strokeWidth={1.2} />);
  }
  return (
    <Svg w={2000}>
      <defs>
        {V('s1hill', [[0, '#9cb8be'], [1, '#c6d6d4']])}
        {V('s1hill2', [[0, '#b7cbcc'], [1, '#d8e2dd']])}
        {V('s1tower', [[0, '#9db7be'], [1, '#7f9ea8']])}
        {V('s1haze', [[0, '#f6e2c2', 0], [1, '#f6e2c2', 0.7]])}
      </defs>
      <path d="M0 560 C 260 500 420 540 640 500 C 820 470 1020 520 1260 486 C 1460 460 1700 500 2000 470 L2000 620 L0 620 Z" fill="url(#s1hill2)" />
      <path d="M0 610 C 200 530 380 566 520 528 C 700 480 900 548 1100 510 C 1300 474 1500 530 1700 500 C 1850 482 1950 506 2000 502 L2000 620 L0 620 Z" fill="url(#s1hill)" />
      {towers}
      <path d="M1060 604 L1060 470 L1090 438 L1120 470 L1120 604 Z" fill="url(#s1tower)" />
      <circle cx="1090" cy="488" r="10" fill="#eef3f2" />
      <line x1="1090" y1="488" x2="1090" y2="481" stroke="#56707a" strokeWidth="2" />
      <rect x="1452" y="396" width="16" height="204" fill="#6b8e98" />
      <rect x="1812" y="396" width="16" height="204" fill="#6b8e98" />
      <rect x="1446" y="430" width="28" height="6" fill="#6b8e98" />
      <rect x="1806" y="430" width="28" height="6" fill="#6b8e98" />
      <path d="M1300 560 Q1380 520 1460 416 Q1640 560 1820 416 Q1900 520 1990 560" fill="none" stroke="#6b8e98" strokeWidth={4} />
      {hangers}
      <rect x="1280" y="556" width="720" height="10" fill="#6b8e98" />
      <rect x="1280" y="566" width="720" height="4" fill="#4f6f78" opacity=".6" />
      <rect x="0" y="420" width="2000" height="200" fill="url(#s1haze)" />
    </Svg>
  );
}

function Boat({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 L0 -64 L40 0 Z" fill="#f6f1e6" /><path d="M0 -64 L0 0 L-26 0 Z" fill="#e4dccd" />
      <path d="M-30 0 L48 0 L38 12 L-22 12 Z" fill="#33505c" /><rect x="-26" y="12" width="70" height="3" fill="#000" opacity=".12" />
    </g>
  );
}

export function S1Sea() {
  const waves = [];
  for (let i = 0; i < 34; i++) waves.push(<rect key={i} x={(i * 173) % 1600} y={614 + ((i * 37) % 112)} width={30 + (i % 5) * 20} height={2.5} rx={1.2} fill="#eef5f2" opacity={0.35 + (i % 3) * 0.12} />);
  const glitter = [];
  for (let i = 0; i < 22; i++) glitter.push(<rect key={i} x={1180 - 70 + ((i * 53) % 140) - (i % 2) * 10} y={606 + i * 5.5} width={22 + ((i * 29) % 60)} height={2.4} rx={1.2} fill="#fff4d8" opacity={0.85 - i * 0.03} />);
  return (
    <Svg>
      <defs>{V('s1sea', [[0, '#a7c7c9'], [0.3, '#86b2bb'], [1, '#5a8d9c']])}</defs>
      <rect x="0" y="600" width="1600" height="140" fill="url(#s1sea)" />
      <rect x="0" y="600" width="1600" height="3" fill="#fff" opacity=".35" />
      {glitter}
      {waves}
      <Boat x={300} y={652} s={0.9} />
      <Boat x={770} y={676} s={0.65} />
    </Svg>
  );
}

// Mid layer: barrier, trees, a lighthouse on the rocks, and the tunnel portal at x 2450.
export const S1_PORTAL = { x: 2450, y: 610, w: 2800 };
export function S1Mid() {
  const trees = [];
  const r = rng(5);
  for (let x = 60; x < 2100; x += 140 + r() * 120) {
    if (x > 1120 && x < 1440) continue;
    const s = 0.7 + r() * 0.6;
    trees.push(
      <g key={x} transform={`translate(${x} 706) scale(${s})`}>
        <rect x={-5} y={-40} width={10} height={40} fill="#4b5a4f" />
        <path d="M0 -150 L44 -38 L-44 -38 Z" fill="#4c7863" /><path d="M0 -150 L44 -38 L0 -38 Z" fill="#3e6553" />
        <path d="M0 -196 L34 -98 L-34 -98 Z" fill="#5a8b72" /><path d="M0 -196 L34 -98 L0 -98 Z" fill="#497661" />
      </g>,
    );
  }
  const posts = [];
  for (let x = 0; x < 2200; x += 90) posts.push(<rect key={x} x={x} y={698} width={7} height={26} fill="#6e7a80" />);
  const stones = [];
  for (let i = 0; i < 11; i++) {
    const a = Math.PI + (i / 10) * Math.PI, R = 205;
    const sx = 2450 + Math.cos(a) * R, sy = 640 + Math.sin(a) * R;
    stones.push(<rect key={i} x={sx - 16} y={sy - 14} width={32} height={28} rx={3} fill={i % 2 ? '#b3b4ad' : '#a2a39c'} stroke="#8d8e87" strokeWidth={2} transform={`rotate(${(a * 180) / Math.PI + 90} ${sx} ${sy})`} />);
  }
  return (
    <Svg w={2800}>
      <defs>
        {H('s1lh', [[0, '#d9d2c4'], [0.4, '#fbf7ee'], [1, '#cfc7b8']])}
        {H('s1lhr', [[0, '#b52d24'], [0.4, '#e0453a'], [1, '#a5281f']])}
        {V('s1rock', [[0, '#8e999b'], [1, '#606c70']])}
        {V('s1green', [[0, '#7c9e86'], [1, '#5f8270']])}
        {V('s1mouth', [[0, '#050608'], [1, '#14181c']])}
        {Glow('s1beam', '#fff1c4', 0.9)}
      </defs>
      {trees}
      <path d="M1120 722 C 1150 652 1220 640 1272 656 C 1326 630 1394 652 1440 722 Z" fill="url(#s1rock)" />
      <path d="M1170 700 C 1200 670 1240 664 1270 672" stroke="#a9b3b4" strokeWidth="4" fill="none" opacity=".7" />
      <path d="M1236 660 L1250 470 L1300 470 L1314 660 Z" fill="url(#s1lh)" />
      <path d="M1243 560 L1307 560 L1310 604 L1240 604 Z" fill="url(#s1lhr)" />
      <rect x="1242" y="466" width="66" height="8" fill="#2b3238" />
      <rect x="1246" y="436" width="58" height="32" fill="#2b3238" />
      <rect x="1254" y="442" width="42" height="22" fill="#ffe8a8" />
      <circle cx="1275" cy="453" r="60" fill="url(#s1beam)" />
      <path d="M1238 436 L1275 406 L1312 436 Z" fill="url(#s1lhr)" />
      <rect x="0" y="700" width="2200" height="14" fill="#cfd6d9" />
      <rect x="0" y="700" width="2200" height="3" fill="#fff" opacity=".6" />
      <rect x="0" y="710" width="2200" height="4" fill="#8f9aa0" />
      {posts}
      <path d="M2040 724 C 2110 520 2250 396 2460 386 C 2650 378 2770 470 2800 560 L2800 724 Z" fill="url(#s1green)" />
      <path d="M2100 560 C 2180 470 2280 430 2380 420" stroke="#94b39b" strokeWidth="6" fill="none" opacity=".6" />
      <path d="M2160 724 C 2200 600 2300 520 2450 512 C 2600 508 2720 600 2760 724 Z" fill="#8c908b" />
      <path d="M2200 724 L2200 640 A 250 250 0 0 1 2700 640 L2700 724 Z" fill="#a7a9a2" />
      <path d="M2290 724 L2290 660 A 160 160 0 0 1 2610 660 L2610 724 Z" fill="url(#s1mouth)" />
      <path d="M2300 724 L2300 664 A 150 150 0 0 1 2370 540" stroke="#000" strokeWidth="18" fill="none" opacity=".35" />
      {stones}
    </Svg>
  );
}

/* ------------------------------------------------------------------ */
/* Scene 2 — Pit lane (Experience)                                      */
/* ------------------------------------------------------------------ */
export const S2_BAYS = [400, 1300, 2200, 3100];
export function S2Back() {
  return (
    <Svg>
      <defs>{V('s2sky', [[0, '#c3d6df'], [0.6, '#e5ecec'], [1, '#f2f2ec']])}</defs>
      <rect width="1600" height="900" fill="url(#s2sky)" />
      <Cloud x={240} y={90} s={0.7} shade="#d5e0e4" o={0.8} />
      <Cloud x={1250} y={70} s={0.55} shade="#d5e0e4" o={0.7} />
    </Svg>
  );
}

function CrewMember({ x, y, color, dir = 1 }: { x: number; y: number; color: string; dir?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${dir} 1)`}>
      <rect x={-17} y={-72} width={34} height={64} rx={13} fill={color} />
      <rect x={-17} y={-72} width={12} height={64} rx={6} fill="#fff" opacity=".12" />
      <rect x={-17} y={-44} width={34} height={6} fill="#fff" opacity=".7" />
      <circle cx={0} cy={-86} r={15} fill="#f3efe6" />
      <path d="M-11 -90 C -6 -94 8 -94 12 -90 L 12 -84 L -11 -84 Z" fill="#1f2a36" />
      <rect x={-14} y={-10} width={12} height={10} rx={2} fill="#1d232a" />
      <rect x={2} y={-10} width={12} height={10} rx={2} fill="#1d232a" />
    </g>
  );
}

export function S2Garages({ labels }: { labels: { team: string; role: string }[] }) {
  return (
    <Svg w={3600}>
      <defs>
        {V('s2glass', [[0, '#8fb2c4'], [0.55, '#b9d0d9'], [1, '#6e8fa0']])}
        {V('s2wall', [[0, '#f3f0e8'], [1, '#e0dbd0']])}
        {V('s2inside', [[0, '#4a5560'], [0.35, '#2e3740'], [1, '#232a31']])}
        {V('s2floor', [[0, '#3c4650'], [1, '#2a3138']])}
        {Glow('s2lamp', '#fff6dc', 0.7)}
      </defs>
      <rect x="0" y="150" width="3600" height="110" fill="url(#s2glass)" />
      {Array.from({ length: 31 }, (_, i) => <rect key={i} x={i * 120} y={150} width={6} height={110} fill="#5d7584" />)}
      {Array.from({ length: 16 }, (_, i) => <path key={'r' + i} d={`M${i * 240 + 30} 150 L${i * 240 + 90} 150 L${i * 240 + 40} 260 L${i * 240 - 20} 260 Z`} fill="#fff" opacity=".18" />)}
      <rect x="0" y="140" width="3600" height="12" fill="#1f3a5f" />
      <rect x="0" y="260" width="3600" height="465" fill="url(#s2wall)" />
      <rect x="0" y="260" width="3600" height="46" fill="#1f3a5f" />
      <rect x="0" y="302" width="3600" height="4" fill="#d8392f" />
      {S2_BAYS.map((cx, i) => {
        const l = labels[i];
        const crewColor = ['#1f3a5f', '#2f6f73', '#7a3b2e', '#55606b'][i];
        return (
          <g key={cx}>
            <rect x={cx - 336} y={326} width={672} height={84} rx={8} fill="#000" opacity=".08" />
            <rect x={cx - 330} y={322} width={660} height={80} rx={8} fill="#fbfaf6" stroke="#1f3a5f" strokeWidth={3} />
            <text x={cx} y={360} textAnchor="middle" fontWeight={700} fontSize={30} letterSpacing={3} fill="#1f3a5f">{l?.team.toUpperCase()}</text>
            <text x={cx} y={388} textAnchor="middle" fontSize={18} letterSpacing={2} fill="#55606b">{l?.role.toUpperCase()}</text>
            <rect x={cx - 304} y={424} width={608} height={304} fill="#c9c3b6" />
            <rect x={cx - 300} y={428} width={600} height={300} fill="url(#s2inside)" />
            {[0, 1, 2, 3, 4].map(k => <g key={k}><rect x={cx - 270 + k * 116} y={438} width={80} height={6} rx={3} fill="#fff7e0" /><ellipse cx={cx - 230 + k * 116} cy={452} rx={70} ry={28} fill="url(#s2lamp)" /></g>)}
            <rect x={cx - 300} y={470} width={600} height={90} fill="#3a444e" opacity=".5" />
            <text x={cx} y={526} textAnchor="middle" fontWeight={700} fontSize={26} letterSpacing={8} fill="#fff" opacity=".18">{`BOX 0${i + 1}`}</text>
            <rect x={cx - 300} y={660} width={600} height={68} fill="url(#s2floor)" />
            {[0, 1, 2].map(k => <g key={k}><rect x={cx - 272} y={688 - k * 34} width={78} height={32} rx={12} fill="#d8392f" /><rect x={cx - 272} y={688 - k * 34} width={78} height={8} rx={4} fill="#fff" opacity=".2" /></g>)}
            {[0, 1].map(k => <g key={k}><rect x={cx + 196} y={688 - k * 34} width={78} height={32} rx={12} fill="#1f3a5f" /><rect x={cx + 196} y={688 - k * 34} width={78} height={8} rx={4} fill="#fff" opacity=".18" /></g>)}
            <rect x={cx + 92} y={628} width={82} height={92} rx={5} fill="#c9362c" />
            <rect x={cx + 92} y={628} width={20} height={92} rx={5} fill="#fff" opacity=".12" />
            {[0, 1, 2].map(k => <rect key={k} x={cx + 98} y={640 + k * 26} width={70} height={4} fill="#8e241d" />)}
            <CrewMember x={cx - 126} y={728} color={crewColor} />
            <CrewMember x={cx - 54} y={728} color={crewColor} dir={-1} />
            <CrewMember x={cx + 22} y={728} color={crewColor} />
            <rect x={cx - 300} y={718} width={600} height={10} fill="#000" opacity=".25" />
          </g>
        );
      })}
    </Svg>
  );
}

export function PitWall() {
  const signs = [];
  for (let x = 760; x < 3400; x += 900) signs.push(
    <g key={x}>
      <rect x={x} y={700} width={10} height={160} fill="#2b3238" />
      <rect x={x - 46} y={660} width={104} height={56} rx={8} fill="#fbfaf6" stroke="#d8392f" strokeWidth={6} />
      <text x={x + 5} y={699} textAnchor="middle" fontWeight={700} fontSize={28} fill="#1d232a">60</text>
    </g>,
  );
  return (
    <Svg w={3400}>
      <defs>{V('s2pw', [[0, '#d5dadd'], [1, '#a9b1b6']])}</defs>
      {signs}
      <rect x="0" y="860" width="3400" height="40" fill="url(#s2pw)" />
      <rect x="0" y="856" width="3400" height="8" fill="#d8392f" />
      <rect x="0" y="864" width="3400" height="3" fill="#000" opacity=".15" />
    </Svg>
  );
}

/* ------------------------------------------------------------------ */
/* Scene 3 — Night street circuit (Skills)                              */
/* ------------------------------------------------------------------ */
export function S3Sky() {
  const r = rng(3);
  return (
    <Svg>
      <defs>
        {V('s3sky', [[0, '#060e1b'], [0.55, '#14243d'], [0.85, '#2c3d5c'], [1, '#4b4f66']])}
        {Glow('s3moon', '#f3efe0', 0.35)}
      </defs>
      <rect width="1600" height="900" fill="url(#s3sky)" />
      {Array.from({ length: 90 }, (_, i) => <circle key={i} cx={r() * 1600} cy={r() * 400} r={r() * 1.5 + 0.3} fill="#fff" opacity={0.25 + r() * 0.55} />)}
      <circle cx="320" cy="150" r="120" fill="url(#s3moon)" />
      <circle cx="320" cy="150" r="34" fill="#f3efe0" />
      <circle cx="334" cy="142" r="30" fill="#0d182b" />
    </Svg>
  );
}

export function S3City() {
  const r = rng(21);
  const els = [];
  let x = 0;
  while (x < 2400) {
    const w = 60 + r() * 90, h = 160 + r() * 330, top = 724 - h;
    els.push(<rect key={'b' + x} x={x} y={top} width={w} height={h} fill="url(#s3bld)" />);
    els.push(<rect key={'e' + x} x={x} y={top} width={w} height={3} fill="#5577a8" opacity=".5" />);
    if (r() > 0.6) els.push(<circle key={'a' + x} cx={x + w / 2} cy={top - 6} r={3} fill="#ff5a4e" />);
    for (let wy = top + 16; wy < 704; wy += 19) for (let wx = x + 8; wx < x + w - 8; wx += 12) if (r() > 0.6) els.push(<rect key={`${wx}-${wy}`} x={wx} y={wy} width={6} height={9} fill={r() > 0.85 ? '#a9d8ff' : '#f2c76b'} opacity={0.5 + r() * 0.4} />);
    x += w + 4;
  }
  const cx = 1880, cy = 420, R = 200;
  const spokes = [], cabins = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    spokes.push(<line key={i} x1={cx} y1={cy} x2={cx + Math.cos(a) * R} y2={cy + Math.sin(a) * R} stroke="#4f74a8" strokeWidth={1.4} opacity=".8" />);
    cabins.push(<circle key={i} cx={cx + Math.cos(a) * R} cy={cy + Math.sin(a) * R} r={7} fill="#f2c76b" />);
  }
  return (
    <Svg w={2400}>
      <defs>
        {V('s3bld', [[0, '#1b2f4e'], [1, '#0f1b2e']])}
        {V('s3glow', [[0, '#e8a35c', 0], [1, '#e8a35c', 0.22]])}
        {Glow('s3wheel', '#f2c76b', 0.25)}
      </defs>
      <circle cx={cx} cy={cy} r={R + 70} fill="url(#s3wheel)" />
      <path d={`M${cx - 120} 724 L${cx} ${cy} L${cx + 120} 724`} stroke="#2a4266" strokeWidth={10} fill="none" />
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="#5a80b5" strokeWidth={5} />
      {spokes}
      {cabins}
      {els}
      <rect x="0" y="560" width="2400" height="164" fill="url(#s3glow)" />
    </Svg>
  );
}

export const S3_BOARDS = [500, 1250, 2000, 2750];
// Lay skill names out left to right and wrap to a new row when the next one won't fit, so long names
// (e.g. "AWS EC2 / S3 / IAM / VPC") never run into their neighbour. Widths are estimated for Jost at 24 units.
function flowItems(items: string[], left: number, right: number) {
  const charW = 12.4, gap = 34, rowH = 40, maxRows = 3;
  const out: { text: string; x: number; y: number }[] = [];
  let x = left, row = 0;
  for (const text of items) {
    const w = (text.length + 2) * charW;
    if (x > left && x + w > right) { row++; x = left; }
    if (row >= maxRows || w > right - left) break;
    out.push({ text, x, y: 418 + row * rowH });
    x += w + gap;
  }
  return out;
}
export function S3Boards({ groups }: { groups: { name: string; items: string[] }[] }) {
  return (
    <Svg w={3300}>
      <defs>
        {Glow('s3flood', '#fff4cc', 0.85)}
        {V('s3cone', [[0, '#fff4cc', 0.28], [1, '#fff4cc', 0]])}
        {V('s3panel', [[0, '#fffdf6'], [1, '#ece6d7']])}
      </defs>
      {[875, 1625, 2375].map(x => (
        <g key={x}>
          <path d={`M${x - 30} 196 L${x - 260} 724 L${x + 260} 724 L${x + 30} 196 Z`} fill="url(#s3cone)" />
          <rect x={x - 6} y={180} width={12} height={544} fill="#0b1524" />
          <rect x={x - 44} y={168} width={88} height={30} rx={4} fill="#1f2f48" />
          {[0, 1, 2].map(k => <circle key={k} cx={x - 26 + k * 26} cy={183} r={9} fill="#fffbe8" />)}
          <circle cx={x} cy={183} r={130} fill="url(#s3flood)" />
        </g>
      ))}
      {S3_BOARDS.map((cx, i) => {
        const g = groups[i];
        return (
          <g key={cx}>
            <ellipse cx={cx} cy={430} rx={380} ry={190} fill="url(#s3flood)" opacity={0.18} />
            <rect x={cx - 10} y={540} width={20} height={184} fill="#0b1524" />
            <rect x={cx - 304} y={296} width={608} height={258} rx={10} fill="#0b1524" />
            <rect x={cx - 290} y={310} width={580} height={230} rx={5} fill="url(#s3panel)" />
            <rect x={cx - 290} y={310} width={580} height={10} fill="#d8392f" />
            <text x={cx - 262} y={368} fontWeight={700} fontSize={30} letterSpacing={2} fill="#14223a">{g?.name.toUpperCase()}</text>
            {flowItems(g?.items ?? [], cx - 262, cx + 262).map(it => (
              <text key={it.text} x={it.x} y={it.y} fontSize={24} fill="#3a4656">{'— ' + it.text}</text>
            ))}
          </g>
        );
      })}
    </Svg>
  );
}

/* ------------------------------------------------------------------ */
/* Scene 4 — Main straight (Projects)                                   */
/* ------------------------------------------------------------------ */
export function S4Sky() {
  return (
    <Svg>
      <defs>{V('s4sky', [[0, '#8fc3dc'], [0.6, '#cfe6ee'], [1, '#f1f6f2']])}</defs>
      <rect width="1600" height="900" fill="url(#s4sky)" />
      <Cloud x={330} y={150} s={1.2} shade="#d3e3ea" />
      <Cloud x={1180} y={100} s={0.9} shade="#d3e3ea" o={0.85} />
      <Cloud x={1520} y={220} s={0.55} shade="#d3e3ea" o={0.7} />
    </Svg>
  );
}

export function S4Stand() {
  const crowd = ['#d8392f', '#1f3a5f', '#f4efe4', '#e8c547', '#2f6f73', '#9aa5aa', '#e07a3a'];
  const r = rng(8);
  const dots = [];
  for (let row = 0; row < 9; row++) {
    const y = 430 + row * 30, x0 = 120 - row * 10;
    for (let x = x0; x < 3080 + row * 10; x += 18) {
      const cx = x + r() * 6, cy = y + r() * 6, col = crowd[Math.floor(r() * crowd.length)];
      dots.push(<g key={`${row}-${x}`}><circle cx={cx} cy={cy + 6} r={7} fill={col} /><circle cx={cx} cy={cy - 4} r={4.5} fill="#e9cfb3" /></g>);
    }
  }
  return (
    <Svg w={3200}>
      <defs>
        {V('s4roof', [[0, '#27466e'], [1, '#162a45']])}
        {V('s4shade', [[0, '#0b1626', 0.45], [1, '#0b1626', 0]])}
        {V('s4tier', [[0, '#d7dde0'], [1, '#b9c2c6']])}
        {V('s4screen', [[0, '#1a2c48'], [1, '#0f1a2c']])}
        {Glow('s4sglow', '#9fc9ff', 0.35)}
      </defs>
      <path d="M40 290 L3160 290 L3180 334 L20 334 Z" fill="url(#s4roof)" />
      <rect x="20" y="330" width="3160" height="6" fill="#d8392f" />
      {Array.from({ length: 14 }, (_, i) => <rect key={i} x={100 + i * 230} y={336} width={12} height={376} fill="#8e9aa1" />)}
      <path d="M80 396 L3120 396 L3180 712 L20 712 Z" fill="url(#s4tier)" />
      {dots}
      <path d="M80 396 L3120 396 L3140 470 L60 470 Z" fill="url(#s4shade)" />
      <rect x="20" y="700" width="3160" height="30" fill="#1f3a5f" />
      {Array.from({ length: 12 }, (_, i) => <text key={i} x={140 + i * 260} y={722} fontWeight={700} fontSize={18} letterSpacing={3} fill="#f4efe4">LAP 01 · SJ</text>)}
      <ellipse cx="1600" cy="270" rx="520" ry="200" fill="url(#s4sglow)" />
      <rect x="1214" y="112" width="772" height="312" rx={12} fill="#0b121c" />
      <rect x="1232" y="130" width="736" height="276" rx={6} fill="url(#s4screen)" />
      <path d="M1232 130 L1600 130 L1420 406 L1232 406 Z" fill="#fff" opacity=".04" />
      <text x="1600" y="232" textAnchor="middle" fontWeight={700} fontSize={56} letterSpacing={6} fill="#f6f3ea">PROJECT SHOWCASE</text>
      <rect x="1440" y="262" width="320" height="4" fill="#d8392f" />
      <text x="1600" y="330" textAnchor="middle" fontSize={34} letterSpacing={10} fill="#e8c547">COMING SOON</text>
      <rect x="1584" y="424" width="32" height="40" fill="#0b121c" />
    </Svg>
  );
}

/* ------------------------------------------------------------------ */
/* Scene 5 — Finish line (Contact)                                       */
/* ------------------------------------------------------------------ */
export function S5Sky() {
  return (
    <Svg>
      <defs>
        {V('s5sky', [[0, '#e8b479'], [0.5, '#f5d6a4'], [0.8, '#f9e8cc'], [1, '#f6dcb8']])}
        {Glow('s5sun', '#fff1d0', 0.95)}
        {V('s5hill', [[0, '#c99d74'], [1, '#d9b994']])}
        {V('s5hill2', [[0, '#a98563'], [1, '#c4a07c']])}
      </defs>
      <rect width="1600" height="900" fill="url(#s5sky)" />
      <circle cx="380" cy="590" r="330" fill="url(#s5sun)" />
      <circle cx="380" cy="590" r="80" fill="#fff6e2" />
      <Cloud x={980} y={170} s={0.9} tone="#fbe9cf" shade="#eac79c" o={0.85} />
      <path d="M0 640 C 260 590 520 620 800 600 C 1080 580 1340 620 1600 596 L1600 724 L0 724 Z" fill="url(#s5hill)" opacity=".75" />
      <path d="M0 690 C 300 660 600 690 900 672 C 1200 656 1400 680 1600 668 L1600 724 L0 724 Z" fill="url(#s5hill2)" opacity=".8" />
    </Svg>
  );
}

function checker(x: number, y: number, w: number, h: number, cell: number, key: string) {
  const cells = [];
  for (let cy = 0; cy < h / cell; cy++) for (let cx = 0; cx < w / cell; cx++) if ((cx + cy) % 2 === 0) cells.push(<rect key={`${key}${cx}-${cy}`} x={x + cx * cell} y={y + cy * cell} width={cell} height={cell} fill="#14181d" />);
  return [<rect key={key + 'bg'} x={x} y={y} width={w} height={h} fill="#f6f3ea" />, ...cells];
}

export const S5_LINE = 940;
export function S5Gantry() {
  return (
    <Svg>
      <defs>
        {H('s5pillar', [[0, '#1f252b'], [0.5, '#46505a'], [1, '#1f252b']])}
        {V('s5beam', [[0, '#2a4a74'], [1, '#162a45']])}
        {V('s5post', [[0, '#e6e1d6'], [1, '#c8c2b5']])}
      </defs>
      <rect x="560" y="250" width="26" height="474" fill="url(#s5pillar)" />
      <rect x="1500" y="250" width="26" height="474" fill="url(#s5pillar)" />
      <rect x="540" y="220" width="1010" height="110" rx={6} fill="url(#s5beam)" />
      <rect x="540" y="326" width="1010" height="6" fill="#000" opacity=".2" />
      {checker(560, 236, 140, 78, 13, 'l')}
      {checker(1390, 236, 140, 78, 13, 'r')}
      <text x="1045" y="296" textAnchor="middle" fontWeight={700} fontSize={56} letterSpacing={18} fill="#f6f3ea">FINISH</text>
      {[0, 1, 2, 3, 4].map(i => <circle key={i} cx={830 + i * 54} cy={352} r={14} fill="#1b2129" stroke="#2a4a74" strokeWidth={4} />)}
      <rect x="1220" y="560" width="160" height="164" fill="url(#s5post)" />
      <rect x="1210" y="548" width="180" height="16" fill="#1f3a5f" />
      <rect x="1240" y="590" width="120" height="40" fill="#1f3a5f" opacity=".85" />
      <g transform="translate(1300 548)"><rect x={-17} y={-72} width={34} height={64} rx={13} fill="#e2652c" /><rect x={-17} y={-72} width={12} height={64} rx={6} fill="#fff" opacity=".15" /><circle cx={0} cy={-86} r={15} fill="#f3efe6" /><path d="M-11 -90 C -6 -94 8 -94 12 -90 L 12 -84 L -11 -84 Z" fill="#1f2a36" /></g>
    </Svg>
  );
}

// The waving chequered flag is its own small layer so it can rotate without repainting the gantry.
export function S5Flag() {
  return (
    <svg viewBox="0 0 220 160" aria-hidden="true">
      <rect x="6" y="0" width="8" height="160" fill="#2b3238" />
      <g>{checker(14, 4, 192, 112, 16, 'f')}</g>
    </svg>
  );
}

export function FinishLine() {
  return <Svg>{checker(S5_LINE - 30, 732, 60, 120, 15, 'fl')}</Svg>;
}
