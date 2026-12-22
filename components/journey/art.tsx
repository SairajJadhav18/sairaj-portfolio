// Flat, poster-style scene layers for the scroll journey.
// Every scene frame is 1600 × 900 units. Layers wider than 1600 are panned by Journey.
// Shared ground: the road surface runs from y 735 to y 860; cars sit with their wheels at y 842.
import type { ReactNode } from 'react';

export const FRAME = { w: 1600, h: 900 };
export const ROAD_TOP = 735;
export const CAR_BASE = 842;

function rng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function Svg({ w = 1600, h = 900, children, label }: { w?: number; h?: number; children: ReactNode; label?: string }) {
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden={label ? undefined : true} role={label ? 'img' : undefined} aria-label={label}>
      {children}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Shared track + foreground                                           */
/* ------------------------------------------------------------------ */
// The track is 1760 wide so it can be shifted by one 160-unit kerb period and wrap seamlessly.
export function Track({ asphalt = '#4a525b', edge = '#f4f1ea', kerbA = '#d8392f', kerbB = '#f4f1ea', pit = false }: { asphalt?: string; edge?: string; kerbA?: string; kerbB?: string; pit?: boolean }) {
  const stripes = [];
  for (let x = 0; x < 1760; x += 80) stripes.push(<rect key={x} x={x} y={724} width={80} height={14} fill={(x / 80) % 2 ? kerbB : kerbA} />);
  const dashes = [];
  if (pit) for (let x = 20; x < 1760; x += 160) dashes.push(<rect key={x} x={x} y={792} width={90} height={6} fill="#e8c547" />);
  return (
    <Svg w={1760}>
      <rect x={0} y={724} width={1760} height={176} fill={asphalt} />
      {!pit && stripes}
      {pit && <rect x={0} y={724} width={1760} height={12} fill="#c9cfd3" />}
      <rect x={0} y={742} width={1760} height={18} fill="#000" opacity={0.08} />
      {dashes}
      <rect x={0} y={852} width={1760} height={6} fill={edge} opacity={0.85} />
      <rect x={0} y={858} width={1760} height={42} fill="#000" opacity={0.12} />
    </Svg>
  );
}

export function NearFence({ grass = '#5f8b63', post = '#2b3238', night = false, w = 3200 }: { grass?: string; post?: string; night?: boolean; w?: number }) {
  const posts = [];
  for (let x = 120; x < w; x += 520) {
    posts.push(<rect key={'p' + x} x={x} y={680} width={8} height={220} fill={post} />);
    if (night) posts.push(<circle key={'g' + x} cx={x + 4} cy={684} r={36} fill="url(#lampGlow)" />);
  }
  return (
    <Svg w={w}>
      <defs>
        <radialGradient id="lampGlow"><stop offset="0" stopColor="#ffe9b0" stopOpacity="0.9" /><stop offset="1" stopColor="#ffe9b0" stopOpacity="0" /></radialGradient>
      </defs>
      {[700, 780].map(y => <line key={y} x1={0} y1={y} x2={w} y2={y} stroke={post} strokeWidth={1.5} opacity={0.35} />)}
      {posts}
      <path d={`M0 880 C ${w * 0.2} 862 ${w * 0.4} 874 ${w * 0.6} 866 S ${w * 0.9} 878 ${w} 868 L ${w} 900 L 0 900 Z`} fill={grass} />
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
        <linearGradient id="s1sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b9d4dd" /><stop offset="0.62" stopColor="#f4e2c6" /><stop offset="1" stopColor="#f6dcb8" /></linearGradient>
        <radialGradient id="s1sun"><stop offset="0" stopColor="#fff6df" /><stop offset="0.35" stopColor="#fff1d2" stopOpacity="0.9" /><stop offset="1" stopColor="#fff1d2" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#s1sky)" />
      <circle cx="1180" cy="520" r="260" fill="url(#s1sun)" />
      <circle cx="1180" cy="520" r="62" fill="#fff7e4" />
      <path d="M140 200 h260 a26 26 0 0 0 0 -24 h-40 a40 40 0 0 0 -76 -10 a30 30 0 0 0 -60 16 h-84 z" fill="#fff" opacity="0.55" />
      <path d="M980 140 h200 a22 22 0 0 0 0 -20 h-30 a34 34 0 0 0 -64 -8 a26 26 0 0 0 -50 14 h-56 z" fill="#fff" opacity="0.45" />
    </Svg>
  );
}

export function S1Far() {
  const r = rng(11);
  const towers = [];
  let x = 220;
  while (x < 1020) {
    const w = 36 + r() * 50, h = 70 + r() * 170;
    towers.push(<rect key={x} x={x} y={600 - h} width={w} height={h} fill={r() > 0.5 ? '#86a5ae' : '#7d9ca6'} />);
    for (let wy = 600 - h + 14; wy < 590; wy += 22) for (let wx = x + 8; wx < x + w - 8; wx += 14) if (r() > 0.55) towers.push(<rect key={`${wx}-${wy}`} x={wx} y={wy} width={5} height={8} fill="#c9dbe0" opacity={0.7} />);
    x += w + 6 + r() * 14;
  }
  const hangers = [];
  for (let hx = 1460; hx <= 1820; hx += 24) {
    const t = (hx - 1460) / 360, cy = 420 + 120 * (1 - Math.pow(2 * t - 1, 2));
    hangers.push(<line key={hx} x1={hx} y1={cy} x2={hx} y2={560} stroke="#6f929b" strokeWidth={1.5} />);
  }
  return (
    <Svg w={2000}>
      <path d="M0 610 C 200 520 380 560 520 520 C 700 470 900 540 1100 500 C 1300 460 1500 520 1700 490 C 1850 470 1950 500 2000 495 L2000 620 L0 620 Z" fill="#a8c3c8" />
      {towers}
      {/* hilltop clock tower */}
      <path d="M1060 600 L1060 470 L1090 440 L1120 470 L1120 600 Z" fill="#7895a0" />
      <circle cx="1090" cy="488" r="10" fill="#d9e5e8" />
      {/* suspension bridge across the harbour */}
      <rect x="1452" y="400" width="16" height="200" fill="#6a8d97" />
      <rect x="1812" y="400" width="16" height="200" fill="#6a8d97" />
      <path d="M1300 560 Q1380 520 1460 420 Q1640 560 1820 420 Q1900 520 1990 560" fill="none" stroke="#6a8d97" strokeWidth={4} />
      {hangers}
      <rect x="1280" y="556" width="720" height="10" fill="#6a8d97" />
    </Svg>
  );
}

export function S1Sea() {
  const waves = [];
  for (let i = 0; i < 26; i++) waves.push(<rect key={i} x={(i * 173) % 1600} y={612 + ((i * 37) % 110)} width={40 + (i % 4) * 22} height={3} rx={1.5} fill="#e6f0ee" opacity={0.55} />);
  return (
    <Svg>
      <defs><linearGradient id="s1sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8db8c1" /><stop offset="1" stopColor="#5f93a1" /></linearGradient></defs>
      <rect x="0" y="600" width="1600" height="140" fill="url(#s1sea)" />
      <rect x="1100" y="604" width="160" height="6" fill="#fff3d6" opacity="0.7" />
      <rect x="1130" y="618" width="110" height="4" fill="#fff3d6" opacity="0.5" />
      {waves}
      <g fill="#f4efe4"><path d="M300 650 L300 590 L338 650 Z" /><path d="M296 650 L270 650 L280 660 L336 660 L344 650 Z" fill="#3d5560" /></g>
      <g fill="#f4efe4"><path d="M760 672 L760 626 L788 672 Z" /><path d="M756 672 L738 672 L746 680 L786 680 L792 672 Z" fill="#3d5560" /></g>
    </Svg>
  );
}

// Mid layer: barrier, trees, a lighthouse on the rocks, and the tunnel portal at x 2450.
export const S1_PORTAL = { x: 2450, y: 610, w: 2800 };
export function S1Mid() {
  const trees = [];
  const r = rng(5);
  for (let x = 60; x < 2100; x += 140 + r() * 120) {
    if (x > 1120 && x < 1420) continue;
    const s = 0.7 + r() * 0.6;
    trees.push(<g key={x} transform={`translate(${x} 712) scale(${s})`}><rect x={-5} y={-40} width={10} height={40} fill="#4b5a4f" /><path d="M0 -150 L42 -40 L-42 -40 Z" fill="#4f7c66" /><path d="M0 -190 L32 -100 L-32 -100 Z" fill="#5d8d73" /></g>);
  }
  const posts = [];
  for (let x = 0; x < 2200; x += 90) posts.push(<rect key={x} x={x} y={700} width={8} height={30} fill="#7d878c" />);
  return (
    <Svg w={2800}>
      {trees}
      {/* lighthouse on granite rocks */}
      <path d="M1130 722 C 1160 660 1220 650 1270 664 C 1320 640 1380 660 1420 722 Z" fill="#7a8689" />
      <path d="M1236 664 L1250 470 L1300 470 L1314 664 Z" fill="#f4efe4" />
      <path d="M1244 560 L1306 560 L1310 600 L1240 600 Z" fill="#d8392f" />
      <rect x="1246" y="440" width="58" height="34" fill="#2b3238" />
      <rect x="1256" y="446" width="38" height="22" fill="#ffe8a8" />
      <path d="M1240 440 L1275 412 L1310 440 Z" fill="#d8392f" />
      {/* Armco barrier */}
      <rect x="0" y="704" width="2200" height="14" fill="#c7cfd2" />
      <rect x="0" y="712" width="2200" height="4" fill="#9aa5aa" />
      {posts}
      {/* hillside with the tunnel portal */}
      <path d="M2060 735 C 2120 520 2260 400 2460 390 C 2640 384 2760 470 2800 560 L2800 735 Z" fill="#6f8f7e" />
      <path d="M2140 735 C 2190 600 2300 520 2450 512 C 2600 508 2720 600 2760 735 Z" fill="#8b8f8a" />
      <path d="M2200 735 L2200 640 A 250 250 0 0 1 2700 640 L2700 735 Z" fill="#a3a59f" />
      <path d="M2290 735 L2290 660 A 160 160 0 0 1 2610 660 L2610 735 Z" fill="#0b0e12" />
      {[0, 1, 2, 3, 4, 5, 6].map(i => { const a = Math.PI + (i / 6) * Math.PI; return <rect key={i} x={2450 + Math.cos(a) * 205 - 12} y={640 + Math.sin(a) * 205 - 10} width={24} height={20} fill="#8f918b" transform={`rotate(${(a * 180) / Math.PI + 90} ${2450 + Math.cos(a) * 205} ${640 + Math.sin(a) * 205})`} />; })}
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
      <defs><linearGradient id="s2sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d6e3e8" /><stop offset="1" stopColor="#eef2f1" /></linearGradient></defs>
      <rect width="1600" height="900" fill="url(#s2sky)" />
      <path d="M0 220 L1600 170 L1600 200 L0 250 Z" fill="#c4cfd4" />
      {Array.from({ length: 9 }, (_, i) => <rect key={i} x={60 + i * 190} y={196 - i * 6} width={10} height={80} fill="#b3bfc5" />)}
    </Svg>
  );
}

function CrewMember({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-16} y={-70} width={32} height={62} rx={12} fill={color} />
      <circle cx={0} cy={-84} r={14} fill="#f3efe6" />
      <rect x={-12} y={-90} width={24} height={9} rx={3} fill="#1f2a36" />
      <rect x={-14} y={-10} width={11} height={10} fill="#1d232a" />
      <rect x={3} y={-10} width={11} height={10} fill="#1d232a" />
    </g>
  );
}

export function S2Garages({ labels }: { labels: { team: string; role: string }[] }) {
  return (
    <Svg w={3600}>
      <rect x="0" y="260" width="3600" height="475" fill="#ece8df" />
      <rect x="0" y="260" width="3600" height="46" fill="#1f3a5f" />
      {Array.from({ length: 30 }, (_, i) => <rect key={i} x={30 + i * 120} y={276} width={60} height={14} fill="#ece8df" opacity={0.35} />)}
      {S2_BAYS.map((cx, i) => {
        const l = labels[i];
        const crewColor = ['#1f3a5f', '#2f6f73', '#7a3b2e', '#55606b'][i];
        return (
          <g key={cx}>
            <rect x={cx - 330} y={330} width={660} height={78} rx={6} fill="#fbfaf6" stroke="#1f3a5f" strokeWidth={3} />
            <text x={cx} y={366} textAnchor="middle" fontFamily="Jost, Arial, sans-serif" fontWeight={700} fontSize={30} letterSpacing={3} fill="#1f3a5f">{l?.team.toUpperCase()}</text>
            <text x={cx} y={394} textAnchor="middle" fontFamily="Jost, Arial, sans-serif" fontSize={18} letterSpacing={2} fill="#55606b">{l?.role.toUpperCase()}</text>
            <rect x={cx - 300} y={430} width={600} height={305} fill="#2a323a" />
            <rect x={cx - 300} y={430} width={600} height={22} fill="#3a444d" />
            {Array.from({ length: 6 }, (_, k) => <rect key={k} x={cx - 290 + k * 100} y={436} width={70} height={8} fill="#dfe6e8" opacity={0.6} />)}
            {/* tyre stacks */}
            {[0, 1, 2].map(k => <rect key={k} x={cx - 270} y={690 - k * 34} width={74} height={32} rx={12} fill="#15181c" stroke="#3b434b" strokeWidth={3} />)}
            {[0, 1].map(k => <rect key={k} x={cx + 200} y={690 - k * 34} width={74} height={32} rx={12} fill="#15181c" stroke="#3b434b" strokeWidth={3} />)}
            {/* tool trolley */}
            <rect x={cx + 90} y={630} width={80} height={90} rx={4} fill="#d8392f" />
            {[0, 1, 2].map(k => <rect key={k} x={cx + 96} y={640 + k * 26} width={68} height={4} fill="#a72c24" />)}
            <CrewMember x={cx - 120} y={735} color={crewColor} />
            <CrewMember x={cx - 50} y={735} color={crewColor} />
            <CrewMember x={cx + 30} y={735} color={crewColor} />
            <rect x={cx - 300} y={720} width={600} height={15} fill="#3a444d" />
            <text x={cx - 380} y={520} fontFamily="Jost, Arial, sans-serif" fontWeight={700} fontSize={22} fill="#1f3a5f" opacity={0.8} textAnchor="middle" transform={`rotate(-90 ${cx - 380} 520)`}>{`BOX 0${i + 1}`}</text>
          </g>
        );
      })}
    </Svg>
  );
}

export function PitWall() {
  const signs = [];
  for (let x = 760; x < 3400; x += 900) signs.push(<g key={x}><rect x={x} y={700} width={10} height={160} fill="#2b3238" /><rect x={x - 46} y={660} width={104} height={56} rx={8} fill="#fbfaf6" stroke="#d8392f" strokeWidth={6} /><text x={x + 5} y={699} textAnchor="middle" fontFamily="Jost, Arial, sans-serif" fontWeight={700} fontSize={28} fill="#1d232a">60</text></g>);
  return (
    <Svg w={3400}>
      {signs}
      <rect x="0" y="860" width="3400" height="40" fill="#bfc6ca" />
      <rect x="0" y="856" width="3400" height="8" fill="#d8392f" />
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
      <defs><linearGradient id="s3sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#091322" /><stop offset="0.7" stopColor="#1a2c48" /><stop offset="1" stopColor="#2a3c5a" /></linearGradient></defs>
      <rect width="1600" height="900" fill="url(#s3sky)" />
      {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={r() * 1600} cy={r() * 380} r={r() * 1.6 + 0.4} fill="#fff" opacity={0.3 + r() * 0.5} />)}
      <circle cx="320" cy="150" r="34" fill="#f3efe0" opacity="0.9" />
      <circle cx="334" cy="142" r="30" fill="#14223a" />
    </Svg>
  );
}

export function S3City() {
  const r = rng(21);
  const els = [];
  let x = 0;
  while (x < 2400) {
    const w = 60 + r() * 90, h = 160 + r() * 330;
    els.push(<rect key={'b' + x} x={x} y={720 - h} width={w} height={h} fill={r() > 0.5 ? '#14243b' : '#182b45'} />);
    for (let wy = 720 - h + 16; wy < 700; wy += 20) for (let wx = x + 8; wx < x + w - 8; wx += 13) if (r() > 0.62) els.push(<rect key={`${wx}-${wy}`} x={wx} y={wy} width={6} height={9} fill={r() > 0.85 ? '#9ad1ff' : '#f2c76b'} opacity={0.75} />);
    x += w + 4;
  }
  // observation wheel
  const cx = 1880, cy = 420, R = 200;
  const spokes = [], cabins = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    spokes.push(<line key={i} x1={cx} y1={cy} x2={cx + Math.cos(a) * R} y2={cy + Math.sin(a) * R} stroke="#3b5a85" strokeWidth={1.5} />);
    cabins.push(<circle key={i} cx={cx + Math.cos(a) * R} cy={cy + Math.sin(a) * R} r={7} fill="#f2c76b" />);
  }
  return (
    <Svg w={2400}>
      <path d={`M${cx - 120} 720 L${cx} ${cy} L${cx + 120} 720`} stroke="#2a4266" strokeWidth={10} fill="none" />
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="#3b5a85" strokeWidth={5} />
      {spokes}
      {cabins}
      {els}
    </Svg>
  );
}

export const S3_BOARDS = [500, 1250, 2000, 2750];
export function S3Boards({ groups }: { groups: { name: string; items: string[] }[] }) {
  return (
    <Svg w={3300}>
      <defs>
        <radialGradient id="flood"><stop offset="0" stopColor="#fff4cc" stopOpacity="0.8" /><stop offset="1" stopColor="#fff4cc" stopOpacity="0" /></radialGradient>
      </defs>
      {S3_BOARDS.map((cx, i) => {
        const g = groups[i];
        return (
          <g key={cx}>
            <rect x={cx - 8} y={540} width={16} height={190} fill="#0e1828" />
            <rect x={cx - 300} y={300} width={600} height={250} rx={8} fill="#0e1828" />
            <rect x={cx - 288} y={312} width={576} height={226} rx={4} fill="#f6f3ea" />
            <rect x={cx - 288} y={312} width={576} height={10} fill="#d8392f" />
            <text x={cx - 262} y={370} fontFamily="Jost, Arial, sans-serif" fontWeight={700} fontSize={30} letterSpacing={2} fill="#14223a">{g?.name.toUpperCase()}</text>
            {g?.items.slice(0, 6).map((it, k) => (
              <text key={it} x={cx - 262 + (k % 2) * 280} y={418 + Math.floor(k / 2) * 40} fontFamily="Jost, Arial, sans-serif" fontSize={24} fill="#3a4656">{'— ' + it}</text>
            ))}
            <ellipse cx={cx} cy={300} rx={340} ry={70} fill="url(#flood)" opacity={0.35} />
          </g>
        );
      })}
      {[875, 1625, 2375].map(x => (
        <g key={x}>
          <rect x={x - 6} y={180} width={12} height={550} fill="#0e1828" />
          <rect x={x - 40} y={170} width={80} height={28} fill="#1f2f48" />
          <circle cx={x} cy={184} r={120} fill="url(#flood)" />
        </g>
      ))}
    </Svg>
  );
}

/* ------------------------------------------------------------------ */
/* Scene 4 — Main straight (Projects)                                   */
/* ------------------------------------------------------------------ */
export function S4Sky() {
  return (
    <Svg>
      <defs><linearGradient id="s4sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a9d2e6" /><stop offset="1" stopColor="#eef5f3" /></linearGradient></defs>
      <rect width="1600" height="900" fill="url(#s4sky)" />
      <path d="M200 160 h320 a30 30 0 0 0 0 -28 h-48 a48 48 0 0 0 -92 -12 a36 36 0 0 0 -72 18 h-108 z" fill="#fff" opacity="0.8" />
      <path d="M1100 110 h240 a24 24 0 0 0 0 -22 h-36 a38 38 0 0 0 -74 -10 a28 28 0 0 0 -56 16 h-74 z" fill="#fff" opacity="0.7" />
    </Svg>
  );
}

export function S4Stand() {
  const crowd = ['#d8392f', '#1f3a5f', '#f4efe4', '#e8c547', '#2f6f73', '#9aa5aa'];
  const r = rng(8);
  const dots = [];
  for (let row = 0; row < 9; row++) {
    const y = 430 + row * 30, x0 = 120 - row * 10;
    for (let x = x0; x < 3080 + row * 10; x += 18) dots.push(<circle key={`${row}-${x}`} cx={x + r() * 6} cy={y + r() * 6} r={6.5} fill={crowd[Math.floor(r() * crowd.length)]} />);
  }
  return (
    <Svg w={3200}>
      <path d="M60 300 L3140 300 L3140 330 L60 330 Z" fill="#1f3a5f" />
      {Array.from({ length: 14 }, (_, i) => <rect key={i} x={100 + i * 230} y={330} width={12} height={380} fill="#8e9aa1" />)}
      <path d="M80 400 L3120 400 L3180 710 L20 710 Z" fill="#cfd6d9" />
      {dots}
      <rect x="20" y="700" width="3160" height="30" fill="#1f3a5f" />
      {Array.from({ length: 12 }, (_, i) => <text key={i} x={140 + i * 260} y={722} fontFamily="Jost, Arial, sans-serif" fontWeight={700} fontSize={18} letterSpacing={3} fill="#f4efe4">LAP 01 · SJ</text>)}
      {/* big screen */}
      <rect x="1220" y="120" width="760" height="300" rx={10} fill="#0f1720" />
      <rect x="1236" y="136" width="728" height="268" rx={6} fill="#14223a" />
      <text x="1600" y="230" textAnchor="middle" fontFamily="Jost, Arial, sans-serif" fontWeight={700} fontSize={56} letterSpacing={6} fill="#f6f3ea">PROJECT SHOWCASE</text>
      <rect x="1440" y="262" width="320" height="4" fill="#d8392f" />
      <text x="1600" y="330" textAnchor="middle" fontFamily="Jost, Arial, sans-serif" fontSize={34} letterSpacing={10} fill="#e8c547">COMING SOON</text>
      <rect x="1580" y="420" width="40" height="40" fill="#0f1720" />
    </Svg>
  );
}

/* ------------------------------------------------------------------ */
/* Scene 5 — Finish line (Contact)                                       */
/* ------------------------------------------------------------------ */
export function S5Sky() {
  return (
    <Svg>
      <defs><linearGradient id="s5sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f0c98f" /><stop offset="0.7" stopColor="#f8e7cc" /><stop offset="1" stopColor="#f6dcb8" /></linearGradient></defs>
      <rect width="1600" height="900" fill="url(#s5sky)" />
      <circle cx="380" cy="560" r="90" fill="#fff4dc" opacity="0.9" />
      <path d="M0 640 C 260 590 520 620 800 600 C 1080 580 1340 620 1600 596 L1600 735 L0 735 Z" fill="#c9a37a" opacity="0.6" />
      <path d="M0 690 C 300 660 600 690 900 672 C 1200 656 1400 680 1600 668 L1600 735 L0 735 Z" fill="#a98a6a" opacity="0.6" />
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
      <rect x="560" y="250" width="26" height="490" fill="#2b3238" />
      <rect x="1500" y="250" width="26" height="490" fill="#2b3238" />
      <rect x="540" y="220" width="1010" height="110" rx={6} fill="#1f3a5f" />
      {checker(560, 236, 140, 78, 13, 'l')}
      {checker(1390, 236, 140, 78, 13, 'r')}
      <text x="1045" y="296" textAnchor="middle" fontFamily="Jost, Arial, sans-serif" fontWeight={700} fontSize={56} letterSpacing={18} fill="#f6f3ea">FINISH</text>
      {[0, 1, 2, 3, 4].map(i => <circle key={i} cx={830 + i * 54} cy={352} r={14} fill="#2b3238" stroke="#1f3a5f" strokeWidth={4} />)}
      {/* marshal post */}
      <rect x="1220" y="560" width="160" height="175" fill="#d9d4c8" />
      <rect x="1210" y="548" width="180" height="16" fill="#1f3a5f" />
      <g transform="translate(1300 548)"><rect x={-16} y={-70} width={32} height={62} rx={12} fill="#e2652c" /><circle cx={0} cy={-84} r={14} fill="#f3efe6" /><rect x={-12} y={-90} width={24} height={9} rx={3} fill="#1f2a36" /></g>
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
  return (
    <Svg>
      {checker(S5_LINE - 30, 738, 60, 120, 15, 'fl')}
    </Svg>
  );
}
