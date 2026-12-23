// Scene layers that are shipped as pre-rendered images (public/art/<name>.webp),
// with each layer's width in frame units (one frame = 1600 units). Shared by Journey and scripts/render-art.tsx.
export const LAYERS: Record<string, number> = {
  s1sky: 1600, s1far: 2000, s1sea: 1600, s1mid: 2800, s1near: 3200,
  s2back: 1600, s2garages: 3600, s2wall: 3400,
  s3sky: 1600, s3city: 2400, s3boards: 3300, s3near: 3200,
  s4sky: 1600, s4stand: 3200, s4near: 3200,
  s5sky: 1600, s5line: 1600, s5gantry: 1600, s5near: 1600,
};

export const garageLabels = [
  { team: 'Best Buy', role: 'Sales & Omni Channel' },
  { team: 'Neo Financial', role: 'Financial Sales' },
  { team: 'Dalhousie University', role: 'Junior Developer' },
  { team: 'Your team?', role: "Let's talk" },
];
