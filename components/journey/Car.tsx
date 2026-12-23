// Side-view modern open-wheel race car, facing right. Original design, no real team livery.
// viewBox 0 0 780 160 — wheels touch the ground at y = 156.
export const CAR_RATIO = 780 / 160;
export const CAR_GROUND = 156 / 160;

type Props = { night?: boolean; className?: string };

const RW = { cx: 150, r: 40 }; // rear wheel
const FW = { cx: 604, r: 38 }; // front wheel

// Static part of a wheel (tyre, compound band), drawn into the body SVG.
function Tyre({ cx, r, id }: { cx: number; r: number; id: string }) {
  const cy = 156 - r;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={`url(#tyre-${id})`} />
      <circle cx={cx} cy={cy} r={r - 1} fill="none" stroke="#000" strokeOpacity=".5" strokeWidth="2" />
      <circle cx={cx} cy={cy} r={r * 0.8} fill="none" stroke="#d8392f" strokeWidth={r * 0.05} opacity=".9" />
    </g>
  );
}

// Spinning part of a wheel, in its own small layer so rotating it never repaints the car body.
function Spinner({ cx, r, id }: { cx: number; r: number; id: string }) {
  const cy = 156 - r, size = r * 2;
  const style = { left: `${((cx - r) / 780) * 100}%`, top: `${((cy - r) / 160) * 100}%`, width: `${(size / 780) * 100}%`, height: `${(size / 160) * 100}%` };
  return (
    <div className="car-wheel" style={style}>
      <svg viewBox={`${-r} ${-r} ${size} ${size}`} aria-hidden="true">
        <defs>
          <radialGradient id={`rim-${id}-${cx}`} cx=".4" cy=".35" r=".8"><stop offset="0" stopColor="#4a535c" /><stop offset="1" stopColor="#171b20" /></radialGradient>
        </defs>
        {[0, 1, 2, 3, 4, 5].map(i => {
          const a = (i / 6) * Math.PI * 2, x = Math.cos(a) * r * 0.86, y = Math.sin(a) * r * 0.86;
          return <rect key={i} x={x - 3} y={y - 1.2} width={6} height={2.4} rx={1} fill="#e9e4d6" opacity=".55" transform={`rotate(${(a * 180) / Math.PI + 90} ${x} ${y})`} />;
        })}
        <circle r={r * 0.68} fill={`url(#rim-${id}-${cx})`} />
        {[0, 1, 2, 3, 4].map(i => {
          const a = (i / 5) * Math.PI * 2, R = r * 0.62;
          return <path key={i} d={`M 0 0 L ${Math.cos(a - 0.22) * R} ${Math.sin(a - 0.22) * R} A ${R} ${R} 0 0 1 ${Math.cos(a + 0.12) * R} ${Math.sin(a + 0.12) * R} Z`} fill="#000" opacity=".22" />;
        })}
        <circle cx={r * 0.42} r={r * 0.06} fill="#d8392f" />
        <circle r={r * 0.68} fill="none" stroke="#5b636b" strokeWidth="1.5" />
        <circle r={r * 0.15} fill="#1a1e23" stroke="#8a939b" strokeWidth="2" />
      </svg>
    </div>
  );
}

export default function Car({ night, className }: Props) {
  const id = night ? 'n' : 'd';
  const c = night
    ? { hi: '#3a5378', base: '#1c2b45', low: '#0d1626', accent: '#e2382f', accentLo: '#9e221c', white: '#d9dde2' }
    : { hi: '#3d6593', base: '#1f3a5f', low: '#10213a', accent: '#e8392f', accentLo: '#a8251d', white: '#f6f3ea' };
  return (
    <div className={`car-art ${className ?? ''}`}>
    <svg viewBox="0 0 780 160" aria-hidden="true">
      <defs>
        <linearGradient id={`body-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.hi} /><stop offset=".45" stopColor={c.base} /><stop offset="1" stopColor={c.low} />
        </linearGradient>
        <linearGradient id={`accent-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.accent} /><stop offset="1" stopColor={c.accentLo} />
        </linearGradient>
        <linearGradient id={`carbon-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2c3238" /><stop offset="1" stopColor="#0c0f12" />
        </linearGradient>
        <radialGradient id={`tyre-${id}`} cx=".5" cy=".42" r=".6">
          <stop offset=".6" stopColor="#24282d" /><stop offset="1" stopColor="#0b0d10" />
        </radialGradient>
        <radialGradient id={`shadow-${id}`} cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#000" stopOpacity={night ? 0.55 : 0.38} /><stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`gloss-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* ground shadow */}
      <ellipse cx="390" cy="155" rx="380" ry="9" fill={`url(#shadow-${id})`} />

      {/* rear wing: endplate, main plane, DRS flap, beam wing */}
      <path d="M26 26 L84 22 L92 104 L38 112 Z" fill={`url(#body-${id})`} />
      <path d="M26 26 L84 22 L86 34 L28 38 Z" fill={`url(#accent-${id})`} />
      <path d="M18 18 C 40 12 70 10 96 14 L 96 22 C 70 20 44 22 20 28 Z" fill={`url(#carbon-${id})`} />
      <path d="M22 34 C 44 30 70 30 94 32 L 94 38 C 70 37 46 38 24 41 Z" fill="#0f1317" />
      <rect x="54" y="40" width="7" height="58" fill="#0f1317" />
      <path d="M70 92 C 90 90 108 92 122 96 L 120 102 C 104 99 88 98 72 99 Z" fill="#0f1317" />

      {/* diffuser + floor */}
      <path d="M86 132 L 120 118 L 640 118 L 664 126 L 664 134 L 96 138 Z" fill={`url(#carbon-${id})`} />
      <path d="M200 136 L 600 133" stroke="#3a4046" strokeWidth="1.2" />

      {/* engine cover, roll hoop, sidepod, monocoque and nose — one sweep */}
      <path
        d="M100 112 L 112 88 C 150 82 190 74 232 66 C 262 60 292 52 318 40 L 330 26 C 338 20 352 18 362 20 L 374 24
           C 380 40 386 52 398 58 C 430 62 462 64 492 68 C 540 74 600 86 650 98 C 690 106 726 112 756 116 L 760 122
           L 664 126 L 640 118 L 120 118 Z"
        fill={`url(#body-${id})`}
      />
      {/* sidepod volume + inlet */}
      <path d="M232 86 C 300 76 400 74 486 78 C 494 86 494 100 486 110 C 400 114 300 114 236 112 Z" fill="#000" opacity=".22" />
      <path d="M470 78 C 482 80 488 86 488 96 L 488 108 L 476 110 C 478 98 476 88 470 82 Z" fill="#0a0e13" />
      {/* engine cover fin */}
      <path d="M150 82 L 300 52 L 300 58 L 156 88 Z" fill={c.white} opacity=".85" />
      {/* livery swoosh */}
      <path d="M118 106 C 230 92 360 86 470 90 C 560 94 660 104 758 118 L 758 121 C 650 110 560 102 470 99 C 360 96 230 102 116 114 Z" fill={`url(#accent-${id})`} />
      <path d="M118 112 C 230 100 360 95 470 98" stroke={c.white} strokeWidth="1.6" fill="none" opacity=".7" />
      {/* gloss highlights */}
      <path d="M500 70 C 580 80 670 98 750 114" stroke={`url(#gloss-${id})`} strokeWidth="3" fill="none" />
      <path d="M200 74 C 250 64 290 56 318 44" stroke="#fff" strokeOpacity=".25" strokeWidth="2.5" fill="none" />

      {/* airbox intake + roll hoop camera */}
      <path d="M336 26 C 340 22 350 21 358 22 L 360 34 L 338 36 Z" fill="#0a0e13" />
      <rect x="344" y="12" width="10" height="9" rx="2" fill={c.white} />

      {/* cockpit: helmet, halo, mirror */}
      <path d="M392 58 C 404 54 432 56 446 64 L 396 66 Z" fill="#0a0e13" />
      <circle cx="414" cy="48" r="16" fill={c.white} />
      <path d="M398 44 C 404 34 420 31 428 36" stroke={c.accent} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M404 45 C 412 41 425 41 431 44 L 431 52 L 405 53 Z" fill="#1c2733" />
      <path d="M401 47 C 404 42 410 39 416 38" stroke="#fff" strokeOpacity=".7" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M380 60 C 392 34 444 32 470 66" stroke="#0e1216" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M386 54 C 400 38 438 36 460 58" stroke="#fff" strokeOpacity=".22" strokeWidth="1.5" fill="none" />
      <path d="M470 66 L 476 52 L 494 50 L 494 58 L 480 60 Z" fill={`url(#carbon-${id})`} />

      {/* number + wordmark */}
      <text x="250" y="102" fontFamily="Arial, sans-serif" fontWeight="800" fontStyle="italic" fontSize="26" fill={c.white} letterSpacing="-1">18</text>
      <text x="700" y="118" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="9" fill={c.white} letterSpacing="1.5" opacity=".85" transform="rotate(8 700 118)">SJ</text>

      {/* suspension: wishbones and push rods */}
      <path d="M492 92 L 590 112 M 492 100 L 594 120 M 520 86 L 596 108" stroke="#0e1216" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M112 100 L 162 110 M 112 108 L 160 118" stroke="#0e1216" strokeWidth="3.2" strokeLinecap="round" />

      {/* front wing: three elements + endplate */}
      <path d="M640 132 C 680 126 724 126 776 130 L 776 138 L 646 140 Z" fill={`url(#accent-${id})`} />
      <path d="M660 124 C 700 118 736 118 770 122 L 770 127 C 736 124 700 124 662 128 Z" fill="#0f1317" />
      <path d="M680 117 C 712 112 740 112 764 115 L 764 119 C 740 117 712 117 682 121 Z" fill="#0f1317" />
      <path d="M752 104 L 778 106 L 778 140 L 756 140 Z" fill={`url(#body-${id})`} />

      {/* rain light */}
      <rect className="car-rainlight" x="40" y="98" width="14" height="8" rx="2" fill="#ff4a3d" opacity={night ? 1 : 0.6} />
      {night && <ellipse cx="47" cy="102" rx="22" ry="12" fill="#ff4a3d" opacity=".25" />}

      <Tyre cx={RW.cx} r={RW.r} id={id} />
      <Tyre cx={FW.cx} r={FW.r} id={id} />
    </svg>
    <Spinner cx={RW.cx} r={RW.r} id={id} />
    <Spinner cx={FW.cx} r={FW.r} id={id} />
    </div>
  );
}
