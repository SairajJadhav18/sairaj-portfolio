// Side-view open-wheel race car, facing right. Original flat "poster" design.
// viewBox 0 0 640 150 — the ground line sits at y = 148.
export const CAR_RATIO = 640 / 150;

type Props = { night?: boolean; className?: string };

function Wheel({ cx, r }: { cx: number; r: number }) {
  return (
    <g className="car-wheel" style={{ transformOrigin: `${cx}px ${148 - r}px` }}>
      <circle cx={cx} cy={148 - r} r={r} fill="#15181c" />
      <circle cx={cx} cy={148 - r} r={r * 0.86} fill="none" stroke="#2a2f35" strokeWidth={r * 0.1} />
      <circle cx={cx} cy={148 - r} r={r * 0.56} fill="#3b434b" />
      {[0, 1, 2, 3, 4].map(i => {
        const a = (i / 5) * Math.PI * 2;
        return <line key={i} x1={cx} y1={148 - r} x2={cx + Math.cos(a) * r * 0.5} y2={148 - r + Math.sin(a) * r * 0.5} stroke="#8a949c" strokeWidth={r * 0.09} strokeLinecap="round" />;
      })}
      <circle cx={cx} cy={148 - r} r={r * 0.13} fill="#d9a441" />
      {/* tyre wall marking keeps the spin readable */}
      <path d={`M ${cx - r * 0.72} ${148 - r} a ${r * 0.72} ${r * 0.72} 0 0 1 ${r * 0.5} ${-r * 0.52}`} stroke="#e8e2d0" strokeWidth={r * 0.07} fill="none" strokeLinecap="round" />
    </g>
  );
}

export default function Car({ night, className }: Props) {
  const body = night ? '#1d2b45' : '#1f3a5f';
  const accent = '#e2382f';
  return (
    <svg className={className} viewBox="0 0 640 150" aria-hidden="true">
      {/* soft ground shadow */}
      <ellipse cx="330" cy="147" rx="300" ry="7" fill="#000" opacity={night ? 0.45 : 0.22} />
      {/* floor / plank */}
      <path d="M58 128 L560 128 L600 134 L60 136 Z" fill="#14181d" />
      {/* rear wing: endplate + two elements */}
      <path d="M22 40 L70 40 L74 126 L30 126 Z" fill={body} />
      <path d="M10 34 L82 34 L82 46 L10 46 Z" fill={accent} />
      <path d="M14 52 L78 52 L78 58 L14 58 Z" fill="#0f141a" />
      <rect x="40" y="58" width="8" height="40" fill="#0f141a" />
      {/* engine cover / sidepod / nose — one sweep */}
      <path
        d="M58 122 L70 92 C 120 84 150 70 190 62 L 238 58 C 252 40 268 30 292 30 L 312 30 C 318 44 322 56 336 64
           C 380 70 420 76 470 88 C 520 98 566 108 600 118 L 604 128 L 58 128 Z"
        fill={body}
      />
      {/* sidepod inlet + undercut */}
      <path d="M296 96 C 330 88 384 90 424 100 C 410 108 380 114 300 114 Z" fill="#0f1a2a" opacity="0.85" />
      {/* livery stripe */}
      <path d="M72 100 C 160 92 250 88 340 90 C 430 94 520 106 598 122 L 600 126 C 520 112 430 102 340 100 C 250 98 160 104 70 112 Z" fill={accent} />
      <path d="M190 62 L238 58 C 244 50 250 44 258 40 L 196 56 Z" fill="#f3efe6" opacity="0.9" />
      {/* airbox */}
      <path d="M262 30 C 266 14 282 8 296 10 L 304 30 Z" fill="#0f141a" />
      {/* halo + helmet */}
      <path d="M318 46 C 336 30 372 30 392 52" stroke="#0f141a" strokeWidth="7" fill="none" strokeLinecap="round" />
      <circle cx="350" cy="56" r="14" fill="#f3efe6" />
      <path d="M338 54 L 362 52 L 362 60 L 340 62 Z" fill="#1f2a36" />
      {/* number */}
      <text x="214" y="108" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="30" fill="#f3efe6" letterSpacing="-1">18</text>
      {/* front wing */}
      <path d="M560 122 L640 124 L640 136 L556 134 Z" fill={accent} />
      <path d="M612 108 L636 108 L640 136 L616 136 Z" fill={body} />
      {/* suspension arms */}
      <path d="M470 98 L520 112 M470 108 L520 116 M150 100 L118 112 M150 110 L118 118" stroke="#0f141a" strokeWidth="3" />
      {/* rain light — visible at night */}
      <rect className="car-rainlight" x="30" y="104" width="12" height="8" rx="2" fill="#ff4a3d" opacity={night ? 1 : 0.55} />
      <Wheel cx={118} r={36} />
      <Wheel cx={520} r={32} />
    </svg>
  );
}
