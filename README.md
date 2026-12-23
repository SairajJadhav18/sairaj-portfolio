# Sairaj Jadhav — Portfolio

A recruiter-focused portfolio told as one scroll-driven lap of a race. Built with Next.js 15, React 19, Three.js (react-three-fiber) and GSAP-free vanilla animation.

## How it works
- **Starting grid** (`components/RaceStartScene.tsx`): the 3D F1 intro. Static meshes are merged (`StaticMerge.tsx`) to keep it fast, and it stops rendering once you scroll past it.
- **The lap** (`components/Journey.tsx`): the page scroll becomes one progress value from 0 to 1, smoothed a little. Every layer on the fixed stage is positioned as a pure function of that value, so the lap also plays backwards.
  - Halifax waterfront — About and Education, ending in a tunnel zoom
  - Pit lane — Experience, one garage per role
  - Night street circuit — Skills on billboards
  - Main straight — Selected projects and the "Project showcase — coming soon" screen
  - Finish line — Contact
- **Art** (`components/journey/art.tsx`, `components/journey/Car.tsx`): flat SVG layers, drawn in code. Each layer is its own composited layer, so moving it costs almost nothing.
- **Content** lives in `data/content.ts` (experience, skills, projects, education).

Header buttons jump to each chapter; **Autopilot** drives the lap for you (any scroll or key press takes back control). With *reduce motion* turned on, the page snaps between chapters and the 3D scene renders only when needed.

## Run it
```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build (type-checks too)
```

The Jost font is bundled in `app/fonts` (SIL Open Font License), so builds don't need Google Fonts.

## Changing things
- Text for each chapter: the `<article className="card">` blocks at the bottom of `Journey.tsx`.
- When each card appears: the `CARDS` table near the top of `Journey.tsx` (progress values 0–1).
- Garage signs: `garageLabels` in `Journey.tsx`.
- When the project showcase site is live, replace the GitHub button in the Projects card with its link.
