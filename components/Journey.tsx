'use client';
// A scroll-driven lap. Scroll position becomes one progress value p (0..1), smoothed,
// and every element on the fixed stage is a pure function of p — so the lap also runs backwards.
import dynamic from 'next/dynamic';
import { memo, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Github, Linkedin, Mail, Pause, Play, FileText } from 'lucide-react';
import { experience, skills, projects, education } from '@/data/content';
import Car, { CAR_RATIO, CAR_GROUND } from './journey/Car';
import { FRAME, CAR_BASE, Track, S1_PORTAL, S2_BAYS, S3_BOARDS, S5Flag, S5_LINE } from './journey/art';
import { LAYERS } from './journey/layers';

const RaceStartScene = dynamic(() => import('./RaceStartScene'), { ssr: false });

const EMAIL = 'Sairaj.Jadhav@dal.ca';
const LINKEDIN = 'https://www.linkedin.com/in/sairaj-jadhav-bb5776243/';
const GITHUB = 'https://github.com/SairajJadhav18';

// Chapter stops (progress values) used by the header, the track map and reduced-motion snapping.
const CHAPTERS = [
  { id: 'grid', label: 'Start', p: 0 },
  { id: 'about', label: 'About', p: 0.215 },
  { id: 'experience', label: 'Experience', p: 0.405 },
  { id: 'skills', label: 'Skills', p: 0.655 },
  { id: 'projects', label: 'Projects', p: 0.845 },
  { id: 'contact', label: 'Contact', p: 1 },
];
const STOPS = [0, 0.215, 0.3, 0.405, 0.46, 0.517, 0.655, 0.73, 0.845, 1];

// When each chapter card is on screen: [id, fade-in start, fade-out end]
const CARDS: [string, number, number][] = [
  ['c-hero', -1, 0.06],
  ['c-about', 0.185, 0.262],
  ['c-edu', 0.268, 0.335],
  ['c-exp0', 0.388, 0.432],
  ['c-exp1', 0.434, 0.488],
  ['c-exp2', 0.49, 0.546],
  ['c-skills0', 0.6, 0.69],
  ['c-skills1', 0.69, 0.775],
  ['c-projects', 0.8, 0.885],
  ['c-contact', 0.935, 2],
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);
const out = (t: number) => 1 - (1 - t) ** 2.4;

// Layer: an absolutely positioned slice of a scene. Most are pre-rendered images (see scripts/render-art.tsx);
// the track stays SVG because it wraps every frame. `w` is the width in frame units (1600 = one frame).
function Layer({ name, w, children, eager }: { name: string; w?: number; children?: React.ReactNode; eager?: boolean }) {
  const units = w ?? LAYERS[name] ?? FRAME.w;
  return (
    <div className="l" data-l={name} style={{ width: `${(units / FRAME.w) * 100}%` }}>
      {children ?? <img src={`/art/${name}.webp`} alt="" draggable={false} decoding="async" fetchPriority={eager ? 'high' : 'low'} />}
    </div>
  );
}
function CarSlot({ name, night }: { name: string; night?: boolean }) {
  return <div className="car" data-car={name}><Car night={night} /></div>;
}

// The 3D starting grid. It listens for 'journey:grid' so pausing it never re-renders the rest of the page.
function GridCanvas({ progress }: { progress: React.MutableRefObject<number> }) {
  const [state, setState] = useState({ mounted: false, running: true, reduced: false });
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setState({ mounted: true, running: true, reduced });
    const on = (e: Event) => setState(st => ({ ...st, running: (e as CustomEvent<boolean>).detail }));
    window.addEventListener('journey:grid', on);
    return () => window.removeEventListener('journey:grid', on);
  }, []);
  return state.mounted ? <RaceStartScene progress={progress} reduced={state.reduced} running={state.running} /> : null;
}

// All the scenery. Memoised with a stable prop: header or card state changes never rebuild these drawings.
const Stage = memo(function Stage({ progress }: { progress: React.MutableRefObject<number> }) {
  return (
    <div id="stage" aria-hidden="true">
      <section className="sc" data-sc="s0">
        <GridCanvas progress={progress} />
        <div className="grid-shade" />
      </section>

      <section className="sc" data-sc="s1">
        <Layer name="s1sky" eager />
        <Layer name="s1far" eager />
        <Layer name="s1sea" eager />
        <Layer name="s1mid" eager />
        <Layer name="s1track" w={1760}><Track id="t1" /></Layer>
        <CarSlot name="s1" />
        <Layer name="s1near" eager />
      </section>
      <div id="tunnel-black" />

      <section className="sc" data-sc="s2">
        <Layer name="s2back" />
        <Layer name="s2garages" />
        <Layer name="s2track" w={1760}><Track id="t2" asphalt={['#666e76', '#4b535b']} pit /></Layer>
        <CarSlot name="s2" />
        <Layer name="s2wall" />
      </section>

      <section className="sc" data-sc="s3">
        <Layer name="s3sky" />
        <Layer name="s3city" />
        <Layer name="s3boards" />
        <Layer name="s3track" w={1760}><Track id="t3" asphalt={['#283039', '#161b21']} kerbA="#b3342c" kerbB="#cfcbc1" edge="#d9d4c8" wet /></Layer>
        <CarSlot name="s3" night />
        <Layer name="s3near" />
      </section>
      <div id="light-trail" />

      <section className="sc" data-sc="s4">
        <Layer name="s4sky" />
        <Layer name="s4stand" />
        <Layer name="s4track" w={1760}><Track id="t4" /></Layer>
        <CarSlot name="s4" />
        <Layer name="s4near" />
      </section>

      <section className="sc" data-sc="s5">
        <Layer name="s5sky" />
        <Layer name="s5track" w={1760}><Track id="t5" /></Layer>
        <Layer name="s5line" />
        <Layer name="s5gantry" />
        <div className="flag-holder" style={{ left: `${(1318 / 1600) * 100}%`, top: `${(392 / 900) * 100}%` }}><div id="flag"><S5Flag /></div></div>
        <CarSlot name="s5" />
        <Layer name="s5near" />
      </section>
      <div id="confetti">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ background: ['#d8392f', '#1f3a5f', '#e8c547', '#f6f3ea', '#2f6f73'][i % 5] }} />)}</div>

      <div id="wipe-car"><div className="wipe-blur" /><Car /></div>
      <div id="wipe-check" />
    </div>
  );
});

export default function Journey() {
  const raceProgress = useRef(0);
  const [reduced, setReduced] = useState(false);
  const [autopilot, setAutopilot] = useState(false);
  const [chapter, setChapter] = useState('grid');
  const api = useRef<{ goTo: (p: number) => void; drive: (v: number) => void } | null>(null);

  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReduced(calm);
    const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector(s) as T;
    const $$ = (s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<HTMLElement>(s));
    const S: Record<string, HTMLElement> = Object.fromEntries($$('.sc').map(e => [e.dataset.sc!, e]));
    const L: Record<string, HTMLElement> = Object.fromEntries($$('[data-l]').map(e => [e.dataset.l!, e]));
    const C: Record<string, HTMLElement> = Object.fromEntries($$('[data-car]').map(e => [e.dataset.car!, e]));
    const cards = CARDS.map(([id, a, b]) => ({ el: document.getElementById(id)!, a, b }));
    const E = {
      wipe: $('#wipe-car'), black: $('#tunnel-black'), check: $('#wipe-check'), trail: $('#light-trail'),
      flag: $('#flag'), confetti: $$('#confetti i'), dot: $('#map-dot'), mapPath: $<SVGPathElement>('#map-path'), hud: $('#hud'),
    };
    const wheels = (k: string) => $$('.car-wheel', C[k]);
    let vw = 0, vh = 0, W = 0, H = 0, X = 0, Y = 0, U = 1, tall = false, carH = 0, carW = 0, mapLen = 0;

    function layout() {
      vw = window.innerWidth; vh = window.innerHeight; tall = vw < vh * 0.9;
      H = Math.max(vh, (vw * 9) / 16) * 1.04; W = (H * 16) / 9; U = W / FRAME.w; Y = (vh - H) / 2;
      // On phones the frame is wider than the screen: keep the action (left-centre) in view.
      X = clamp(vw / 2 - (tall ? 0.42 : 0.5) * W, vw - W, 0);
      for (const k in S) Object.assign(S[k].style, { left: X + 'px', top: Y + 'px', width: W + 'px', height: H + 'px' });
      carH = H * (tall ? 0.098 : 0.128); carW = carH * CAR_RATIO;
      for (const k in C) Object.assign(C[k].style, { width: carW + 'px', height: carH + 'px' });
      const big = Math.min(vw * 0.95, vh * 1.1 * CAR_RATIO * 0.5);
      Object.assign(E.wipe.style, { width: big + 'px', height: big / CAR_RATIO + 'px' });
      mapLen = E.mapPath.getTotalLength();
    }

    const vis = (el: HTMLElement | SVGElement, v: boolean) => { const s = v ? 'visible' : 'hidden'; const e = el as HTMLElement & { _v?: string }; if (e._v !== s) e.style.visibility = e._v = s; return v; };
    const tf = (el: HTMLElement, x: number, y: number, s = 1, r = 0) => { el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)${r ? ` rotate(${r.toFixed(2)}deg)` : ''}${s !== 1 ? ` scale(${s.toFixed(4)})` : ''}`; };
    // Place a car (in scene coordinates) with its wheels on the road.
    const car = (k: string, x: number, dist: number, bob = true) => {
      const base = (CAR_BASE / FRAME.h) * H;
      tf(C[k], x, base - carH * CAR_GROUND + (bob ? Math.sin(dist * 0.9) * carH * 0.008 : 0));
      const deg = (dist * 360) / (Math.PI * 2 * 0.24);
      for (const w of wheels(k)) w.style.transform = `rotate(${deg % 360}deg)`;
    };
    const kerb = (k: string, dist: number) => tf(L[k], -((dist * 60 * U) % (160 * U)), 0);
    const panTo = (layerUnits: number, screenX: number) => screenX - X - layerUnits * U; // translate that puts a layer point at screenX

    function render(p: number) {
      // ---------- 0. starting grid (3D) ----------
      raceProgress.current = clamp(p / 0.15);
      vis(S.s0, p < 0.172);

      // ---------- wipe: a car blurs past and reveals the waterfront ----------
      const w = seg(p, 0.125, 0.172);
      const wipeX = lerp(-parseFloat(E.wipe.style.width), vw * 1.05, w);
      if (vis(E.wipe, w > 0 && w < 1)) tf(E.wipe, wipeX, vh * 0.92 - parseFloat(E.wipe.style.height));

      // ---------- 1. Halifax waterfront: About + Education ----------
      if (vis(S.s1, p > 0.125 && p < 0.372)) {
        const edge = wipeX + parseFloat(E.wipe.style.width) * 0.5 - X;
        S.s1.style.clipPath = w < 1 ? `inset(0 ${Math.max(0, W - edge)}px 0 0)` : 'none';
        const t = seg(p, 0.14, 0.355), d = p * 260;
        tf(L.s1sky, -t * 0.01 * W, 0, 1.02);
        tf(L.s1far, -t * 380 * U, 0);
        tf(L.s1sea, -t * 60 * U, 0);
        const portalScreen = vw * (tall ? 0.6 : 0.64);
        const midEnd = panTo(S1_PORTAL.x, portalScreen);
        const midX = lerp(0, midEnd, smooth(t));
        tf(L.s1mid, midX, 0);
        kerb('s1track', d);
        tf(L.s1near, -t * (3200 - 1600) * U * 0.92, 0);
        const enter = out(seg(p, 0.15, 0.2)), cruise = seg(p, 0.2, 0.33), go = seg(p, 0.33, 0.36) ** 2;
        const cx = lerp(-carW * 1.2, vw * (tall ? 0.18 : 0.34), enter) + cruise * vw * 0.06 + go * vw * 0.6 - X;
        car('s1', cx, d);
        // zoom into the tunnel mouth
        const z = seg(p, 0.338, 0.372), s = 1 + (z ** 2.2) * 26;
        const px = midX + S1_PORTAL.x * U, py = (S1_PORTAL.y / FRAME.h) * H;
        const gx = lerp(X + px, vw / 2, smooth(z)), gy = lerp(Y + py, vh / 2, smooth(z));
        S.s1.style.transformOrigin = '0 0';
        S.s1.style.willChange = z > 0 ? 'transform' : 'auto';
        tf(S.s1, z > 0 ? gx - s * px - X : 0, z > 0 ? gy - s * py - Y : 0, s);
      }
      if (vis(E.black, p > 0.35 && p < 0.405)) E.black.style.opacity = String(seg(p, 0.352, 0.37) * (1 - seg(p, 0.395, 0.405)));

      // ---------- 2. Pit lane: Experience ----------
      if (vis(S.s2, p > 0.368 && p < 0.605)) {
        const r = smooth(seg(p, 0.368, 0.402));
        S.s2.style.opacity = r.toFixed(3);
        S.s2.style.willChange = r < 1 ? 'transform, opacity' : 'auto';
        S.s2.style.transform = r < 1 ? `scale(${(1.08 - 0.08 * r).toFixed(4)})` : 'none';
        const t = seg(p, 0.385, 0.575), d = 40 + p * 120;
        const focus = vw * (tall ? 0.5 : 0.64);
        tf(L.s2back, -t * 0.02 * W, 0, 1.02);
        // pause briefly at each garage: whole steps between bays are eased
        const b = lerp(-0.3, 3, t), bi = Math.floor(b), bf = b - bi;
        const bayAt = (i: number) => (i < 0 ? S2_BAYS[0] + (S2_BAYS[0] - S2_BAYS[1]) * -i : S2_BAYS[Math.min(3, i)]);
        const bayX = lerp(bayAt(bi), bayAt(bi + 1), smooth(bf));
        tf(L.s2garages, panTo(bayX, focus), 0);
        kerb('s2track', d);
        tf(L.s2wall, panTo(bayX * 1.1, focus) * 0.94, 0);
        const enter = out(seg(p, 0.375, 0.415)), leave = seg(p, 0.55, 0.585) ** 2;
        car('s2', lerp(-carW, vw * (tall ? 0.12 : 0.3), enter) + leave * vw * 0.9 - X, d);
      }

      // ---------- 3. Night street circuit: Skills (dusk cross-fade) ----------
      if (vis(S.s3, p > 0.55 && p < 0.81)) {
        const f = seg(p, 0.55, 0.6);
        S.s3.style.opacity = String(f);
        const t = seg(p, 0.57, 0.8), d = 120 + p * 520;
        tf(L.s3sky, 0, 0, 1.02);
        tf(L.s3city, -t * (2400 - 1600) * U * 0.9, 0);
        const focus = vw * (tall ? 0.5 : 0.66);
        tf(L.s3boards, lerp(panTo(S3_BOARDS[0], focus), panTo(S3_BOARDS[3], focus), t), 0);
        kerb('s3track', d);
        tf(L.s3near, -((t * 9000 * U) % (1300 * U)), 0);
        const cx = vw * (tall ? 0.1 : 0.24) + Math.sin(p * 60) * vw * 0.01 - X;
        car('s3', cx, d);
        if (vis(E.trail, t > 0 && t < 1)) { const base = (CAR_BASE / FRAME.h) * H + Y; Object.assign(E.trail.style, { width: Math.max(0, cx + X) + 'px', top: base - carH * 0.28 + 'px', height: carH * 0.08 + 'px' }); }
      } else vis(E.trail, false);

      // ---------- 4. Main straight: Projects ----------
      if (vis(S.s4, p > 0.77 && p < 0.92)) {
        S.s4.style.opacity = String(seg(p, 0.77, 0.81));
        const t = seg(p, 0.78, 0.9), d = 300 + p * 300;
        tf(L.s4sky, -t * 0.01 * W, 0, 1.02);
        const focus = vw * (tall ? 0.5 : 0.66);
        tf(L.s4stand, lerp(panTo(1600, focus) + 500 * U, panTo(1600, focus) - 300 * U, t), 0);
        kerb('s4track', d);
        tf(L.s4near, -t * (3200 - 1600) * U, 0);
        car('s4', lerp(-carW, vw * 1.05, seg(p, 0.79, 0.905)) - X, d);
      }

      // ---------- wipe: chequered band → 5. Finish: Contact ----------
      const q = seg(p, 0.88, 0.92), band = vw * 0.12;
      const bandX = lerp(-band, vw, q);
      if (vis(E.check, q > 0 && q < 1)) tf(E.check, bandX, 0);
      if (vis(S.s5, p > 0.88)) {
        const edge = bandX + band - X;
        S.s5.style.clipPath = q < 1 ? `inset(0 ${Math.max(0, W - edge)}px 0 0)` : 'none';
        const arrive = out(seg(p, 0.895, 0.99));
        const stopX = (S5_LINE + 240) * U;
        const cx = lerp(-carW, stopX - carW * 0.5, arrive);
        car('s5', cx, 600 + arrive * 30, arrive < 0.99);
        const wave = Math.sin(p * 420) * 10 * (1 - seg(p, 0.985, 1) * 0.6);
        tf(E.flag, 0, 0, 1, -18 + wave);
        const cf = seg(p, 0.93, 1);
        E.confetti.forEach((el, i) => {
          if (!vis(el, cf > 0)) return;
          const x0 = ((i * 97) % 100) / 100, fall = cf * (0.6 + ((i * 37) % 40) / 100);
          tf(el, x0 * vw, -40 + fall * vh * 0.9, 1, cf * 720 * (i % 2 ? 1 : -1) + i * 30);
          el.style.opacity = String(1 - seg(cf, 0.8, 1));
        });
      }

      // ---------- chapter cards ----------
      for (const { el, a, b } of cards) {
        const e = 0.016, i = a < 0 ? 1 : seg(p, a, a + e), o = seg(p, b - e, b), v = i * (1 - o);
        if (vis(el, v > 0.01)) { el.style.opacity = v.toFixed(3); el.style.transform = `translate3d(0,${((1 - smooth(i)) * 22 - smooth(o) * 22).toFixed(1)}px,0)`; }
      }

      // ---------- HUD: track map + current chapter ----------
      if (mapLen) { const pt = E.mapPath.getPointAtLength(p * mapLen); E.dot.setAttribute('cx', pt.x.toFixed(1)); E.dot.setAttribute('cy', pt.y.toFixed(1)); }
      let current = CHAPTERS[0].id;
      for (const c of CHAPTERS) if (p >= c.p - 0.04) current = c.id;
      if (E.hud.dataset.ch !== current) { E.hud.dataset.ch = current; setChapter(current); }
      const live = p < 0.152;
      if ((E.hud as HTMLElement & { _g?: boolean })._g !== live) { (E.hud as HTMLElement & { _g?: boolean })._g = live; window.dispatchEvent(new CustomEvent('journey:grid', { detail: live })); }
      document.documentElement.classList.toggle('past-start', p > 0.03);
    }

    // ---------- driving ----------
    const max = () => document.documentElement.scrollHeight - window.innerHeight;
    let cur = 0, last = -1, ride = 0, then = 0, pos = 0, raf = 0;
    const target = () => {
      const p = clamp(window.scrollY / Math.max(1, max()));
      return calm ? STOPS.reduce((a, b) => (Math.abs(b - p) < Math.abs(a - p) ? b : a)) : p;
    };
    const drive = (v: number) => { ride = v; pos = window.scrollY; setAutopilot(v !== 0); };
    function tick(now: number) {
      const raw = Math.min(250, now - then), dt = Math.min(50, raw); then = now;
      // Autopilot uses real elapsed time, so the lap takes the same time on slow and fast machines.
      if (ride) { pos = clamp(pos + (ride * raw * max()) / 1000, 0, max()); window.scrollTo(0, pos); if (pos <= 0 || pos >= max()) drive(0); }
      const t = target();
      cur = calm ? t : Math.abs(t - cur) < 1e-5 ? t : cur + (t - cur) * (1 - Math.exp(-dt / 80));
      if (cur !== last) { render(cur); last = cur; }
      raf = requestAnimationFrame(tick);
    }
    const stopRide = (e: Event) => { if (ride && !((e.target as HTMLElement)?.closest?.('button'))) drive(0); };
    for (const ev of ['wheel', 'touchstart', 'keydown']) window.addEventListener(ev, stopRide, { passive: true });
    api.current = {
      goTo: (p: number) => { drive(0); window.scrollTo({ top: p * max(), behavior: calm ? 'auto' : 'smooth' }); },
      drive: (v: number) => drive(ride ? 0 : v),
    };
    const onResize = () => { if (window.innerWidth === vw && Math.abs(window.innerHeight - vh) < 120 && tall) return; layout(); last = -1; };
    window.addEventListener('resize', onResize);
    layout();
    cur = target(); render(cur);
    document.documentElement.classList.add('journey-ready');
    // Decode every scene image up front, one at a time, so none of them stalls a frame when it first appears.
    (async () => { for (const img of $$('#stage img') as unknown as HTMLImageElement[]) { try { await img.decode(); } catch { /* not loaded yet */ } } })();
    raf = requestAnimationFrame(t => { then = t; tick(t); });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      for (const ev of ['wheel', 'touchstart', 'keydown']) window.removeEventListener(ev, stopRide);
    };
  }, []);

  const goTo = (p: number) => api.current?.goTo(p);
  // Same order as the garages: Best Buy, Neo Financial, Dalhousie.
  const exp = ['Best Buy', 'Neo Financial', 'Dalhousie'].map(k => experience.find(e => e.company.includes(k))!).filter(Boolean);

  return (
    <>
      <a className="skip" href="#copy">Skip to content</a>

      <Stage progress={raceProgress} />

      <header id="hud" data-ch="grid">
        <button type="button" className="brand" onClick={() => goTo(0)} aria-label="Back to the start">Sairaj Jadhav</button>
        <nav aria-label="Chapters">
          {CHAPTERS.slice(1).map(c => (
            <button type="button" key={c.id} className={chapter === c.id ? 'is-on' : ''} aria-current={chapter === c.id ? 'step' : undefined} onClick={() => goTo(c.p)}>{c.label}</button>
          ))}
        </nav>
        <div className="hud-actions">
          {!reduced && (
            <button type="button" className="hud-auto" aria-pressed={autopilot} onClick={() => api.current?.drive(1 / 45)}>
              {autopilot ? <Pause size={14} /> : <Play size={14} />}<span>{autopilot ? 'Pause' : 'Autopilot'}</span>
            </button>
          )}
          <a className="hud-resume" href="/resume.pdf" target="_blank" rel="noopener noreferrer">Résumé <ArrowUpRight size={14} /></a>
        </div>
      </header>

      <div id="lapmap" aria-hidden="true">
        <svg viewBox="0 0 120 80">
          <path id="map-path" d="M18 62 C 8 62 6 50 12 42 L 30 20 C 36 12 48 12 54 20 L 62 30 C 66 35 72 35 76 30 L 86 18 C 92 11 104 13 108 22 C 112 32 106 40 98 44 L 70 58 C 62 62 56 64 46 64 Z" />
          <circle id="map-dot" r="4" cx="18" cy="62" />
        </svg>
        <span>{CHAPTERS.find(c => c.id === chapter)?.label}</span>
      </div>

      <main id="copy">
        <h1 className="vh">Sairaj Jadhav — Software developer, Applied Computer Science at Dalhousie University</h1>

        <article className="card hero" id="c-hero">
          <span className="eyebrow"><i className="live" />Open to full-time roles</span>
          <h2 className="hero-name">Sairaj<br />Jadhav</h2>
          <p className="hero-role">Software developer working across data, cloud and full-stack applications. Applied Computer Science, Dalhousie University.</p>
          <div className="actions">
            <button type="button" className="btn primary" onClick={() => goTo(CHAPTERS[1].p)}>Start the lap <ArrowDown size={16} /></button>
            <a className="btn" href="/resume.pdf" target="_blank" rel="noopener noreferrer">Résumé <ArrowUpRight size={16} /></a>
            <button type="button" className="btn ghost" onClick={() => goTo(1)}>Contact</button>
          </div>
          <p className="hint">Scroll to drive · or press Autopilot</p>
        </article>

        <article className="card" id="c-about">
          <span className="eyebrow">Lap 1 · Halifax</span>
          <div className="about-head">
            <img src="/about-portrait.jpg" alt="Portrait of Sairaj Jadhav" width={72} height={72} />
            <h2>Hi, I&apos;m Sairaj.</h2>
          </div>
          <p>I build software that turns messy data and real-world problems into tools people can use. My work spans SQL databases and Python ETL, Power BI reporting, machine-learning models, and full-stack apps with React and Node.js.</p>
          <p>I care about how systems work, how to keep them secure, and how to explain technology clearly — something I practise every day helping customers in tech retail.</p>
        </article>

        <article className="card" id="c-edu">
          <span className="eyebrow">Education</span>
          <h2>{education.degree}</h2>
          <p className="meta">{education.school} · {education.location} · December 2026</p>
          <ul className="ticks">
            <li>Team projects using GitLab, GitHub and CI/CD workflows</li>
            <li>Technical lead on a team-built educational game in Unity</li>
            <li>Data, cloud and security-focused coursework and projects</li>
          </ul>
        </article>

        {exp.map((e, i) => (
          <article className="card" id={`c-exp${i}`} key={e.title}>
            <span className="eyebrow">Pit lane · Box 0{i + 1}</span>
            <h2>{e.title}</h2>
            <p className="meta">{e.company} · {e.date.toLowerCase().replace(/\s*[\u2013\u2014-]\s*/, ' – ').replace(/\b\w/g, m => m.toUpperCase())}</p>
            <p>{e.description}</p>
            <div className="tags">{e.highlights.map(h => <span key={h}>{h}</span>)}</div>
          </article>
        ))}

        {[0, 1].map(k => (
          <article className="card" id={`c-skills${k}`} key={k}>
            <span className="eyebrow">Night sector · Skills</span>
            {skills.slice(k * 2, k * 2 + 2).map(g => (
              <div className="skill-group" key={g.name}>
                <h2>{g.name}</h2>
                <div className="tags">{g.items.map(it => <span key={it}>{it}</span>)}</div>
              </div>
            ))}
          </article>
        ))}

        <article className="card" id="c-projects">
          <span className="eyebrow">Main straight · Projects</span>
          <h2>Selected work</h2>
          <ul className="proj">
            {projects.slice(0, 4).map(pr => (
              <li key={pr.title}><strong>{pr.title}</strong><span>{pr.metric} · {pr.tech.slice(0, 3).join(', ')}</span></li>
            ))}
          </ul>
          <p className="note">A full project showcase site is coming soon. Until then, the code is on GitHub.</p>
          <div className="actions">
            <a className="btn primary" href={GITHUB} target="_blank" rel="noopener noreferrer"><Github size={16} /> View GitHub</a>
          </div>
        </article>

        <article className="card contact" id="c-contact">
          <span className="eyebrow">Finish · Contact</span>
          <h2>Let&apos;s talk.</h2>
          <p>I&apos;m looking for full-time roles in software, data and cloud. If you&apos;re hiring or want to chat, I&apos;d like to hear from you.</p>
          <a className="email" href={`mailto:${EMAIL}`}><Mail size={18} /> {EMAIL}</a>
          <div className="actions">
            <a className="btn primary" href="/resume.pdf" target="_blank" rel="noopener noreferrer"><FileText size={16} /> Résumé</a>
            <a className="btn" href={LINKEDIN} target="_blank" rel="noopener noreferrer"><Linkedin size={16} /> LinkedIn</a>
            <a className="btn" href={GITHUB} target="_blank" rel="noopener noreferrer"><Github size={16} /> GitHub</a>
          </div>
          <button type="button" className="again" onClick={() => goTo(0)}>Back to the starting grid ↺</button>
          <p className="foot">© {new Date().getFullYear()} Sairaj Jadhav · Halifax, Nova Scotia</p>
        </article>
      </main>

      <div id="track" />
    </>
  );
}
