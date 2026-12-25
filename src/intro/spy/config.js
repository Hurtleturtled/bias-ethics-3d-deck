/**
 * Central configuration for the AAA-stylized multi-level Spy vs. Spy
 * Theory-of-Mind cutaway diorama title slide.
 */
export const CONFIG = {
  courseTitle: 'Building Trust in AI: Bias, Fairness, and Ethics',
  subtitle: '', // Optional subtle line beneath the title (empty by default)
  roundDuration: 105, // Target 90–120 seconds per match
  suddenDeathSeconds: 15,
  victoryBeatSeconds: 3.8,
  tileSize: 1.0,
  upperFloorY: 2.05, // Elevation of mezzanine / balcony / loft level
  spySpeed: 2.45,
  sneakSpeed: 1.88,
  panicSpeed: 3.45,
  chickenSpeed: 2.95,
  visionRange: 8.5,
  visionHalfAngleCos: Math.cos((60 * Math.PI) / 180),
  maxSeriesPips: 5,
  exposure: 1.02,
  bloomThreshold: 0.98,
  bloomStrength: 0.18,
  bloomRadius: 0.36,
  themes: ['manor', 'conservatory', 'museum', 'observatory', 'speakeasy'],
  themeLabels: {
    manor: 'The Ambassador’s Victorian Manor',
    conservatory: 'Moonlit Botanical Conservatory',
    museum: 'Mid-Century Atomic Museum',
    observatory: 'Steampunk Clockwork Observatory',
    speakeasy: 'Noir Harbor Speakeasy & Rooftop',
  },
  trapOrder: ['marshmallow', 'jello', 'oil', 'banana', 'chicken'],
};

export const DIR4 = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function lerpAngle(a, b, t) {
  const d = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return a + d * t;
}

export function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export function easeInCubic(t) {
  return t * t * t;
}

export function tileKey(floor, gx, gz) {
  return `${floor}:${gx},${gz}`;
}

export function disposeHierarchy(obj) {
  if (!obj) return;
  const geos = new Set();
  const mats = new Set();
  const texs = new Set();
  obj.traverse((child) => {
    if (child.geometry && !child.userData?.sharedGeo) geos.add(child.geometry);
    if (child.material && !child.userData?.sharedMat) {
      const arr = Array.isArray(child.material) ? child.material : [child.material];
      for (const m of arr) {
        if (!m || m.userData?.sharedMat) continue;
        mats.add(m);
        for (const k of ['map', 'normalMap', 'roughnessMap', 'bumpMap', 'emissiveMap']) {
          if (m[k] && !m[k].userData?.sharedTex) texs.add(m[k]);
        }
      }
    }
  });
  for (const g of geos) g.dispose();
  for (const m of mats) m.dispose();
  for (const t of texs) t.dispose();
}
