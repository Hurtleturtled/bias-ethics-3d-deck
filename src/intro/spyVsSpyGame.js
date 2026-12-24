/**
 * Isometric Spy vs. Spy-inspired Autonomous Robot Diorama (Theory of Mind Title Slide)
 *
 * Cleanly structured into:
 *   1. CONFIG
 *   2. AudioSynth (procedural Web Audio cartoon SFX, muted by default)
 *   3. WorldGenerator (5 cutaway real-world themes + BFS >=2-route loop guarantee)
 *   4. RobotBuilder (Noir & Blanc pointy-faced fedora spy robots + coating meshes)
 *   5. TrapFX (Marshmallow explosion, Wobbly lime/cherry Jello, Chicken stampede)
 *   6. LOS & BeliefEngine (1st- & 2nd-order Theory of Mind epistemic state)
 *   7. SpyAI (deceptive sabotage, false-belief baiting, stale-belief blunders, panic-run)
 *   8. ThoughtBubbleOverlay (zero-text crisp projected SVG cloud bubbles & debug lines)
 *   9. GameLoop (clamped dt, scoring, auto-loop cascade transitions, disposal, hotkeys)
 */
import * as THREE from 'three';

/* ============================================================================
 * 1. CONFIG
 * ============================================================================ */
export const CONFIG = {
  courseTitle: 'Building Trust in AI: Bias, Fairness, and Ethics',
  subtitle: '', // Optional subtle line beneath the title (empty by default)
  roundSeconds: 90,
  suddenDeathSeconds: 15,
  victoryBeatSeconds: 3.5,
  tileSize: 1.0,
  spySpeed: 2.35,
  sneakSpeed: 1.78,
  panicSpeed: 3.35,
  chickenSpeed: 2.85,
  visionRange: 7.2,
  visionHalfAngleCos: Math.cos(THREE.MathUtils.degToRad(58)), // ~116 deg wedge
  maxSeriesPips: 5,
  themes: ['house', 'hedge', 'museum', 'office', 'rooftop'],
  themeLabels: {
    house: 'Cutaway House',
    hedge: 'English Hedge Maze',
    museum: 'Museum Gallery',
    office: 'Modern Research Lab',
    rooftop: 'Rooftop Courtyard',
  },
  trapTypes: ['marshmallow', 'jello', 'chicken'],
};

const DIR4 = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function keyOf(gx, gz) {
  return `${gx},${gz}`;
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function lerpAngle(a, b, t) {
  let d = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return a + d * t;
}

function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeInCubic(t) {
  return t * t * t;
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function disposeObject3D(obj) {
  if (!obj) return;
  obj.traverse((child) => {
    if (child.geometry && !child.userData.sharedGeo) {
      child.geometry.dispose();
    }
    if (child.material && !child.userData.sharedMat) {
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const m of mats) {
        if (m.map && !m.userData?.sharedTex) m.map.dispose();
        if (m.bumpMap && !m.userData?.sharedTex) m.bumpMap.dispose();
        m.dispose();
      }
    }
  });
}

/* ============================================================================
 * 2. AudioSynth (Procedural Web Audio cartoon SFX — muted by default)
 * ============================================================================ */
class AudioSynth {
  constructor() {
    this.muted = true;
    this.ctx = null;
  }

  ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(m) {
    this.muted = m;
    if (!m) this.ensureCtx();
  }

  playTone(f0, f1, dur, type = 'sine', gain = 0.09, delay = 0) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, f1), now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  pop() {
    this.playTone(210, 620, 0.11, 'triangle', 0.11);
  }

  splat() {
    this.playTone(360, 95, 0.22, 'sawtooth', 0.08);
    this.playTone(180, 75, 0.25, 'triangle', 0.1, 0.03);
  }

  boing() {
    this.playTone(150, 480, 0.14, 'sine', 0.09);
    this.playTone(480, 220, 0.14, 'sine', 0.07, 0.11);
    this.playTone(220, 390, 0.11, 'sine', 0.06, 0.23);
  }

  squawk() {
    this.playTone(620, 980, 0.07, 'square', 0.045);
    this.playTone(980, 490, 0.11, 'square', 0.04, 0.065);
    this.playTone(740, 1080, 0.06, 'square', 0.035, 0.19);
  }

  plant() {
    this.playTone(320, 420, 0.07, 'sine', 0.06);
    this.playTone(420, 560, 0.08, 'triangle', 0.06, 0.07);
  }

  pickup() {
    this.playTone(440, 660, 0.09, 'triangle', 0.08);
    this.playTone(660, 880, 0.14, 'sine', 0.09, 0.08);
  }

  fanfare() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.playTone(f, f * 1.01, 0.22, 'triangle', 0.08, i * 0.09);
    });
  }

  dispose() {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

/* ============================================================================
 * 3. WorldGenerator (5 Cutaway Real-World Themes + Hard BFS Loop Guarantee)
 * ============================================================================ */
function makeFloorTexture(theme) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  if (theme === 'house') {
    // Checkered kitchen tile + warm muted oak plank feel
    ctx.fillStyle = '#c8bfb0';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#9aa19c';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillRect(128, 128, 128, 128);
    ctx.strokeStyle = 'rgba(65,62,56,0.16)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 252, 252);
  } else if (theme === 'hedge') {
    // Muted fine gravel walkway
    ctx.fillStyle = '#b9b4a8';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 480; i++) {
      const x = (i * 73) % 256;
      const y = (i * 151) % 256;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(92,88,78,0.14)' : 'rgba(235,230,220,0.22)';
      ctx.fillRect(x, y, 4, 3);
    }
    ctx.strokeStyle = 'rgba(90,98,82,0.18)';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 250, 250);
  } else if (theme === 'museum') {
    // Pale slate & soft marble checkerboard
    ctx.fillStyle = '#d8d9d4';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#aeb5bc';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillRect(128, 128, 128, 128);
    ctx.strokeStyle = 'rgba(80,90,104,0.15)';
    ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, 253, 253);
    // faint marble veins
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, 190);
    ctx.bezierCurveTo(90, 150, 160, 220, 246, 170);
    ctx.stroke();
  } else if (theme === 'office') {
    // Cool-gray modular carpet tile
    ctx.fillStyle = '#9aa3ae';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#929ba6';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillRect(128, 128, 128, 128);
    for (let y = 0; y < 256; y += 8) {
      ctx.fillStyle = y % 16 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(30,40,56,0.05)';
      ctx.fillRect(0, y, 256, 2);
    }
    ctx.strokeStyle = 'rgba(54,64,78,0.24)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 252, 252);
  } else {
    // Rooftop patio desaturated terracotta pavers
    ctx.fillStyle = '#b48d7c';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#a88171';
    ctx.fillRect(8, 8, 116, 116);
    ctx.fillRect(132, 132, 116, 116);
    ctx.fillStyle = '#be9685';
    ctx.fillRect(132, 8, 116, 116);
    ctx.fillRect(8, 132, 116, 116);
    ctx.strokeStyle = 'rgba(72,56,48,0.24)';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 250, 250);
    ctx.beginPath();
    ctx.moveTo(128, 0); ctx.lineTo(128, 256);
    ctx.moveTo(0, 128); ctx.lineTo(256, 128);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

const THEME_PALETTES = {
  house: {
    base: 0x7b756b,
    slab: 0x57524b,
    wall: 0xcfc7b8,
    wallCap: 0x9c9284,
    floorAlt: 0xb7a086,
    accent: 0x8f9f8f,
    container: 0x8a6d56,
    containerLid: 0xa5856b,
    lowProp: 0x8c7767,
    rug: 0x966e64,
  },
  hedge: {
    base: 0x616b5e,
    slab: 0x454d43,
    wall: 0x5f7b5b,
    wallCap: 0x4c6848,
    floorAlt: 0xa8a497,
    accent: 0x8e969c,
    container: 0x8f887d,
    containerLid: 0xa69e92,
    lowProp: 0x8f999d,
    rug: 0x778973,
  },
  museum: {
    base: 0x69707a,
    slab: 0x484e57,
    wall: 0xd3d6d8,
    wallCap: 0x8b949e,
    floorAlt: 0xc1c5c9,
    accent: 0x9b5a63, // muted velvet rope
    container: 0x7a7267,
    containerLid: 0x9a9184,
    lowProp: 0xa88a68,
    rug: 0x7f8c99,
  },
  office: {
    base: 0x5d6673,
    slab: 0x404752,
    wall: 0xb9c2cc,
    wallCap: 0x7f8a98,
    floorAlt: 0x8f99a4,
    accent: 0x708b82,
    container: 0x6f7b8a,
    containerLid: 0x8894a3,
    lowProp: 0x9ca6b2,
    rug: 0x748192,
  },
  rooftop: {
    base: 0x6c615b,
    slab: 0x4a423d,
    wall: 0x9f928a,
    wallCap: 0x7d726b,
    floorAlt: 0xa98878,
    accent: 0x7a907d,
    container: 0x8c6d54,
    containerLid: 0xa6856a,
    lowProp: 0x94aab8,
    rug: 0x8d6e61,
  },
};

function makeMat(color, roughness = 0.78, metalness = 0.06, opts = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...opts });
}

class WorldGenerator {
  static generate(prevTheme = null) {
    const candidates = CONFIG.themes.filter((t) => t !== prevTheme);
    const theme = candidates[Math.floor(Math.random() * candidates.length)];
    const size = Math.random() < 0.5 ? 10 : 11;

    for (let attempt = 0; attempt < 30; attempt++) {
      const data = WorldGenerator.tryLayout(theme, size);
      if (data && WorldGenerator.verifyConnectivity(data)) {
        return WorldGenerator.buildMesh(data);
      }
    }
    // Guaranteed fallback open courtyard layout
    const fallback = WorldGenerator.fallbackLayout(theme, size);
    return WorldGenerator.buildMesh(fallback);
  }

  static emptyGrid(size) {
    // 'floor' | 'wall' | 'low' (blocks movement, allows LOS!)
    return Array.from({ length: size }, () => Array(size).fill('floor'));
  }

  static tryLayout(theme, size) {
    const grid = WorldGenerator.emptyGrid(size);
    const mid = Math.floor(size / 2);

    const spawns = [
      { gx: 1, gz: size - 2, id: 'noir' },
      { gx: size - 2, gz: 1, id: 'blanc' },
    ];
    const extraction = { gx: mid, gz: mid };

    // Soft outer cutaway back walls (top-left & top-right edges for Hitman GO cutaway look)
    // Kept as low visual borders outside the playable interior, while interior uses walls/low props.

    if (theme === 'house') {
      // Room dividers with wide doorways creating 4 quadrants + central loop
      for (let i = 1; i < size - 1; i++) {
        if (i !== 2 && i !== mid && i !== size - 3) grid[i][mid] = 'wall';
        if (i !== 2 && i !== mid && i !== size - 3) grid[mid][i] = 'wall';
      }
      grid[mid][mid] = 'floor';
      // Keep doorways open & add low sofa / dining table
      grid[2][2] = 'low';
      grid[size - 3][size - 3] = 'low';
      if (Math.random() < 0.7) grid[mid - 2][mid + 2] = 'low';
      if (Math.random() < 0.7) grid[mid + 2][mid - 2] = 'low';
    } else if (theme === 'hedge') {
      // Trimmed geometric boxwood maze with central low stone fountain
      const rings = [
        [2, 2], [3, 2], [size - 3, 2], [size - 4, 2],
        [2, size - 3], [3, size - 3], [size - 3, size - 3], [size - 4, size - 3],
        [2, mid], [size - 3, mid],
      ];
      for (const [x, z] of rings) grid[x][z] = 'wall';
      // Random hedge teeth
      if (Math.random() < 0.7) grid[mid][2] = 'wall';
      if (Math.random() < 0.7) grid[mid][size - 3] = 'wall';
      // Low benches / urn planters (sightline permeable)
      grid[mid - 1][mid - 2] = 'low';
      grid[mid + 1][mid + 2] = 'low';
      extraction.gx = mid;
      extraction.gz = mid;
      grid[mid][mid] = 'floor';
      // Low decorative fountain just offset from center pad
      grid[mid - 2][mid] = 'low';
      grid[mid + 2][mid] = 'low';
    } else if (theme === 'museum') {
      // Tall gallery partitions + velvet rope stanchions (low — see right through!)
      for (const [x, z] of [
        [2, 3], [3, 3], [size - 3, size - 4], [size - 4, size - 4],
        [size - 3, 3], [2, size - 4],
      ]) {
        grid[x][z] = 'wall';
      }
      // Velvet rope sightline-permeable barriers
      grid[mid - 1][2] = 'low';
      grid[mid][2] = 'low';
      grid[mid + 1][size - 3] = 'low';
      grid[mid][size - 3] = 'low';
      grid[mid - 2][mid] = 'low';
      grid[mid + 2][mid] = 'low';
    } else if (theme === 'office') {
      // Half-height cubicle dividers (low!) + structural core pillars (wall)
      grid[2][2] = 'wall';
      grid[size - 3][2] = 'wall';
      grid[2][size - 3] = 'wall';
      grid[size - 3][size - 3] = 'wall';
      // Cubicle low walls (spy over desks!)
      for (const [x, z] of [
        [3, mid - 1], [3, mid], [size - 4, mid], [size - 4, mid + 1],
        [mid, 2], [mid, size - 3],
      ]) {
        grid[x][z] = 'low';
      }
      if (Math.random() < 0.65) grid[mid - 2][mid + 2] = 'wall';
      if (Math.random() < 0.65) grid[mid + 2][mid - 2] = 'wall';
    } else {
      // Rooftop patio: low parapet planters, pergola columns, skylight glass block
      grid[2][2] = 'wall';
      grid[size - 3][size - 3] = 'wall';
      grid[mid - 2][mid + 1] = 'low';
      grid[mid + 2][mid - 1] = 'low';
      grid[mid][2] = 'low';
      grid[mid][size - 3] = 'low';
      grid[2][mid] = 'low';
      grid[size - 3][mid] = 'low';
      if (Math.random() < 0.7) grid[size - 3][2] = 'wall';
      if (Math.random() < 0.7) grid[2][size - 3] = 'wall';
    }

    // Clear spawns & extraction + immediate neighbors so spies never spawn boxed in
    const mustClear = [
      [spawns[0].gx, spawns[0].gz],
      [spawns[1].gx, spawns[1].gz],
      [extraction.gx, extraction.gz],
    ];
    for (const [cx, cz] of mustClear) {
      grid[cx][cz] = 'floor';
    }

    // Pick 7–8 well-spaced container tiles on walkable floor
    const candidates = [];
    for (let gx = 1; gx < size - 1; gx++) {
      for (let gz = 1; gz < size - 1; gz++) {
        if (grid[gx][gz] !== 'floor') continue;
        if (gx === extraction.gx && gz === extraction.gz) continue;
        if (spawns.some((s) => Math.hypot(s.gx - gx, s.gz - gz) < 1.5)) continue;
        if (Math.hypot(extraction.gx - gx, extraction.gz - gz) < 1.3) continue;
        candidates.push({ gx, gz });
      }
    }

    const desiredCount = 7 + (Math.random() < 0.45 ? 1 : 0);
    const containers = [];
    for (const c of shuffle(candidates)) {
      if (containers.length >= desiredCount) break;
      if (containers.some((o) => Math.abs(o.gx - c.gx) + Math.abs(o.gz - c.gz) < 2)) continue;
      // Don't block narrow doorways (need >=2 walkable orthogonal neighbors)
      let openN = 0;
      for (const [dx, dz] of DIR4) {
        const nx = c.gx + dx;
        const nz = c.gz + dz;
        if (nx >= 0 && nz >= 0 && nx < size && nz < size && grid[nx][nz] === 'floor') openN++;
      }
      if (openN < 2) continue;
      containers.push({
        id: containers.length,
        gx: c.gx,
        gz: c.gz,
        item: null, // 'key' | 'briefcase' | null
        trap: null, // { type, owner, armedAt } | null
        openAnim: 0, // spring lid pop animation
        cooldown: 0,
      });
    }

    if (containers.length < 6) return null;

    // Place Golden Key & Glowing Briefcase into two separated containers (not right next to spawns)
    const farish = shuffle(containers);
    farish[0].item = 'key';
    let bcIdx = 1;
    for (let i = 1; i < farish.length; i++) {
      if (Math.hypot(farish[i].gx - farish[0].gx, farish[i].gz - farish[0].gz) >= 3) {
        bcIdx = i;
        break;
      }
    }
    farish[bcIdx].item = 'briefcase';

    // To ensure the FIRST TRAP happens naturally within 10–18s, start Noir/Blanc near action
    // and let SpyAI rig a container early (within first 3–6 seconds!).
    return { theme, size, grid, spawns, extraction, containers };
  }

  static fallbackLayout(theme, size) {
    const grid = WorldGenerator.emptyGrid(size);
    const mid = Math.floor(size / 2);
    grid[3][3] = 'wall';
    grid[size - 4][size - 4] = 'wall';
    grid[mid - 2][mid] = 'low';
    grid[mid + 2][mid] = 'low';
    const spawns = [
      { gx: 1, gz: size - 2, id: 'noir' },
      { gx: size - 2, gz: 1, id: 'blanc' },
    ];
    const extraction = { gx: mid, gz: mid };
    const pts = [
      [1, 2], [size - 2, size - 3], [mid, 1], [mid, size - 2],
      [2, mid + 2], [size - 3, mid - 2], [3, size - 3],
    ];
    const containers = pts.map(([gx, gz], id) => ({
      id, gx, gz,
      item: id === 2 ? 'key' : id === 3 ? 'briefcase' : null,
      trap: null, openAnim: 0, cooldown: 0,
    }));
    return { theme, size, grid, spawns, extraction, containers };
  }

  static bfsReachable(grid, size, start, blockedSet = null) {
    const q = [start];
    const seen = new Set([keyOf(start.gx, start.gz)]);
    while (q.length) {
      const cur = q.shift();
      for (const [dx, dz] of DIR4) {
        const nx = cur.gx + dx;
        const nz = cur.gz + dz;
        if (nx < 0 || nz < 0 || nx >= size || nz >= size) continue;
        if (grid[nx][nz] !== 'floor') continue;
        const k = keyOf(nx, nz);
        if (seen.has(k) || (blockedSet && blockedSet.has(k))) continue;
        seen.add(k);
        q.push({ gx: nx, gz: nz });
      }
    }
    return seen;
  }

  static shortestPath(grid, size, start, goal, avoidSet = null) {
    const sk = keyOf(start.gx, start.gz);
    const gk = keyOf(goal.gx, goal.gz);
    if (sk === gk) return [start];
    const q = [start];
    const prev = new Map([[sk, null]]);
    while (q.length) {
      const cur = q.shift();
      for (const [dx, dz] of DIR4) {
        const nx = cur.gx + dx;
        const nz = cur.gz + dz;
        if (nx < 0 || nz < 0 || nx >= size || nz >= size) continue;
        if (grid[nx][nz] !== 'floor') continue;
        const k = keyOf(nx, nz);
        if (prev.has(k)) continue;
        if (avoidSet && k !== gk && k !== sk && avoidSet.has(k)) continue;
        prev.set(k, cur);
        if (k === gk) {
          const path = [];
          let p = { gx: nx, gz: nz };
          while (p) {
            path.push(p);
            p = prev.get(keyOf(p.gx, p.gz));
          }
          return path.reverse();
        }
        q.push({ gx: nx, gz: nz });
      }
    }
    return null;
  }

  static verifyConnectivity(data) {
    const { grid, size, spawns, extraction, containers } = data;
    const targets = [...spawns, extraction, ...containers];
    const reach = WorldGenerator.bfsReachable(grid, size, spawns[0]);
    for (const t of targets) {
      if (!reach.has(keyOf(t.gx, t.gz))) return false;
    }

    // Verify >=2 alternative routes between spawn[0] -> extraction and spawn[1] -> extraction
    for (const sp of spawns) {
      const p1 = WorldGenerator.shortestPath(grid, size, sp, extraction);
      if (!p1 || p1.length < 3) return false;
      const midTile = p1[Math.floor(p1.length / 2)];
      const blocked = new Set([keyOf(midTile.gx, midTile.gz)]);
      const p2 = WorldGenerator.shortestPath(grid, size, sp, extraction, blocked);
      if (!p2) return false; // Single-corridor deadlock!
    }
    return true;
  }

  static gridToWorld(size, gx, gz) {
    const half = (size - 1) * 0.5;
    return { x: (gx - half) * CONFIG.tileSize, z: (gz - half) * CONFIG.tileSize };
  }

  static worldToGrid(size, x, z) {
    const half = (size - 1) * 0.5;
    return {
      gx: clamp(Math.round(x / CONFIG.tileSize + half), 0, size - 1),
      gz: clamp(Math.round(z / CONFIG.tileSize + half), 0, size - 1),
    };
  }

  static buildMesh(data) {
    const { theme, size, grid, extraction, containers } = data;
    const pal = THEME_PALETTES[theme];
    const root = new THREE.Group();
    const floorTex = makeFloorTexture(theme);
    floorTex.repeat.set(size * 0.5, size * 0.5);

    const boardSpan = size * CONFIG.tileSize + 0.44;
    // Cutaway architectural floating slab base
    const slabGeo = new THREE.BoxGeometry(boardSpan, 0.52, boardSpan);
    const slabMat = makeMat(pal.slab, 0.9, 0.05);
    const slab = new THREE.Mesh(slabGeo, slabMat);
    slab.position.y = -0.28;
    slab.receiveShadow = true;
    slab.castShadow = true;
    root.add(slab);

    // Subtle rim bevel strip
    const trimGeo = new THREE.BoxGeometry(boardSpan + 0.12, 0.08, boardSpan + 0.12);
    const trimMat = makeMat(pal.base, 0.85, 0.08);
    const trim = new THREE.Mesh(trimGeo, trimMat);
    trim.position.y = -0.05;
    trim.receiveShadow = true;
    root.add(trim);

    // Playable floor surface
    const floorGeo = new THREE.BoxGeometry(size * CONFIG.tileSize, 0.06, size * CONFIG.tileSize);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: theme === 'museum' ? 0.52 : 0.86,
      metalness: theme === 'museum' ? 0.12 : 0.04,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.y = -0.01;
    floor.receiveShadow = true;
    root.add(floor);

    // Theme-specific subtle area rug / courtyard inset
    if (theme === 'house' || theme === 'office') {
      const rug = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.015, 2.4),
        makeMat(pal.rug, 0.95, 0.02)
      );
      rug.position.set(0, 0.025, 0);
      rug.receiveShadow = true;
      root.add(rug);
    }

    // Cutaway low architectural back-walls along -X and -Z (clean Hitman GO miniature frame)
    const backWallH = 0.88;
    const bwMat = makeMat(pal.wall, 0.84, 0.04);
    const bwCapMat = makeMat(pal.wallCap, 0.78, 0.06);
    const bwX = new THREE.Mesh(new THREE.BoxGeometry(size + 0.22, backWallH, 0.18), bwMat);
    bwX.position.set(0, backWallH * 0.5, -size * 0.5 - 0.09);
    bwX.castShadow = true;
    bwX.receiveShadow = true;
    root.add(bwX);
    const bwXCap = new THREE.Mesh(new THREE.BoxGeometry(size + 0.24, 0.07, 0.22), bwCapMat);
    bwXCap.position.set(0, backWallH + 0.03, -size * 0.5 - 0.09);
    root.add(bwXCap);

    const bwZ = new THREE.Mesh(new THREE.BoxGeometry(0.18, backWallH, size + 0.22), bwMat);
    bwZ.position.set(-size * 0.5 - 0.09, backWallH * 0.5, 0);
    bwZ.castShadow = true;
    bwZ.receiveShadow = true;
    root.add(bwZ);
    const bwZCap = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.07, size + 0.24), bwCapMat);
    bwZCap.position.set(-size * 0.5 - 0.09, backWallH + 0.03, 0);
    root.add(bwZCap);

    // Subtle rooftop pergola posts for visual charm without blocking sightlines
    if (theme === 'rooftop') {
      const postMat = makeMat(0x7c604a, 0.84, 0.04);
      const corners = [
        [-size * 0.5 + 0.12, -size * 0.5 + 0.12],
        [size * 0.5 - 0.12, -size * 0.5 + 0.12],
        [-size * 0.5 + 0.12, size * 0.5 - 0.12],
      ];
      for (const [px, pz] of corners) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.55, 0.16), postMat);
        post.position.set(px, 0.77, pz);
        post.castShadow = true;
        root.add(post);
      }
    }

    // Build interior walls & low sightline-permeable furniture
    const wallMat = makeMat(pal.wall, theme === 'hedge' ? 0.92 : 0.78, 0.04);
    const capMat = makeMat(pal.wallCap, 0.8, 0.05);
    const lowMat = makeMat(pal.lowProp, theme === 'museum' ? 0.45 : 0.72, 0.12);
    const accentMat = makeMat(pal.accent, 0.65, 0.14);

    for (let gx = 0; gx < size; gx++) {
      for (let gz = 0; gz < size; gz++) {
        const cell = grid[gx][gz];
        if (cell === 'floor') continue;
        const pos = WorldGenerator.gridToWorld(size, gx, gz);

        if (cell === 'wall') {
          if (theme === 'hedge') {
            const g = new THREE.Group();
            const hedge = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.92, 0.92), wallMat);
            hedge.position.y = 0.46;
            hedge.castShadow = true;
            hedge.receiveShadow = true;
            g.add(hedge);
            const top = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.18, 0.84), capMat);
            top.position.y = 0.96;
            top.castShadow = true;
            g.add(top);
            // Tiny muted boxwood leaf tufts
            const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.17, 7, 6), capMat);
            tuft.position.set(0.22, 1.0, -0.18);
            g.add(tuft);
            g.position.set(pos.x, 0, pos.z);
            root.add(g);
          } else {
            const h = theme === 'rooftop' ? 0.96 : 1.06;
            const w = new THREE.Mesh(new THREE.BoxGeometry(0.92, h, 0.92), wallMat);
            w.position.set(pos.x, h * 0.5, pos.z);
            w.castShadow = true;
            w.receiveShadow = true;
            root.add(w);
            const c = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.95), capMat);
            c.position.set(pos.x, h + 0.025, pos.z);
            c.receiveShadow = true;
            root.add(c);
          }
        } else if (cell === 'low') {
          const prop = WorldGenerator.buildLowProp(theme, lowMat, accentMat, capMat);
          prop.position.set(pos.x, 0, pos.z);
          root.add(prop);
        }
      }
    }

    // Extraction Pad (clean glowing concentric portal ring on floor)
    const extPos = WorldGenerator.gridToWorld(size, extraction.gx, extraction.gz);
    const extGroup = new THREE.Group();
    const extBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.48, 0.05, 24),
      makeMat(0x283244, 0.45, 0.45)
    );
    extBase.position.y = 0.03;
    extBase.receiveShadow = true;
    extGroup.add(extBase);
    const extRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.35, 0.038, 10, 28),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.95,
        roughness: 0.2,
      })
    );
    extRing.rotation.x = Math.PI / 2;
    extRing.position.y = 0.075;
    extGroup.add(extRing);
    const extCore = new THREE.Mesh(
      new THREE.CircleGeometry(0.24, 24),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.34 })
    );
    extCore.rotation.x = -Math.PI / 2;
    extCore.position.y = 0.062;
    extGroup.add(extCore);
    extGroup.position.set(extPos.x, 0, extPos.z);
    root.add(extGroup);

    // Interactive containers with hinged lids & audience ground-truth mini icons
    const containerMeshes = [];
    for (const c of containers) {
      const pos = WorldGenerator.gridToWorld(size, c.gx, c.gz);
      const cg = new THREE.Group();

      const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.58, 0.46, 0.52),
        makeMat(pal.container, 0.68, theme === 'office' ? 0.35 : 0.08)
      );
      body.position.y = 0.23;
      body.castShadow = true;
      body.receiveShadow = true;
      cg.add(body);

      // Trim band so containers pop softly against muted floor
      const band = new THREE.Mesh(
        new THREE.BoxGeometry(0.60, 0.06, 0.54),
        makeMat(theme === 'office' ? 0x526071 : 0xd5c7b2, 0.52, 0.32)
      );
      band.position.y = 0.32;
      cg.add(band);

      // Hinged lid pivot at rear edge
      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, 0.46, -0.26);
      const lid = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.11, 0.56),
        makeMat(pal.containerLid, 0.58, 0.12)
      );
      lid.position.set(0, 0.055, 0.26);
      lid.castShadow = true;
      lidPivot.add(lid);

      // Tiny handle knob
      const knob = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.05, 0.06),
        makeMat(0xd6c7a1, 0.35, 0.65)
      );
      knob.position.set(0, 0.12, 0.36);
      lidPivot.add(knob);
      cg.add(lidPivot);

      // Subtle audience-only ground-truth hovering icon slots (Key / Briefcase / Armed Trap)
      const truthGroup = new THREE.Group();
      truthGroup.position.y = 0.80;
      const keyMesh = WorldGenerator.buildMiniKey();
      keyMesh.visible = false;
      truthGroup.add(keyMesh);

      const caseMesh = WorldGenerator.buildMiniBriefcase();
      caseMesh.visible = false;
      truthGroup.add(caseMesh);

      const trapMesh = WorldGenerator.buildMiniTrapMarker();
      trapMesh.visible = false;
      truthGroup.add(trapMesh);

      cg.add(truthGroup);
      cg.position.set(pos.x, 0, pos.z);
      root.add(cg);

      c.group = cg;
      c.lidPivot = lidPivot;
      c.keyMesh = keyMesh;
      c.caseMesh = caseMesh;
      c.trapMesh = trapMesh;
      c.wx = pos.x;
      c.wz = pos.z;
      containerMeshes.push(cg);
    }

    return {
      ...data,
      root,
      extRing,
      extCore,
      extWorld: extPos,
      containerMeshes,
    };
  }

  static buildLowProp(theme, lowMat, accentMat, capMat) {
    const g = new THREE.Group();
    if (theme === 'museum') {
      // Velvet rope stanchions — visually awesome & clearly permeable to sightlines!
      const postMat = makeMat(0xc4a468, 0.32, 0.72);
      for (const sx of [-0.36, 0.36]) {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.04, 12), postMat);
        base.position.set(sx, 0.02, 0);
        g.add(base);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.56, 10), postMat);
        pole.position.set(sx, 0.30, 0);
        pole.castShadow = true;
        g.add(pole);
      }
      const ropeCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-0.36, 0.52, 0),
        new THREE.Vector3(0, 0.36, 0),
        new THREE.Vector3(0.36, 0.52, 0)
      );
      const rope = new THREE.Mesh(new THREE.TubeGeometry(ropeCurve, 12, 0.026, 8, false), accentMat);
      rope.castShadow = true;
      g.add(rope);
    } else if (theme === 'hedge') {
      // Low stone fountain / planter bench
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.32, 16), lowMat);
      rim.position.y = 0.16;
      rim.castShadow = true;
      rim.receiveShadow = true;
      g.add(rim);
      const water = new THREE.Mesh(
        new THREE.CylinderGeometry(0.33, 0.33, 0.05, 16),
        makeMat(0x7ca7b5, 0.18, 0.25)
      );
      water.position.y = 0.31;
      g.add(water);
      const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.26, 10), capMat);
      spout.position.y = 0.42;
      g.add(spout);
    } else if (theme === 'office') {
      // Half-height cubicle divider + desk
      const desk = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.38, 0.62), lowMat);
      desk.position.y = 0.19;
      desk.castShadow = true;
      desk.receiveShadow = true;
      g.add(desk);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.22, 0.08), accentMat);
      panel.position.set(0, 0.49, 0);
      panel.castShadow = true;
      g.add(panel);
    } else if (theme === 'rooftop') {
      // Skylight glass block / low cafe table
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.24, 0.86), capMat);
      frame.position.y = 0.12;
      frame.castShadow = true;
      frame.receiveShadow = true;
      g.add(frame);
      const glass = new THREE.Mesh(
        new THREE.BoxGeometry(0.70, 0.12, 0.70),
        makeMat(0x9bc4d8, 0.15, 0.35, { transparent: true, opacity: 0.66 })
      );
      glass.position.y = 0.26;
      g.add(glass);
    } else {
      // House low sofa / coffee table
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.26, 0.54), lowMat);
      base.position.y = 0.13;
      base.castShadow = true;
      base.receiveShadow = true;
      g.add(base);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.22, 0.16), accentMat);
      back.position.set(0, 0.34, -0.18);
      back.castShadow = true;
      g.add(back);
    }
    return g;
  }

  static buildMiniKey() {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xca8a04,
      emissiveIntensity: 0.85,
      roughness: 0.22,
      metalness: 0.75,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.032, 8, 16), mat);
    ring.position.set(-0.08, 0.04, 0);
    g.add(ring);
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.042, 0.042), mat);
    shaft.position.set(0.08, 0.04, 0);
    g.add(shaft);
    const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, 0.042), mat);
    tooth1.position.set(0.14, -0.02, 0);
    g.add(tooth1);
    const tooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 0.042), mat);
    tooth2.position.set(0.20, -0.01, 0);
    g.add(tooth2);
    return g;
  }

  static buildMiniBriefcase() {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 0.65,
      roughness: 0.28,
      metalness: 0.35,
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.12), mat);
    g.add(body);
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.06, 0.018, 6, 12, Math.PI),
      makeMat(0xfef08a, 0.3, 0.7)
    );
    handle.position.y = 0.11;
    g.add(handle);
    const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.045, 0.14), makeMat(0xfde047, 0.25, 0.8));
    clasp.position.y = 0.02;
    g.add(clasp);
    return g;
  }

  static buildMiniTrapMarker() {
    // Crisp small crimson armed-spring diamond marker (audience ground truth!)
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xe11d48,
      emissiveIntensity: 0.75,
      roughness: 0.3,
    });
    const oct = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mat);
    g.add(oct);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.15, 0.018, 6, 14),
      new THREE.MeshBasicMaterial({ color: 0xfda4af, transparent: true, opacity: 0.75 })
    );
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
    return g;
  }
}

/* ============================================================================
 * 4. RobotBuilder (Pointy-Faced Fedora Spy Robots + Expressive Eyes + Goo)
 * ============================================================================ */
function buildSpyRobot(id) {
  const isNoir = id === 'noir';
  const mainColor = isNoir ? 0x222733 : 0xf0ede6;
  const trimColor = isNoir ? 0xf1f5f9 : 0x2a2f3a;
  const glowColor = isNoir ? 0x38bdf8 : 0xfb923c;
  const glowHex = isNoir ? 0x0ea5e9 : 0xf97316;

  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const mainMat = makeMat(mainColor, 0.56, 0.14);
  const trimMat = makeMat(trimColor, 0.48, 0.18);
  const jointMat = makeMat(isNoir ? 0x333b4d : 0xd5d0c6, 0.45, 0.42);
  const eyeGlowMat = new THREE.MeshBasicMaterial({ color: glowColor });
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const lidMat = makeMat(mainColor, 0.55, 0.1);

  // Floor identity halo ring
  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(0.28, 0.36, 28),
    new THREE.MeshBasicMaterial({ color: glowColor, transparent: true, opacity: 0.65, side: THREE.DoubleSide })
  );
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.y = 0.028;
  root.add(floorRing);

  // Stubby fast-pattering legs
  const legL = new THREE.Group();
  const legR = new THREE.Group();
  legL.position.set(-0.10, 0.22, 0);
  legR.position.set(0.10, 0.22, 0);
  const makeLeg = () => {
    const lg = new THREE.Group();
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.17, 10), jointMat);
    shin.position.y = -0.09;
    shin.castShadow = true;
    lg.add(shin);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.17), trimMat);
    shoe.position.set(0, -0.18, 0.04);
    shoe.castShadow = true;
    lg.add(shoe);
    return lg;
  };
  legL.add(makeLeg());
  legR.add(makeLeg());
  bodyPivot.add(legL, legR);

  // Sleek tapered trench-coat torso shell
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.27, 0.50, 14), mainMat);
  torso.position.y = 0.45;
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyPivot.add(torso);

  // Crisp belt & coat trim band
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.225, 0.06, 14), trimMat);
  belt.position.y = 0.40;
  bodyPivot.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.075, 0.06), makeMat(glowColor, 0.25, 0.7, { emissive: glowHex, emissiveIntensity: 0.55 }));
  buckle.position.set(0, 0.40, 0.215);
  bodyPivot.add(buckle);

  // High popped spy collar
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.155, 0.11, 12), trimMat);
  collar.position.y = 0.72;
  bodyPivot.add(collar);

  // Articulated segmented arms with rounded clamp hands
  const makeArm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.22, 0.64, 0.02);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.04, 0.20, 8), mainMat);
    upper.position.y = -0.09;
    upper.castShadow = true;
    pivot.add(upper);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.048, 0.045, 8), trimMat);
    cuff.position.y = -0.19;
    pivot.add(cuff);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), jointMat);
    hand.position.y = -0.25;
    pivot.add(hand);
    return pivot;
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);
  bodyPivot.add(armL, armR);

  // Carried mini briefcase/key slots on right hand
  const carriedBriefcase = WorldGenerator.buildMiniBriefcase();
  carriedBriefcase.scale.setScalar(0.85);
  carriedBriefcase.position.set(0.02, -0.34, 0.06);
  carriedBriefcase.visible = false;
  armR.add(carriedBriefcase);

  const carriedKey = WorldGenerator.buildMiniKey();
  carriedKey.scale.setScalar(0.9);
  carriedKey.position.set(-0.02, -0.31, 0.08);
  carriedKey.rotation.z = 0.6;
  carriedKey.visible = false;
  armL.add(carriedKey);

  // Head pivot (turns left/right when peeking or confused!)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.80, 0);
  bodyPivot.add(headPivot);

  // Rounded cranium
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.185, 16, 12), mainMat);
  head.scale.set(0.94, 0.88, 1.05);
  head.castShadow = true;
  headPivot.add(head);

  // Iconic sharp conical pointy-faced Spy vs. Spy beak/snout!
  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.125, 0.48, 14), mainMat);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, -0.02, 0.30);
  snout.castShadow = true;
  headPivot.add(snout);

  // Wide-brimmed domed spy fedora helmet
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.33, 0.038, 22), mainMat);
  brim.position.set(0, 0.135, 0.02);
  brim.rotation.x = 0.08;
  brim.castShadow = true;
  headPivot.add(brim);

  const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.172, 0.048, 18), trimMat);
  hatBand.position.set(0, 0.175, -0.01);
  hatBand.rotation.x = 0.08;
  headPivot.add(hatBand);

  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.168, 0.155, 18), mainMat);
  crown.position.set(0, 0.255, -0.02);
  crown.rotation.x = 0.08;
  crown.castShadow = true;
  headPivot.add(crown);

  // Oversized, high-contrast expressive cartoon eyes on the front-sides of the snout base!
  const makeEye = (side) => {
    const eg = new THREE.Group();
    eg.position.set(side * 0.115, 0.04, 0.145);
    eg.rotation.y = side * 0.38;

    const normalGlow = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), eyeGlowMat);
    normalGlow.scale.set(0.95, 1.05, 0.5);
    eg.add(normalGlow);

    // Huge white saucer eye for panic / marshmallow / jello cutout!
    const saucer = new THREE.Mesh(new THREE.SphereGeometry(0.086, 12, 10), eyeWhiteMat);
    saucer.scale.set(1.02, 1.12, 0.45);
    saucer.visible = false;
    eg.add(saucer);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), pupilMat);
    pupil.position.set(0, 0, 0.036);
    pupil.visible = false;
    eg.add(pupil);

    // Smug happy crescent eye (curved torus arc)
    const smug = new THREE.Mesh(
      new THREE.TorusGeometry(0.052, 0.016, 8, 14, Math.PI),
      eyeGlowMat
    );
    smug.position.set(0, -0.01, 0.02);
    smug.visible = false;
    eg.add(smug);

    // Angled brow / blink eyelid
    const browLid = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.085, 0.06), lidMat);
    browLid.position.set(0, 0.07, 0.024);
    browLid.visible = false;
    eg.add(browLid);

    return { eg, normalGlow, saucer, pupil, smug, browLid };
  };
  const eyeL = makeEye(-1);
  const eyeR = makeEye(1);
  headPivot.add(eyeL.eg, eyeR.eg);

  // ── Marshmallow Coating Cluster (with clear cutout window around wide eyes!) ──
  const marshGroup = new THREE.Group();
  marshGroup.visible = false;
  const marshMat = makeMat(0xfdfbf7, 0.42, 0.02, { emissive: 0x3b352f, emissiveIntensity: 0.12 });
  const marshBlobs = [
    [0, 0.50, -0.06, 0.30, 1.0, 1.05, 0.95],
    [-0.22, 0.62, 0.02, 0.18, 1.0, 1.0, 1.0],
    [0.22, 0.60, 0.04, 0.19, 1.0, 1.0, 1.0],
    [0, 0.34, 0.14, 0.22, 1.15, 0.8, 0.9],
    [0, 1.05, -0.04, 0.22, 1.25, 0.85, 1.1], // fluffy cap on hat
    [-0.20, 0.96, -0.02, 0.15, 1.0, 0.9, 1.0],
    [0.20, 0.96, -0.03, 0.15, 1.0, 0.9, 1.0],
    [0, 0.77, 0.34, 0.12, 1.1, 0.85, 1.4], // glob covering pointy snout tip
    [-0.14, 0.74, -0.14, 0.16, 1.0, 1.0, 1.0],
    [0.14, 0.74, -0.14, 0.16, 1.0, 1.0, 1.0],
  ];
  for (const [x, y, z, r, sx, sy, sz] of marshBlobs) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), marshMat);
    b.position.set(x, y, z);
    b.scale.set(sx, sy, sz);
    b.castShadow = true;
    marshGroup.add(b);
  }
  bodyPivot.add(marshGroup);

  // ── Wobbly Translucent Gelatin Dome Shell (open cutout right over the eyes!) ──
  const jelloGroup = new THREE.Group();
  jelloGroup.visible = false;
  const jelloMat = new THREE.MeshPhysicalMaterial({
    color: 0x84cc16,
    emissive: 0x4d7c0f,
    emissiveIntensity: 0.22,
    roughness: 0.12,
    metalness: 0.02,
    transmission: 0.32,
    transparent: true,
    opacity: 0.78,
  });
  const jelloDome = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.98, 18), jelloMat);
  jelloDome.position.set(0, 0.52, -0.02);
  jelloGroup.add(jelloDome);
  const jelloTop = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), jelloMat);
  jelloTop.position.set(0, 0.96, -0.02);
  jelloGroup.add(jelloTop);
  // Subtle rounded cutout bezel around front eye window so eyes pop hilariously
  const jelloSnout = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), jelloMat);
  jelloSnout.position.set(0, 0.76, 0.35);
  jelloSnout.scale.set(1.0, 0.85, 1.3);
  jelloGroup.add(jelloSnout);
  bodyPivot.add(jelloGroup);

  // Vision wedge projection (subtle translucent floor cone, toggled with V)
  const coneGeo = new THREE.CircleGeometry(CONFIG.visionRange, 22, -THREE.MathUtils.degToRad(58), THREE.MathUtils.degToRad(116));
  const coneMat = new THREE.MeshBasicMaterial({
    color: glowColor,
    transparent: true,
    opacity: 0.11,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const visionCone = new THREE.Mesh(coneGeo, coneMat);
  visionCone.rotation.x = -Math.PI / 2;
  visionCone.rotation.z = -Math.PI / 2; // align +Z forward along the pointy snout
  visionCone.position.y = 0.036;
  visionCone.visible = false;
  root.add(visionCone);

  function setExpression(expr, blinkAmt = 0, dartX = 0) {
    const eyes = [
      { ...eyeL, side: -1 },
      { ...eyeR, side: 1 },
    ];
    for (const e of eyes) {
      e.normalGlow.visible = expr === 'normal' || expr === 'sneaky';
      e.saucer.visible = expr === 'wide';
      e.pupil.visible = expr === 'wide';
      e.smug.visible = expr === 'smug';

      if (expr === 'wide') {
        e.pupil.position.x = dartX * 0.032;
        e.browLid.visible = blinkAmt > 0.05;
        e.browLid.rotation.z = 0;
        e.browLid.position.y = 0.095 - blinkAmt * 0.095;
        e.browLid.scale.y = 0.4 + blinkAmt * 1.4;
      } else if (expr === 'sneaky') {
        e.browLid.visible = true;
        e.browLid.rotation.z = e.side * -0.34; // playful angled inward brow
        e.browLid.position.y = 0.052;
        e.browLid.scale.y = 0.72;
      } else if (expr === 'normal') {
        e.browLid.visible = blinkAmt > 0.1;
        e.browLid.rotation.z = 0;
        e.browLid.position.y = 0.085 - blinkAmt * 0.085;
        e.browLid.scale.y = 0.4 + blinkAmt * 1.2;
      } else {
        e.browLid.visible = false;
      }
    }
  }

  setExpression('normal');

  return {
    id,
    root,
    bodyPivot,
    headPivot,
    armL,
    armR,
    legL,
    legR,
    floorRing,
    carriedBriefcase,
    carriedKey,
    marshGroup,
    jelloGroup,
    jelloMat,
    visionCone,
    setExpression,
  };
}

/* ============================================================================
 * 5. TrapFX (Marshmallow, Wobbly Jello, Chicken Stampede, Sweat, Feathers)
 * ============================================================================ */
function buildCartoonChicken() {
  const g = new THREE.Group();
  const bodyMat = makeMat(0xf8f6f0, 0.72, 0.02);
  const redMat = makeMat(0xef4444, 0.52, 0.04);
  const orangeMat = makeMat(0xf97316, 0.48, 0.05);
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x111827 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), bodyMat);
  body.scale.set(0.95, 1.0, 1.18);
  body.position.y = 0.22;
  body.castShadow = true;
  g.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), bodyMat);
  head.position.set(0, 0.36, 0.12);
  g.add(head);

  // Red comb & wattle
  const comb = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.10, 0.13), redMat);
  comb.position.set(0, 0.48, 0.12);
  g.add(comb);
  const wattle = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), redMat);
  wattle.position.set(0, 0.31, 0.22);
  g.add(wattle);

  // Orange beak
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.10, 8), orangeMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.35, 0.25);
  g.add(beak);

  // Googly eyes
  for (const sx of [-1, 1]) {
    const ew = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), whiteMat);
    ew.position.set(sx * 0.068, 0.39, 0.19);
    g.add(ew);
    const ep = new THREE.Mesh(new THREE.SphereGeometry(0.017, 6, 6), pupilMat);
    ep.position.set(sx * 0.072, 0.39, 0.225);
    g.add(ep);
  }

  // Flapping wings
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.20), bodyMat);
  wingL.position.set(-0.19, 0.24, 0.0);
  const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.20), bodyMat);
  wingR.position.set(0.19, 0.24, 0.0);
  g.add(wingL, wingR);

  // Tiny tail puff
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 7), bodyMat);
  tail.rotation.x = -0.9;
  tail.position.set(0, 0.28, -0.22);
  g.add(tail);

  // Stubby paddling feet
  const footL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.10), orangeMat);
  footL.position.set(-0.07, 0.04, 0.04);
  const footR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.10), orangeMat);
  footR.position.set(0.07, 0.04, 0.04);
  g.add(footL, footR);

  return { group: g, wingL, wingR, footL, footR };
}

class TrapFX {
  constructor(fxRoot) {
    this.fxRoot = fxRoot;
    this.particles = [];
    this.chickens = [];
    this.shared = {
      sphereSm: new THREE.SphereGeometry(0.09, 8, 6),
      cubeSm: new THREE.BoxGeometry(0.13, 0.13, 0.13),
      feather: new THREE.BoxGeometry(0.12, 0.015, 0.06),
      drop: new THREE.ConeGeometry(0.036, 0.095, 7),
      puff: new THREE.SphereGeometry(0.09, 7, 6),
      marshMat: makeMat(0xfcfaf6, 0.42, 0.02),
      marshPink: makeMat(0xfbe8ee, 0.42, 0.02),
      featherMat: makeMat(0xf9f7f2, 0.9, 0.0),
      sweatMat: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
      puffMat: new THREE.MeshBasicMaterial({ color: 0xe5e7eb, transparent: true, opacity: 0.6 }),
      jelloLimeMat: new THREE.MeshPhysicalMaterial({
        color: 0x84cc16,
        emissive: 0x4d7c0f,
        emissiveIntensity: 0.26,
        roughness: 0.14,
        transparent: true,
        opacity: 0.86,
      }),
      jelloCherryMat: new THREE.MeshPhysicalMaterial({
        color: 0xf43f5e,
        emissive: 0xbe123c,
        emissiveIntensity: 0.26,
        roughness: 0.14,
        transparent: true,
        opacity: 0.86,
      }),
    };
    for (const key of Object.keys(this.shared)) {
      const obj = this.shared[key];
      obj.userData = obj.userData || {};
      if (obj.isBufferGeometry) obj.userData.sharedGeo = true;
      else obj.userData.sharedMat = true;
    }
  }

  spawnMarshmallowBurst(x, z, count = 36) {
    for (let i = 0; i < count; i++) {
      const mat = i % 5 === 0 ? this.shared.marshPink : this.shared.marshMat;
      const mesh = new THREE.Mesh(this.shared.sphereSm, mat);
      mesh.userData.sharedGeo = true;
      mesh.userData.sharedMat = true;
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.1 + Math.random() * 2.8;
      const s = 0.8 + Math.random() * 1.15;
      mesh.scale.set(s, s * (0.75 + Math.random() * 0.5), s);
      mesh.position.set(x, 0.48, z);
      mesh.castShadow = true;
      this.fxRoot.add(mesh);
      this.particles.push({
        mesh,
        vx: Math.cos(ang) * spd,
        vy: 2.2 + Math.random() * 3.1,
        vz: Math.sin(ang) * spd,
        life: 0,
        maxLife: 8.2 + Math.random() * 2.2,
        baseScale: s,
        gravity: 9.8,
        bounce: 0.25,
        kind: 'blob',
        spinX: (Math.random() - 0.5) * 6,
        spinZ: (Math.random() - 0.5) * 6,
      });
    }
  }

  spawnJelloBurst(x, z, isLime, count = 26) {
    const mat = isLime ? this.shared.jelloLimeMat : this.shared.jelloCherryMat;
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.shared.cubeSm, mat);
      mesh.userData.sharedGeo = true;
      mesh.userData.sharedMat = true;
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.3 + Math.random() * 3.1;
      const s = 0.65 + Math.random() * 1.05;
      mesh.scale.setScalar(s);
      mesh.position.set(x, 0.52, z);
      mesh.castShadow = true;
      this.fxRoot.add(mesh);
      this.particles.push({
        mesh,
        vx: Math.cos(ang) * spd,
        vy: 2.4 + Math.random() * 3.2,
        vz: Math.sin(ang) * spd,
        life: 0,
        maxLife: 7.5 + Math.random() * 2.2,
        baseScale: s,
        gravity: 10.5,
        bounce: 0.55,
        kind: 'jello',
        spinX: (Math.random() - 0.5) * 9,
        spinZ: (Math.random() - 0.5) * 9,
      });
    }
  }

  spawnFlingOff(x, z, kind, isLime = true) {
    const mat = kind === 'jello' ? (isLime ? this.shared.jelloLimeMat : this.shared.jelloCherryMat) : this.shared.marshMat;
    for (let i = 0; i < 12; i++) {
      const mesh = new THREE.Mesh(kind === 'jello' ? this.shared.cubeSm : this.shared.sphereSm, mat);
      mesh.userData.sharedGeo = true;
      mesh.userData.sharedMat = true;
      const ang = (i / 12) * Math.PI * 2 + Math.random() * 0.4;
      mesh.position.set(x, 0.72, z);
      this.fxRoot.add(mesh);
      this.particles.push({
        mesh,
        vx: Math.cos(ang) * (1.8 + Math.random() * 1.4),
        vy: 1.8 + Math.random() * 1.6,
        vz: Math.sin(ang) * (1.8 + Math.random() * 1.4),
        life: 0,
        maxLife: 3.4,
        baseScale: 0.72,
        gravity: 10.2,
        bounce: 0.42,
        kind: kind === 'jello' ? 'jello' : 'blob',
        spinX: 6,
        spinZ: 5,
      });
    }
  }

  spawnFeathers(x, y, z, count = 16) {
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.shared.feather, this.shared.featherMat);
      mesh.userData.sharedGeo = true;
      mesh.userData.sharedMat = true;
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.8 + Math.random() * 1.8;
      mesh.position.set(x, y, z);
      this.fxRoot.add(mesh);
      this.particles.push({
        mesh,
        vx: Math.cos(ang) * spd,
        vy: 1.6 + Math.random() * 1.8,
        vz: Math.sin(ang) * spd,
        life: 0,
        maxLife: 1.6 + Math.random() * 1.1,
        baseScale: 1,
        gravity: 2.1,
        bounce: 0,
        kind: 'feather',
        spinX: (Math.random() - 0.5) * 6,
        spinZ: (Math.random() - 0.5) * 6,
      });
    }
  }

  spawnSweatDrops(x, z, yaw) {
    // Emoji-like blue teardrop sweat droplets flying off both sides of the brow!
    for (const side of [-1, 1]) {
      const mesh = new THREE.Mesh(this.shared.drop, this.shared.sweatMat);
      mesh.userData.sharedGeo = true;
      mesh.userData.sharedMat = true;
      const rx = Math.cos(yaw) * side;
      const rz = -Math.sin(yaw) * side;
      mesh.position.set(x + rx * 0.24, 0.96, z + rz * 0.24);
      mesh.rotation.z = side * -1.1;
      this.fxRoot.add(mesh);
      this.particles.push({
        mesh,
        vx: rx * (1.2 + Math.random() * 0.5),
        vy: 1.65 + Math.random() * 0.45,
        vz: rz * (1.2 + Math.random() * 0.5),
        life: 0,
        maxLife: 0.48,
        baseScale: 0.95,
        gravity: 8.6,
        bounce: 0,
        kind: 'sweat',
        spinX: 0,
        spinZ: 0,
      });
    }
  }

  spawnFootPuff(x, z) {
    const mesh = new THREE.Mesh(this.shared.puff, this.shared.puffMat);
    mesh.userData.sharedGeo = true;
    mesh.userData.sharedMat = true;
    mesh.position.set(x, 0.08, z);
    mesh.scale.setScalar(0.55);
    this.fxRoot.add(mesh);
    this.particles.push({
      mesh,
      vx: (Math.random() - 0.5) * 0.3,
      vy: 0.55,
      vz: (Math.random() - 0.5) * 0.3,
      life: 0,
      maxLife: 0.45,
      baseScale: 0.95,
      gravity: 0,
      bounce: 0,
      kind: 'puff',
      spinX: 0,
      spinZ: 0,
    });
  }

  spawnChickenStampede(x, z, targetBotId, count = 4) {
    this.spawnFeathers(x, 0.6, z, 20);
    for (let i = 0; i < count; i++) {
      const ch = buildCartoonChicken();
      const ang = (i / count) * Math.PI * 2;
      ch.group.position.set(x + Math.cos(ang) * 0.25, 0.2, z + Math.sin(ang) * 0.25);
      this.fxRoot.add(ch.group);
      this.chickens.push({
        ...ch,
        targetBotId,
        x: ch.group.position.x,
        z: ch.group.position.z,
        y: 0.25,
        vy: 2.2 + Math.random() * 1.1,
        life: 0,
        maxLife: 5.4 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        peckCd: 0.6,
        fleeing: false,
        fleeAng: ang,
      });
    }
  }

  update(dt, bots, worldSize, onChickenCatch) {
    // Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.fxRoot.remove(p.mesh);
        if (!p.mesh.userData.sharedMat && p.mesh.material) {
          // Only dispose uniquely owned materials safely on clear()
        }
        this.particles.splice(i, 1);
        continue;
      }

      if (p.kind === 'feather') {
        p.vy -= p.gravity * dt;
        p.vx *= 0.97;
        p.vz *= 0.97;
        p.mesh.position.x += p.vx * dt + Math.sin(p.life * 8) * 0.015;
        p.mesh.position.y = Math.max(0.03, p.mesh.position.y + p.vy * dt);
        p.mesh.position.z += p.vz * dt;
        p.mesh.rotation.x += p.spinX * dt;
        p.mesh.rotation.z += p.spinZ * dt;
        if (p.life > p.maxLife * 0.7) {
          p.mesh.scale.setScalar(1 - (p.life - p.maxLife * 0.7) / (p.maxLife * 0.3));
        }
      } else if (p.kind === 'puff') {
        p.mesh.position.y += p.vy * dt;
        const r = p.life / p.maxLife;
        p.mesh.scale.setScalar(p.baseScale * (0.55 + r * 0.85) * (1 - r * 0.55));
      } else if (p.kind === 'sweat') {
        p.vy -= p.gravity * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.mesh.scale.setScalar(1 - (p.life / p.maxLife) * 0.65);
      } else {
        // Marshmallow / Jello blobs bounce and stick, then shrink away after ~8–10s
        p.vy -= p.gravity * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.mesh.rotation.x += p.spinX * dt;
        p.mesh.rotation.z += p.spinZ * dt;
        const floorY = 0.075 * p.baseScale;
        if (p.mesh.position.y <= floorY) {
          p.mesh.position.y = floorY;
          if (Math.abs(p.vy) > 0.75) {
            p.vy = -p.vy * p.bounce;
            p.vx *= 0.6;
            p.vz *= 0.6;
          } else {
            p.vy = 0;
            p.vx *= 0.82;
            p.vz *= 0.82;
            p.spinX *= 0.7;
            p.spinZ *= 0.7;
          }
        }
        // Keep roughly inside diorama bounds
        const maxR = worldSize * 0.5 + 0.2;
        if (Math.abs(p.mesh.position.x) > maxR) p.vx *= -0.4;
        if (Math.abs(p.mesh.position.z) > maxR) p.vz *= -0.4;
        const shrinkStart = p.maxLife - 1.4;
        if (p.life > shrinkStart) {
          const s = Math.max(0.01, (p.maxLife - p.life) / 1.4);
          p.mesh.scale.setScalar(p.baseScale * s);
        } else if (p.kind === 'jello' && p.vy === 0) {
          const j = 1 + Math.sin(p.life * 14 + p.baseScale * 5) * 0.09;
          p.mesh.scale.set(p.baseScale * j, p.baseScale / j, p.baseScale * j);
        }
      }
    }

    // Chasing googly-eyed chickens!
    for (let i = this.chickens.length - 1; i >= 0; i--) {
      const ch = this.chickens[i];
      ch.life += dt;
      ch.phase += dt * 19;
      ch.peckCd = Math.max(0, ch.peckCd - dt);

      // Wing flap & paddling feet
      const flap = Math.sin(ch.phase) * 0.78;
      ch.wingL.rotation.z = flap;
      ch.wingR.rotation.z = -flap;
      ch.footL.position.z = Math.sin(ch.phase * 1.1) * 0.06;
      ch.footR.position.z = -Math.sin(ch.phase * 1.1) * 0.06;

      if (ch.life > ch.maxLife) {
        this.spawnFeathers(ch.x, 0.35, ch.z, 8);
        this.fxRoot.remove(ch.group);
        disposeObject3D(ch.group);
        this.chickens.splice(i, 1);
        continue;
      }

      if (ch.life > ch.maxLife - 0.9) ch.fleeing = true;

      const target = bots.find((b) => b.id === ch.targetBotId);
      let dx = Math.cos(ch.fleeAng);
      let dz = Math.sin(ch.fleeAng);
      if (target && !ch.fleeing) {
        dx = target.x - ch.x;
        dz = target.z - ch.z;
        const dist = Math.hypot(dx, dz) || 1;
        // Slight flocking spread so they swarm around the spy
        const spread = ch.phase * 0.08 + i * 1.5;
        dx = dx / dist + Math.cos(spread) * 0.22;
        dz = dz / dist + Math.sin(spread) * 0.22;
        if (dist < 0.56 && ch.peckCd <= 0) {
          ch.peckCd = 1.4;
          this.spawnFeathers(target.x, 0.55, target.z, 7);
          onChickenCatch(target);
        }
      }

      const spd = ch.fleeing ? CONFIG.chickenSpeed * 1.45 : CONFIG.chickenSpeed;
      const len = Math.hypot(dx, dz) || 1;
      ch.x += (dx / len) * spd * dt;
      ch.z += (dz / len) * spd * dt;
      if (ch.fleeing) {
        ch.y += 2.1 * dt;
      } else {
        ch.y = Math.abs(Math.sin(ch.phase * 0.65)) * 0.16;
      }
      ch.group.position.set(ch.x, ch.y, ch.z);
      ch.group.rotation.y = Math.atan2(dx, dz);

      if (Math.random() < dt * 2.2) {
        this.spawnFeathers(ch.x, ch.y + 0.2, ch.z, 1);
      }
    }
  }

  clear() {
    for (const p of this.particles) {
      this.fxRoot.remove(p.mesh);
    }
    this.particles = [];
    for (const ch of this.chickens) {
      this.fxRoot.remove(ch.group);
      disposeObject3D(ch.group);
    }
    this.chickens = [];
    while (this.fxRoot.children.length > 0) {
      const child = this.fxRoot.children[0];
      this.fxRoot.remove(child);
      if (!child.userData.sharedGeo && !child.userData.sharedMat) {
        disposeObject3D(child);
      }
    }
  }

  dispose() {
    this.clear();
    for (const key of Object.keys(this.shared)) {
      this.shared[key].dispose?.();
    }
  }
}

/* ============================================================================
 * 6. LOS & BeliefEngine (Genuine 1st- and 2nd-Order Theory of Mind)
 * ============================================================================ */
function hasGridLOS(world, ax, az, bx, bz, yawA = null) {
  const dx = bx - ax;
  const dz = bz - az;
  const dist = Math.hypot(dx, dz);
  if (dist > CONFIG.visionRange) return false;

  if (yawA !== null && dist > 0.65) {
    const fx = Math.sin(yawA);
    const fz = Math.cos(yawA);
    const dot = (dx * fx + dz * fz) / dist;
    if (dot < CONFIG.visionHalfAngleCos) return false;
  }

  // Sample discrete ray along line; ONLY 'wall' blocks sightlines ('low' is permeable!)
  const steps = Math.ceil(dist * 3.5);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = ax + dx * t;
    const z = az + dz * t;
    const { gx, gz } = WorldGenerator.worldToGrid(world.size, x, z);
    if (world.grid[gx][gz] === 'wall') return false;
  }
  return true;
}

function createBeliefState() {
  return {
    knownItems: { key: null, briefcase: null }, // containerId | 'dropped' | null
    knownTraps: new Set(), // containerIds this bot planted or witnessed being planted
    rivalGhost: null, // { gx, gz, x, z, time }
    believedRivalItems: { key: null, briefcase: null }, // 2nd-order: what I think rival thinks!
    believedRivalKnowsTrap: new Set(), // containerIds where rival SAW me rig it
    visitedEmpty: new Set(),
    lastSeenRival: false,
  };
}

/* ============================================================================
 * 7. ThoughtBubbleOverlay (ZERO text! Pure crisp vector SVG cloud bubbles)
 * ============================================================================ */
const BUBBLE_ICONS = {
  key: `<g transform="translate(22,19)">
    <circle cx="8" cy="11" r="6" fill="none" stroke="#eab308" stroke-width="3.2"/>
    <circle cx="8" cy="11" r="6" fill="#fef08a" fill-opacity="0.35"/>
    <line x1="14" y1="11" x2="29" y2="11" stroke="#eab308" stroke-width="3.2" stroke-linecap="round"/>
    <line x1="23" y1="11" x2="23" y2="17" stroke="#eab308" stroke-width="3" stroke-linecap="round"/>
    <line x1="28" y1="11" x2="28" y2="16" stroke="#eab308" stroke-width="3" stroke-linecap="round"/>
  </g>`,
  briefcase: `<g transform="translate(22,17)">
    <path d="M9 7 V4 a2 2 0 0 1 2 -2 h6 a2 2 0 0 1 2 2 V7" fill="none" stroke="#92400e" stroke-width="2.6"/>
    <rect x="3" y="7" width="22" height="15" rx="3" fill="#f97316" stroke="#9a3412" stroke-width="2"/>
    <line x1="3" y1="13" x2="25" y2="13" stroke="#9a3412" stroke-width="1.6"/>
    <rect x="12" y="11" width="4" height="4" rx="1" fill="#fef08a"/>
  </g>`,
  portal: `<g transform="translate(24,16)">
    <circle cx="12" cy="12" r="9.5" fill="#0ea5e9" fill-opacity="0.22" stroke="#0284c7" stroke-width="2.4" stroke-dasharray="4 2"/>
    <circle cx="12" cy="12" r="5" fill="#38bdf8" stroke="#0369a1" stroke-width="1.8"/>
    <path d="M12 8 L12 16 M8.5 11.5 L12 8 L15.5 11.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`,
  ghost: `<g transform="translate(24,14)">
    <ellipse cx="12" cy="13" rx="8.5" ry="6.5" fill="#94a3b8" fill-opacity="0.45" stroke="#475569" stroke-width="1.6" stroke-dasharray="2.5 2"/>
    <path d="M4 11 H20" stroke="#334155" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M7.5 11 L9.5 4.5 H14.5 L16.5 11" fill="#475569" fill-opacity="0.65"/>
    <circle cx="9.5" cy="14" r="1.5" fill="#1e293b"/>
    <circle cx="14.5" cy="14" r="1.5" fill="#1e293b"/>
  </g>`,
  trap_marshmallow: `<g transform="translate(20,16)">
    <circle cx="10" cy="14" r="6" fill="#fff" stroke="#cbd5e1" stroke-width="1.8"/>
    <circle cx="17" cy="10" r="6.5" fill="#fce7f3" stroke="#cbd5e1" stroke-width="1.8"/>
    <circle cx="23" cy="15" r="5.5" fill="#fff" stroke="#cbd5e1" stroke-width="1.8"/>
    <path d="M14 14 Q17 18 20 14" stroke="#f43f5e" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  </g>`,
  trap_jello: `<g transform="translate(22,15)">
    <path d="M4 20 L7 7 Q13 4 19 7 L22 20 Z" fill="#84cc16" stroke="#3f6212" stroke-width="1.8"/>
    <path d="M9 10 Q13 9 16 11" fill="none" stroke="#ecfccb" stroke-width="2" stroke-linecap="round"/>
    <circle cx="23" cy="8" r="2.2" fill="#84cc16"/>
  </g>`,
  trap_chicken: `<g transform="translate(22,15)">
    <ellipse cx="12" cy="15" rx="7.5" ry="6.5" fill="#fef3c7" stroke="#92400e" stroke-width="1.6"/>
    <path d="M10 8 Q12 2 14 7 Q16 3 17 9" fill="#ef4444"/>
    <polygon points="19,12 25,14 19,16" fill="#f97316"/>
    <circle cx="15.5" cy="12.5" r="1.7" fill="#0f172a"/>
  </g>`,
  question: `<g transform="translate(24,14)">
    <path d="M5 10 C5 4 18 3.5 18 9.5 C18 13.5 12 13.8 12 17.5" fill="none" stroke="#d97706" stroke-width="4.2" stroke-linecap="round"/>
    <circle cx="12" cy="23" r="2.5" fill="#d97706"/>
  </g>`,
  shock: `<g transform="translate(24,13)">
    <polygon points="12,1 15,8 23,6 18,13 24,18 16,18 14,26 10,19 2,21 7,14 1,8 9,9" fill="#fef2f2" stroke="#ea580c" stroke-width="1.6"/>
    <line x1="12" y1="6.5" x2="12" y2="15.5" stroke="#dc2626" stroke-width="3.6" stroke-linecap="round"/>
    <circle cx="12" cy="20.2" r="2.1" fill="#dc2626"/>
  </g>`,
  smug: `<g transform="translate(22,15)">
    <path d="M4 13 Q9 7 13 13" fill="none" stroke="#0284c7" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M16 13 Q20 7 24 13" fill="none" stroke="#0284c7" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M7 18 Q14 23 21 17" fill="none" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M23 3 L24 6 L27 7 L24 8 L23 11 L22 8 L19 7 L22 6 Z" fill="#facc15"/>
  </g>`,
};

function makeBubbleMarkup(kind, opts = {}) {
  if (kind === 'nested_tom') {
    const rivalFill = opts.rivalId === 'noir' ? '#1e293b' : '#f1f5f9';
    const rivalStroke = opts.rivalId === 'noir' ? '#38bdf8' : '#f97316';
    const targetSvg =
      opts.item === 'briefcase'
        ? `<rect x="48" y="18" width="16" height="11" rx="2" fill="#f97316" stroke="#9a3412" stroke-width="1.5"/>`
        : `<circle cx="52" cy="24" r="4.5" fill="none" stroke="#eab308" stroke-width="2.4"/><line x1="56.5" y1="24" x2="65" y2="24" stroke="#eab308" stroke-width="2.4"/>`;
    return `<svg viewBox="0 0 88 64" width="82" height="60">
      <path d="M18 40 C9 40 7 28 14 23 C12 12 24 5 36 10 C46 3 62 6 66 15 C78 15 83 28 75 37 C72 44 60 45 52 43 C44 48 27 48 18 40 Z"
            fill="#ffffff" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="30" cy="51" r="4.2" fill="#fff" stroke="#1e293b" stroke-width="2"/>
      <circle cx="23" cy="58" r="2.7" fill="#fff" stroke="#1e293b" stroke-width="1.8"/>
      <!-- Mini rival head -->
      <circle cx="24" cy="26" r="8" fill="${rivalFill}" stroke="${rivalStroke}" stroke-width="2"/>
      <polygon points="29,24 38,26 29,28" fill="${rivalFill}" stroke="${rivalStroke}" stroke-width="1"/>
      <path d="M39 24 L44 24" stroke="#475569" stroke-width="1.8" stroke-dasharray="2 1.5"/>
      <!-- Mini inner bubble -->
      <circle cx="56" cy="24" r="12" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/>
      ${targetSvg}
    </svg>`;
  }

  const icon = BUBBLE_ICONS[kind] || BUBBLE_ICONS.key;
  const stroke = kind === 'shock' ? '#ea580c' : kind === 'question' ? '#d97706' : '#1e293b';
  return `<svg viewBox="0 0 72 60" width="66" height="54">
    <path d="M16 40 C7 40 6 26 14 21 C12 10 25 4 36 9 C46 2 60 7 62 17 C69 20 69 33 60 38 C55 43 45 43 38 41 C31 46 22 45 16 40 Z"
          fill="#ffffff" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="29" cy="49" r="3.9" fill="#fff" stroke="${stroke}" stroke-width="1.9"/>
    <circle cx="23" cy="55" r="2.4" fill="#fff" stroke="${stroke}" stroke-width="1.7"/>
    ${icon}
  </svg>`;
}

class ThoughtBubbleOverlay {
  constructor(bubblesLayer, badgesLayer, debugSvg) {
    this.bubblesLayer = bubblesLayer;
    this.badgesLayer = badgesLayer;
    this.debugSvg = debugSvg;
    this.bubbleEls = new Map();
    this.badges = [];
    this.tmpV = new THREE.Vector3();
  }

  project(x, y, z, camera, w, h) {
    this.tmpV.set(x, y, z).project(camera);
    return {
      x: (this.tmpV.x * 0.5 + 0.5) * w,
      y: (-this.tmpV.y * 0.5 + 0.5) * h,
    };
  }

  spawnBadge(x, y, z, label, cls = 'noir') {
    const el = document.createElement('div');
    el.className = `spy-score-badge ${cls}`;
    el.textContent = label;
    this.badgesLayer.appendChild(el);
    this.badges.push({ el, x, y, z, life: 0, maxLife: cls === 'victory' ? 2.6 : 1.35 });
  }

  update(dt, bots, world, camera, w, h, debugOn) {
    const placed = [];
    const upperClipY = Math.max(108, h * 0.17); // Keep upper third title clear!

    for (const bot of bots) {
      const bubble = bot.bubble;
      let el = this.bubbleEls.get(bot.id);
      if (!bubble || bubble.timer <= 0) {
        if (el) el.style.opacity = '0';
        continue;
      }

      const sig = `${bubble.kind}|${bubble.item || ''}|${bubble.rivalId || ''}`;
      if (!el) {
        el = document.createElement('div');
        el.className = 'spy-bubble';
        this.bubblesLayer.appendChild(el);
        this.bubbleEls.set(bot.id, el);
      }
      if (el.dataset.sig !== sig) {
        el.dataset.sig = sig;
        el.className = `spy-bubble pop-in${bubble.kind === 'nested_tom' ? ' nested' : ''}`;
        el.innerHTML = makeBubbleMarkup(bubble.kind, bubble);
      }

      const pt = this.project(bot.x, 1.56, bot.z, camera, w, h);
      let bx = clamp(pt.x, 54, w - 54);
      let by = Math.max(upperClipY + 54, pt.y - 6);

      // Gentle overlap avoidance between the two spies' thought bubbles
      for (const prev of placed) {
        const dx = bx - prev.x;
        const dy = by - prev.y;
        if (Math.abs(dx) < 76 && Math.abs(dy) < 58) {
          bx += dx >= 0 ? 40 : -40;
          by = Math.max(upperClipY + 54, by - 20);
        }
      }
      placed.push({ x: bx, y: by });

      el.style.opacity = '1';
      el.style.transform = `translate(${bx.toFixed(1)}px, ${by.toFixed(1)}px) translate(-50%, -100%)`;
    }

    // Floating +1 / +3 badges
    for (let i = this.badges.length - 1; i >= 0; i--) {
      const b = this.badges[i];
      b.life += dt;
      if (b.life >= b.maxLife) {
        b.el.remove();
        this.badges.splice(i, 1);
        continue;
      }
      const r = b.life / b.maxLife;
      const pt = this.project(b.x, b.y + r * 1.15, b.z, camera, w, h);
      const alpha = r < 0.72 ? 1 : (1 - r) / 0.28;
      const scale = r < 0.14 ? 0.55 + (r / 0.14) * 0.6 : 1.05;
      b.el.style.opacity = alpha.toFixed(3);
      b.el.style.transform = `translate(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px) translate(-50%, -50%) scale(${scale.toFixed(2)})`;
    }

    // Optional epistemic debug lines (toggled via D key)
    if (!debugOn) {
      if (this.debugSvg.childNodes.length) this.debugSvg.innerHTML = '';
      return;
    }
    const parts = [];
    for (const bot of bots) {
      const bp = this.project(bot.x, 0.7, bot.z, camera, w, h);
      const color = bot.id === 'noir' ? '#38bdf8' : '#fb923c';
      if (bot.belief.rivalGhost) {
        const gp = this.project(bot.belief.rivalGhost.x, 0.45, bot.belief.rivalGhost.z, camera, w, h);
        parts.push(`<line x1="${bp.x}" y1="${bp.y}" x2="${gp.x}" y2="${gp.y}" stroke="${color}" stroke-width="1.8" stroke-dasharray="6 5" opacity="0.72"/>`);
        parts.push(`<circle cx="${gp.x}" cy="${gp.y}" r="8" fill="none" stroke="${color}" stroke-width="1.8" opacity="0.8"/>`);
      }
      for (const itemKey of ['key', 'briefcase']) {
        const cid = bot.belief.knownItems[itemKey];
        if (typeof cid === 'number' && world.containers[cid]) {
          const c = world.containers[cid];
          const cp = this.project(c.wx, 0.5, c.wz, camera, w, h);
          const ic = itemKey === 'key' ? '#facc15' : '#f97316';
          parts.push(`<line x1="${bp.x}" y1="${bp.y}" x2="${cp.x}" y2="${cp.y}" stroke="${ic}" stroke-width="1.4" stroke-dasharray="3 4" opacity="0.7"/>`);
        }
      }
    }
    this.debugSvg.innerHTML = parts.join('');
  }

  clear() {
    for (const el of this.bubbleEls.values()) el.remove();
    this.bubbleEls.clear();
    for (const b of this.badges) b.el.remove();
    this.badges = [];
    this.debugSvg.innerHTML = '';
  }
}

/* ============================================================================
 * 8. SpyVsSpyGame (GameLoop, AI, Animations, Cascade Transitions, Hotkeys)
 * ============================================================================ */
const NOIR_SVG_ICON = `<svg viewBox="0 0 28 28" width="22" height="22">
  <circle cx="14" cy="14" r="13" fill="#1e2430" stroke="#38bdf8" stroke-width="1.8"/>
  <path d="M5 12 H23" stroke="#f1f5f9" stroke-width="2" stroke-linecap="round"/>
  <path d="M8.5 12 L10.5 6.5 H17.5 L19.5 12" fill="#0f172a" stroke="#f1f5f9" stroke-width="1.2"/>
  <polygon points="14,15 22,17.5 14,19.5" fill="#f1f5f9"/>
  <circle cx="11" cy="16" r="1.9" fill="#38bdf8"/>
</svg>`;

const BLANC_SVG_ICON = `<svg viewBox="0 0 28 28" width="22" height="22">
  <circle cx="14" cy="14" r="13" fill="#f0ede6" stroke="#fb923c" stroke-width="1.8"/>
  <path d="M5 12 H23" stroke="#222733" stroke-width="2" stroke-linecap="round"/>
  <path d="M8.5 12 L10.5 6.5 H17.5 L19.5 12" fill="#f8fafc" stroke="#222733" stroke-width="1.2"/>
  <polygon points="14,15 6,17.5 14,19.5" fill="#222733"/>
  <circle cx="17" cy="16" r="1.9" fill="#f97316"/>
</svg>`;

export class SpyVsSpyGame {
  constructor() {
    this.audio = new AudioSynth();
    this.mounted = false;
    this.paused = false;
    this.showTitle = true;
    this.showVision = false;
    this.showDebug = false;

    this.seriesWins = { noir: 0, blanc: 0 };
    this.roundScore = { noir: 0, blanc: 0 };
    this.trapsLanded = { noir: 0, blanc: 0 };
    this.roundTimer = CONFIG.roundSeconds;
    this.suddenDeath = false;
    this.roundPhase = 'in'; // 'in' | 'play' | 'victory' | 'out'
    this.phaseTimer = 0;
    this.winnerId = null;
    this.prevTheme = null;
    this.elapsed = 0;
    this.shakeAmp = 0;
    this.roundIndex = 0;

    this.world = null;
    this.droppedItems = []; // { type: 'key'|'briefcase', x, z, vx, vy, vz, y, mesh }
    this.bots = [];
    this.rafId = null;
    this.lastNow = 0;
    this.toastTimer = 0;

    this.buildDOM();
    this.initThree();
    this.bindEvents();
  }

  buildDOM() {
    const stage = document.createElement('div');
    stage.id = 'spy-stage';
    stage.className = 'spy-stage';
    stage.hidden = true;

    stage.innerHTML = `
      <canvas class="spy-webgl-canvas" aria-label="Spy vs. Spy Theory of Mind diorama"></canvas>
      <svg class="spy-debug-svg" aria-hidden="true"></svg>
      <div class="spy-bubbles-layer" aria-hidden="true"></div>
      <div class="spy-badges-layer" aria-hidden="true"></div>

      <div class="spy-title-overlay">
        <h1 class="spy-course-title"></h1>
        <p class="spy-course-subtitle"></p>
      </div>
      <div class="spy-theme-toast" aria-hidden="true"></div>

      <div class="spy-scoreboard" aria-label="Match scoreboard">
        <div class="spy-sb-side">
          <div class="spy-sb-pips" data-pips="noir"></div>
          <span class="spy-sb-icon">${NOIR_SVG_ICON}</span>
          <span class="spy-sb-score" data-score="noir">0</span>
        </div>
        <div class="spy-sb-divider"></div>
        <span class="spy-sb-timer" data-timer>01:30</span>
        <div class="spy-sb-divider"></div>
        <div class="spy-sb-side">
          <span class="spy-sb-score" data-score="blanc">0</span>
          <span class="spy-sb-icon">${BLANC_SVG_ICON}</span>
          <div class="spy-sb-pips" data-pips="blanc"></div>
        </div>
      </div>

      <div class="spy-presenter-hotzone" aria-label="Presenter controls">
        <div class="spy-presenter-pill">
          <button type="button" class="spy-key-btn" data-act="pause" title="Pause / Resume"><kbd>Space</kbd></button>
          <button type="button" class="spy-key-btn" data-act="next" title="Next environment"><kbd>N</kbd> Map</button>
          <button type="button" class="spy-key-btn" data-act="title" title="Toggle title"><kbd>T</kbd> Title</button>
          <button type="button" class="spy-key-btn" data-act="vision" title="Vision cones"><kbd>V</kbd> LOS</button>
          <button type="button" class="spy-key-btn" data-act="debug" title="Epistemic belief lines"><kbd>D</kbd> ToM</button>
          <button type="button" class="spy-key-btn" data-act="mute" title="Audio SFX"><kbd>M</kbd> SFX</button>
          <button type="button" class="spy-key-btn" data-act="reset" title="Reset series"><kbd>R</kbd></button>
        </div>
      </div>
    `;

    document.body.appendChild(stage);
    this.stage = stage;
    this.canvas = stage.querySelector('.spy-webgl-canvas');
    this.debugSvg = stage.querySelector('.spy-debug-svg');
    this.bubblesLayer = stage.querySelector('.spy-bubbles-layer');
    this.badgesLayer = stage.querySelector('.spy-badges-layer');
    this.titleWrap = stage.querySelector('.spy-title-overlay');
    this.titleEl = stage.querySelector('.spy-course-title');
    this.subEl = stage.querySelector('.spy-course-subtitle');
    this.themeToast = stage.querySelector('.spy-theme-toast');
    this.scoreNoirEl = stage.querySelector('[data-score="noir"]');
    this.scoreBlancEl = stage.querySelector('[data-score="blanc"]');
    this.pipsNoirEl = stage.querySelector('[data-pips="noir"]');
    this.pipsBlancEl = stage.querySelector('[data-pips="blanc"]');
    this.timerEl = stage.querySelector('[data-timer]');

    this.titleEl.textContent = CONFIG.courseTitle;
    this.subEl.textContent = CONFIG.subtitle;

    this.bubbles = new ThoughtBubbleOverlay(this.bubblesLayer, this.badgesLayer, this.debugSvg);
    this.renderScoreboard();
  }

  initThree() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;

    this.scene = new THREE.Scene();

    // Locked orthographic isometric camera (~35.3° elevation, 45° azimuth)
    this.camera = new THREE.OrthographicCamera(-10, 10, 6, -6, 0.1, 100);
    this.baseTarget = new THREE.Vector3(0, 1.12, 0); // frames diorama cleanly in lower two-thirds above scoreboard!
    this.updateCameraSize();

    // Soft architectural daylight + gentle hemisphere fill + crisp rim shadow light
    const hemi = new THREE.HemisphereLight(0xdce8f8, 0x454a54, 0.88);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff4e0, 1.55);
    sun.position.set(11, 19, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -10;
    sun.shadow.camera.right = 10;
    sun.shadow.camera.top = 10;
    sun.shadow.camera.bottom = -10;
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 48;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.02;
    this.scene.add(sun);

    const rim = new THREE.DirectionalLight(0x9ec5ff, 0.55);
    rim.position.set(-10, 8, -9);
    this.scene.add(rim);

    this.worldPivot = new THREE.Group();
    this.scene.add(this.worldPivot);

    this.fxRoot = new THREE.Group();
    this.worldPivot.add(this.fxRoot);
    this.fx = new TrapFX(this.fxRoot);
  }

  updateCameraSize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const aspect = w / Math.max(1, h);
    // Size frustum so diorama fits gracefully in lower 2/3 of 16:9 viewport
    const frustumH = aspect < 1.35 ? 14.8 : 13.1;
    this.camera.left = (-frustumH * aspect) / 2;
    this.camera.right = (frustumH * aspect) / 2;
    this.camera.top = frustumH / 2;
    this.camera.bottom = -frustumH / 2;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  bindEvents() {
    this.onResize = () => this.updateCameraSize();
    window.addEventListener('resize', this.onResize);

    this.stage.querySelectorAll('.spy-key-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.handleAction(btn.dataset.act);
      });
    });

    this.onKeyDown = (e) => {
      if (!this.mounted) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
      const k = e.key.toLowerCase();
      if (e.code === 'Space') {
        e.preventDefault();
        this.handleAction('pause');
      } else if (k === 'n') this.handleAction('next');
      else if (k === 't') this.handleAction('title');
      else if (k === 'v') this.handleAction('vision');
      else if (k === 'd') this.handleAction('debug');
      else if (k === 'm') this.handleAction('mute');
      else if (k === 'r') this.handleAction('reset');
    };
    window.addEventListener('keydown', this.onKeyDown);
  }

  handleAction(act) {
    if (act === 'pause') {
      this.paused = !this.paused;
      this.syncBtnState('pause', this.paused);
    } else if (act === 'next') {
      if (this.roundPhase !== 'out') {
        this.roundPhase = 'out';
        this.phaseTimer = 0;
      }
    } else if (act === 'title') {
      this.showTitle = !this.showTitle;
      this.titleWrap.classList.toggle('hidden-title', !this.showTitle);
      this.syncBtnState('title', !this.showTitle);
    } else if (act === 'vision') {
      this.showVision = !this.showVision;
      for (const b of this.bots) b.model.visionCone.visible = this.showVision;
      this.syncBtnState('vision', this.showVision);
    } else if (act === 'debug') {
      this.showDebug = !this.showDebug;
      this.syncBtnState('debug', this.showDebug);
    } else if (act === 'mute') {
      this.audio.setMuted(!this.audio.muted);
      this.syncBtnState('mute', !this.audio.muted);
    } else if (act === 'reset') {
      this.seriesWins = { noir: 0, blanc: 0 };
      this.renderScoreboard();
      this.roundPhase = 'out';
      this.phaseTimer = 0;
    }
  }

  syncBtnState(act, active) {
    const btn = this.stage.querySelector(`[data-act="${act}"]`);
    if (btn) btn.classList.toggle('active', active);
  }

  show() {
    if (this.mounted) return;
    this.mounted = true;
    this.stage.hidden = false;
    this.updateCameraSize();
    if (!this.world) this.startNewRound();
    this.lastNow = performance.now();
    const tick = (now) => {
      if (!this.mounted) return;
      const rawDt = (now - this.lastNow) / 1000;
      this.lastNow = now;
      const dt = Math.min(rawDt, 0.05);
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  hide() {
    this.mounted = false;
    this.stage.hidden = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  clearCurrentWorld() {
    this.fx.clear();
    this.bubbles.clear();
    for (const d of this.droppedItems) {
      this.worldPivot.remove(d.mesh);
      disposeObject3D(d.mesh);
    }
    this.droppedItems = [];
    for (const b of this.bots) {
      this.worldPivot.remove(b.model.root);
      disposeObject3D(b.model.root);
    }
    this.bots = [];
    if (this.world) {
      this.worldPivot.remove(this.world.root);
      disposeObject3D(this.world.root);
      this.world = null;
    }
  }

  startNewRound() {
    this.clearCurrentWorld();
    this.roundIndex++;
    this.world = WorldGenerator.generate(this.prevTheme);
    this.prevTheme = this.world.theme;
    this.worldPivot.add(this.world.root);

    // Subtle ephemeral map label toast
    this.themeToast.textContent = CONFIG.themeLabels[this.world.theme] || '';
    this.themeToast.classList.add('visible');
    this.toastTimer = 2.4;

    this.roundScore = { noir: 0, blanc: 0 };
    this.trapsLanded = { noir: 0, blanc: 0 };
    this.roundTimer = CONFIG.roundSeconds;
    this.suddenDeath = false;
    this.winnerId = null;
    this.roundPhase = 'in';
    this.phaseTimer = 0;

    // Rotate subtle 2nd-order ToM sharpness advantage between spies each round
    const advantageId = this.roundIndex % 2 === 1 ? 'noir' : 'blanc';

    this.bots = this.world.spawns.map((sp) => {
      const wp = WorldGenerator.gridToWorld(this.world.size, sp.gx, sp.gz);
      const model = buildSpyRobot(sp.id);
      model.visionCone.visible = this.showVision;
      model.root.position.set(wp.x, 0, wp.z);
      this.worldPivot.add(model.root);

      const belief = createBeliefState();
      // Give spies slight imperfect starting intuition of ONE random objective so action begins briskly!
      const keyCont = this.world.containers.find((c) => c.item === 'key');
      const bcCont = this.world.containers.find((c) => c.item === 'briefcase');
      if (sp.id === 'noir' && keyCont && Math.random() < 0.72) belief.knownItems.key = keyCont.id;
      if (sp.id === 'blanc' && bcCont && Math.random() < 0.72) belief.knownItems.briefcase = bcCont.id;

      return {
        id: sp.id,
        model,
        gx: sp.gx,
        gz: sp.gz,
        x: wp.x,
        z: wp.z,
        yaw: sp.id === 'noir' ? Math.PI * 0.75 : -Math.PI * 0.25,
        headYaw: 0,
        carrying: new Set(), // 'key', 'briefcase'
        belief,
        tomSharpness: sp.id === advantageId ? 0.92 : 0.68,
        path: [],
        pathGoalKey: '',
        mode: 'explore', // 'explore' | 'seek_item' | 'rig' | 'bait' | 'extract' | 'stunned' | 'panic' | 'confused' | 'win' | 'lose'
        targetContainerId: null,
        modeTimer: 0,
        actionDelay: 0.35 + Math.random() * 0.3,
        stuckTimer: 0,
        lastPosX: wp.x,
        lastPosZ: wp.z,
        walkPhase: Math.random() * Math.PI * 2,
        blinkTimer: 1.5 + Math.random() * 2.5,
        blinkAmt: 0,
        dartPhase: 0,
        sweatTimer: 0,
        puffTimer: 0,
        coating: null, // null | { kind: 'marshmallow'|'jello', phase: 'blink'|'shake', timer, jelloColor, jelloEmissive }
        trapCooldown: 0.8,
        earlyTrapDone: false,
        baitCooldown: 5.5,
        bubble: null, // { kind, timer, item?, rivalId? }
      };
    });

    // Guarantee first trap is rigged quickly (within ~2–5s) so audience catches the gag in first 15–20s!
    const earlyRigger = this.bots[this.roundIndex % 2];
    const rival = this.bots.find((b) => b.id !== earlyRigger.id);
    const hotCont = this.world.containers.find((c) => c.item !== null) || this.world.containers[0];
    if (hotCont) {
      earlyRigger.earlyTrapCandidate = hotCont.id;
      // Rival starts mildly drawn toward that area for delicious dramatic irony!
      if (hotCont.item) rival.belief.knownItems[hotCont.item] = hotCont.id;
      earlyRigger.belief.believedRivalItems[hotCont.item || 'key'] = hotCont.id;
    }

    this.worldPivot.position.y = 8.5;
    this.renderScoreboard();
  }

  setBubble(bot, kind, duration = 2.0, extra = {}) {
    bot.bubble = { kind, timer: duration, ...extra };
  }

  addScore(botId, pts, wx, wy, wz, victory = false) {
    this.roundScore[botId] += pts;
    this.bubbles.spawnBadge(wx, wy, wz, `+${pts}`, victory ? 'victory' : botId);
    this.renderScoreboard();
  }

  renderScoreboard() {
    this.scoreNoirEl.textContent = String(this.roundScore.noir);
    this.scoreBlancEl.textContent = String(this.roundScore.blanc);

    const secs = Math.max(0, Math.ceil(this.roundTimer));
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    this.timerEl.textContent = `${mm}:${ss}`;
    this.timerEl.classList.toggle('sudden-death', this.suddenDeath);

    for (const [el, id] of [
      [this.pipsNoirEl, 'noir'],
      [this.pipsBlancEl, 'blanc'],
    ]) {
      const won = this.seriesWins[id];
      const count = Math.max(3, Math.min(CONFIG.maxSeriesPips, won));
      let html = '';
      for (let i = 0; i < count; i++) {
        html += `<span class="spy-sb-pip${i < won ? ` won ${id}` : ''}"></span>`;
      }
      el.innerHTML = html;
    }
  }

  update(dt) {
    if (this.paused || !this.world) return;
    this.elapsed += dt;

    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.themeToast.classList.remove('visible');
    }

    // Gentle Extraction portal spin + container ground-truth bob
    this.world.extRing.rotation.z = this.elapsed * 1.4;
    this.world.extCore.material.opacity = 0.25 + 0.14 * Math.sin(this.elapsed * 3.2);
    for (const c of this.world.containers) {
      if (c.openAnim > 0) {
        c.openAnim = Math.max(0, c.openAnim - dt * 1.6);
        const pop = Math.sin(Math.min(1, c.openAnim) * Math.PI);
        c.lidPivot.rotation.x = -pop * 1.75;
      } else {
        c.lidPivot.rotation.x = 0;
      }
      if (c.cooldown > 0) c.cooldown = Math.max(0, c.cooldown - dt);

      c.keyMesh.visible = c.item === 'key';
      c.caseMesh.visible = c.item === 'briefcase';
      c.trapMesh.visible = !!c.trap;
      const bob = Math.sin(this.elapsed * 3.4 + c.id) * 0.05;
      c.keyMesh.position.y = bob;
      c.keyMesh.rotation.y = this.elapsed * 1.9 + c.id;
      c.caseMesh.position.y = bob;
      c.caseMesh.rotation.y = this.elapsed * 1.4 + c.id;
      c.trapMesh.position.y = bob * 0.8;
      c.trapMesh.rotation.y = this.elapsed * 2.5 + c.id;
    }

    // Update dropped items physics
    for (const d of this.droppedItems) {
      if (d.y > 0.22 || d.vy > 0) {
        d.vy -= 10.5 * dt;
        d.x += d.vx * dt;
        d.z += d.vz * dt;
        d.y += d.vy * dt;
        if (d.y <= 0.22) {
          d.y = 0.22;
          d.vy = Math.abs(d.vy) > 1.2 ? -d.vy * 0.4 : 0;
          d.vx *= 0.4;
          d.vz *= 0.4;
        }
      }
      d.mesh.position.set(d.x, d.y + Math.sin(this.elapsed * 4) * 0.05, d.z);
      d.mesh.rotation.y = this.elapsed * 2.2;
    }

    // Cascade transition phases
    if (this.roundPhase === 'in') {
      this.phaseTimer += dt;
      const t = Math.min(1, this.phaseTimer / 0.85);
      this.worldPivot.position.y = (1 - easeOutBack(t)) * 9.0;
      if (t >= 1) {
        this.worldPivot.position.y = 0;
        this.roundPhase = 'play';
      }
      this.updateBotVisuals(dt);
      this.bubbles.update(dt, this.bots, this.world, this.camera, window.innerWidth, window.innerHeight, this.showDebug);
      return;
    }

    if (this.roundPhase === 'out') {
      this.phaseTimer += dt;
      const t = Math.min(1, this.phaseTimer / 0.65);
      this.worldPivot.position.y = -easeInCubic(t) * 10.5;
      this.fx.update(dt, this.bots, this.world.size, () => {});
      if (t >= 1) {
        this.startNewRound();
      }
      return;
    }

    if (this.roundPhase === 'victory') {
      this.phaseTimer += dt;
      this.fx.update(dt, this.bots, this.world.size, () => {});
      this.updateBotVisuals(dt);
      this.bubbles.update(dt, this.bots, this.world, this.camera, window.innerWidth, window.innerHeight, this.showDebug);
      if (this.phaseTimer >= CONFIG.victoryBeatSeconds) {
        this.roundPhase = 'out';
        this.phaseTimer = 0;
      }
      return;
    }

    // Active play timer
    this.roundTimer -= dt;
    if (this.roundTimer <= 0) {
      this.roundTimer = 0;
      this.handleTimerExpired();
    }
    this.renderScoreboard();

    // Epistemic LOS & Belief updates
    this.updateBeliefs(dt);

    // Bot AI decisions & locomotion
    for (const bot of this.bots) {
      this.updateBot(bot, dt);
    }

    // Trap FX & chicken chases
    this.fx.update(dt, this.bots, this.world.size, (victim) => {
      if (victim.carrying.size > 0) {
        this.dropOneItem(victim);
      }
    });

    this.updateBotVisuals(dt);

    // Shake decay
    this.shakeAmp = Math.max(0, this.shakeAmp - dt * 1.45);

    this.bubbles.update(dt, this.bots, this.world, this.camera, window.innerWidth, window.innerHeight, this.showDebug);
  }

  handleTimerExpired() {
    const sn = this.roundScore.noir;
    const sb = this.roundScore.blanc;
    if (sn !== sb) {
      this.finishRound(sn > sb ? 'noir' : 'blanc', false);
      return;
    }
    const tn = this.trapsLanded.noir;
    const tb = this.trapsLanded.blanc;
    if (tn !== tb) {
      this.finishRound(tn > tb ? 'noir' : 'blanc', false);
      return;
    }
    if (!this.suddenDeath) {
      this.suddenDeath = true;
      this.roundTimer = CONFIG.suddenDeathSeconds;
      this.audio.boing();
      for (const b of this.bots) this.setBubble(b, 'shock', 1.4);
    } else {
      this.finishRound(Math.random() < 0.5 ? 'noir' : 'blanc', false);
    }
  }

  finishRound(winnerId, viaExtract) {
    if (this.roundPhase === 'victory') return;
    this.winnerId = winnerId;
    this.seriesWins[winnerId]++;
    if (viaExtract) {
      const w = this.bots.find((b) => b.id === winnerId);
      if (w) this.addScore(winnerId, 3, w.x, 1.35, w.z, true);
    }
    this.roundPhase = 'victory';
    this.phaseTimer = 0;
    this.audio.fanfare();
    for (const b of this.bots) {
      if (b.id === winnerId) {
        b.mode = 'win';
        this.setBubble(b, 'smug', 3.4);
      } else {
        b.mode = 'lose';
        this.setBubble(b, 'shock', 2.2);
      }
    }
    this.renderScoreboard();
  }

  updateBeliefs() {
    const [a, b] = this.bots;
    for (const [me, rival] of [
      [a, b],
      [b, a],
    ]) {
      const seesRival = hasGridLOS(this.world, me.x, me.z, rival.x, rival.z, me.yaw);
      if (seesRival) {
        me.belief.rivalGhost = {
          gx: rival.gx,
          gz: rival.gz,
          x: rival.x,
          z: rival.z,
          time: this.elapsed,
        };
        // Witness rival rigging a trap in real time! (2nd-order sneaky reversal!)
        if (rival.mode === 'rig' && rival.targetContainerId !== null && !me.belief.knownTraps.has(rival.targetContainerId)) {
          me.belief.knownTraps.add(rival.targetContainerId);
          this.setBubble(me, 'shock', 1.1);
          this.audio.pop();
        }
        // Did rival catch ME mid-rig?
        if (me.mode === 'rig' && me.targetContainerId !== null && hasGridLOS(this.world, rival.x, rival.z, me.x, me.z, rival.yaw)) {
          me.belief.believedRivalKnowsTrap.add(me.targetContainerId);
        }
      } else if (me.belief.lastSeenRival && !seesRival) {
        // Rival slipped out of sight -> show ghost memory bubble briefly
        if (!me.bubble || me.bubble.timer < 0.2) this.setBubble(me, 'ghost', 1.8);
      }
      me.belief.lastSeenRival = seesRival;

      // Update visible containers' truth into bot's epistemic memory
      for (const c of this.world.containers) {
        if (!hasGridLOS(this.world, me.x, me.z, c.wx, c.wz, me.yaw)) continue;
        // If I remember an item here and it's gone when I inspect closer, mark stale!
        if (c.item) {
          me.belief.knownItems[c.item] = c.id;
          // If rival also has LOS to this container, update my 2nd-order model of rival's belief!
          if (hasGridLOS(this.world, rival.x, rival.z, c.wx, c.wz, rival.yaw)) {
            me.belief.believedRivalItems[c.item] = c.id;
          }
        }
      }
    }
  }

  dropOneItem(bot) {
    const first = bot.carrying.values().next().value;
    if (!first) return;
    bot.carrying.delete(first);
    // Bounce dropped objective onto a nearby open walkable tile!
    let tx = bot.x;
    let tz = bot.z;
    for (const [dx, dz] of shuffle(DIR4)) {
      const gx = clamp(bot.gx + dx, 1, this.world.size - 2);
      const gz = clamp(bot.gz + dz, 1, this.world.size - 2);
      if (this.world.grid[gx][gz] === 'floor') {
        const p = WorldGenerator.gridToWorld(this.world.size, gx, gz);
        tx = p.x;
        tz = p.z;
        break;
      }
    }
    const mesh = first === 'key' ? WorldGenerator.buildMiniKey() : WorldGenerator.buildMiniBriefcase();
    mesh.scale.setScalar(1.35);
    mesh.position.set(bot.x, 0.72, bot.z);
    this.worldPivot.add(mesh);
    this.droppedItems.push({
      type: first,
      x: bot.x,
      z: bot.z,
      y: 0.72,
      vx: (tx - bot.x) * 2.2,
      vy: 3.6,
      vz: (tz - bot.z) * 2.2,
      mesh,
    });
    // Both spies notice dropped loot shortly after
    for (const b of this.bots) b.belief.knownItems[first] = 'dropped';
  }

  triggerTrap(victim, container) {
    const trap = container.trap;
    container.trap = null;
    container.openAnim = 1.0;
    container.cooldown = 3.2;

    const owner = this.bots.find((b) => b.id === trap.owner);
    if (owner && owner.id !== victim.id) {
      this.trapsLanded[owner.id]++;
      this.addScore(owner.id, 1, victim.x, 1.4, victim.z);
      // Smug win-reaction if trapper has LOS or hears the nearby pop!
      const seesPop = hasGridLOS(this.world, owner.x, owner.z, victim.x, victim.z) || Math.hypot(owner.x - victim.x, owner.z - victim.z) < 6.0;
      if (seesPop && owner.mode !== 'panic' && owner.mode !== 'stunned') {
        this.setBubble(owner, 'smug', 2.0);
        owner.model.bodyPivot.position.y = 0.22;
      }
    }

    // Drop any carried objective cartoon-style!
    if (victim.carrying.size > 0) this.dropOneItem(victim);

    this.shakeAmp = 0.16;
    victim.belief.knownTraps.delete(container.id);
    this.setBubble(victim, 'shock', 1.15);

    if (trap.type === 'marshmallow') {
      this.audio.splat();
      this.fx.spawnMarshmallowBurst(container.wx, container.wz, 36);
      victim.mode = 'stunned';
      victim.modeTimer = 1.55; // 0.9s wide-eyed blinking -> 0.65s shake-off!
      victim.coating = { kind: 'marshmallow', phase: 'blink', timer: 0 };
      victim.model.marshGroup.visible = true;
      victim.model.jelloGroup.visible = false;
    } else if (trap.type === 'jello') {
      this.audio.boing();
      const isLime = Math.random() < 0.5;
      const color = isLime ? 0x84cc16 : 0xf43f5e;
      const emissive = isLime ? 0x4d7c0f : 0xbe123c;
      this.fx.spawnJelloBurst(container.wx, container.wz, isLime, 26);
      victim.mode = 'stunned';
      victim.modeTimer = 1.55;
      victim.coating = { kind: 'jello', phase: 'blink', timer: 0, isLime };
      victim.model.jelloMat.color.setHex(color);
      victim.model.jelloMat.emissive.setHex(emissive);
      victim.model.jelloGroup.visible = true;
      victim.model.marshGroup.visible = false;
    } else {
      // CHICKEN STAMPEDE!!
      this.audio.squawk();
      this.fx.spawnChickenStampede(container.wx, container.wz, victim.id, 4);
      victim.mode = 'panic';
      victim.modeTimer = 5.4;
      victim.path = [];
      victim.pathGoalKey = '';
      this.setBubble(victim, 'shock', 1.4);
    }
  }

  openContainer(bot, c) {
    c.openAnim = 1.0;
    c.cooldown = 1.8;
    const expectedItem = ['key', 'briefcase'].find((k) => bot.belief.knownItems[k] === c.id);

    // 1. Trigger armed trap!
    if (c.trap) {
      this.triggerTrap(bot, c);
      return;
    }

    // 2. Collect real objective!
    if (c.item) {
      const got = c.item;
      c.item = null;
      bot.carrying.add(got);
      this.audio.pickup();
      bot.belief.knownItems[got] = null;
      this.setBubble(bot, bot.carrying.size === 2 ? 'portal' : got === 'key' ? 'briefcase' : 'key', 1.9);
      return;
    }

    // 3. Stale-belief blunder! Expected item isn't there -> amber '?' pause!
    if (expectedItem) {
      bot.belief.knownItems[expectedItem] = null;
      bot.mode = 'confused';
      bot.modeTimer = 0.72;
      this.setBubble(bot, 'question', 1.15);
      return;
    }

    bot.belief.visitedEmpty.add(c.id);
    if (bot.belief.visitedEmpty.size >= this.world.containers.length - 1) {
      bot.belief.visitedEmpty.clear();
    }
  }

  updateBot(bot, dt) {
    const rival = this.bots.find((b) => b.id !== bot.id);
    bot.trapCooldown = Math.max(0, bot.trapCooldown - dt);
    bot.baitCooldown = Math.max(0, bot.baitCooldown - dt);
    if (bot.bubble) {
      bot.bubble.timer -= dt;
      if (bot.bubble.timer <= 0) bot.bubble = null;
    }

    // Collect any nearby dropped objective automatically
    for (let i = this.droppedItems.length - 1; i >= 0; i--) {
      const d = this.droppedItems[i];
      if (d.y < 0.45 && Math.hypot(bot.x - d.x, bot.z - d.z) < 0.65 && bot.mode !== 'stunned') {
        bot.carrying.add(d.type);
        this.audio.pickup();
        this.addScore(bot.id, 1, d.x, 1.15, d.z);
        this.worldPivot.remove(d.mesh);
        disposeObject3D(d.mesh);
        this.droppedItems.splice(i, 1);
        for (const b of this.bots) {
          if (b.belief.knownItems[d.type] === 'dropped') b.belief.knownItems[d.type] = null;
        }
        this.setBubble(bot, bot.carrying.size === 2 ? 'portal' : 'key', 1.6);
      }
    }

    // Handle stunned (coated in marshmallow / wobbly jello!)
    if (bot.mode === 'stunned') {
      bot.modeTimer -= dt;
      if (bot.coating) {
        bot.coating.timer += dt;
        if (bot.coating.phase === 'blink' && bot.coating.timer >= 0.90) {
          bot.coating.phase = 'shake';
          this.audio.pop();
          this.fx.spawnFlingOff(bot.x, bot.z, bot.coating.kind, bot.coating.isLime);
        }
      }
      if (bot.modeTimer <= 0) {
        bot.coating = null;
        bot.model.marshGroup.visible = false;
        bot.model.jelloGroup.visible = false;
        bot.mode = 'explore';
        bot.path = [];
      }
      return;
    }

    // Handle confused '?' pause (turn head left/right)
    if (bot.mode === 'confused') {
      bot.modeTimer -= dt;
      bot.headYaw = Math.sin(bot.modeTimer * 16) * 0.72;
      if (bot.modeTimer <= 0) {
        bot.headYaw = 0;
        bot.mode = 'explore';
        bot.path = [];
      }
      return;
    }

    // Handle brief rig/bait dwell
    if (bot.mode === 'rig') {
      bot.modeTimer -= dt;
      const c = this.world.containers[bot.targetContainerId];
      if (bot.modeTimer <= 0 && c) {
        if (!c.trap && c.cooldown <= 0) {
          // Pick trap variety cycling smoothly for maximum slapstick variety!
          const tType = CONFIG.trapTypes[(this.roundIndex + c.id + Math.floor(Math.random() * 3)) % CONFIG.trapTypes.length];
          c.trap = { type: tType, owner: bot.id, armedAt: this.elapsed };
          bot.belief.knownTraps.add(c.id);
          bot.trapCooldown = 6.2 + Math.random() * 2.5;
          bot.earlyTrapDone = true;
          c.openAnim = 0.45;
          this.audio.plant();
          // Show sparing 2nd-order nested bubble if we think rival thinks an item is here!
          const believedItem = Object.entries(bot.belief.believedRivalItems).find(([, cid]) => cid === c.id)?.[0];
          if (believedItem) {
            this.setBubble(bot, 'nested_tom', 1.85, { rivalId: rival.id, item: believedItem });
          } else {
            this.setBubble(bot, `trap_${tType}`, 1.65);
          }
        }
        bot.mode = 'explore';
        bot.targetContainerId = null;
        bot.path = [];
      }
      return;
    }

    // Handle cartoon PANIC RUN fleeing chickens!
    if (bot.mode === 'panic') {
      bot.modeTimer -= dt;
      bot.sweatTimer -= dt;
      bot.puffTimer -= dt;
      if (bot.sweatTimer <= 0) {
        bot.sweatTimer = 0.14;
        this.fx.spawnSweatDrops(bot.x, bot.z, bot.yaw);
      }
      if (bot.puffTimer <= 0) {
        bot.puffTimer = 0.16;
        this.fx.spawnFootPuff(bot.x, bot.z);
      }
      if (bot.modeTimer <= 0) {
        bot.mode = 'explore';
        bot.path = [];
        return;
      }
      // Run along open loop away from nearest chasing chicken
      if (bot.path.length === 0) {
        const ch = this.fx.chickens.find((x) => x.targetBotId === bot.id);
        let bestTile = null;
        let bestScore = -1e9;
        for (let i = 0; i < 10; i++) {
          const gx = 1 + Math.floor(Math.random() * (this.world.size - 2));
          const gz = 1 + Math.floor(Math.random() * (this.world.size - 2));
          if (this.world.grid[gx][gz] !== 'floor') continue;
          const p = WorldGenerator.gridToWorld(this.world.size, gx, gz);
          const d = ch ? Math.hypot(p.x - ch.x, p.z - ch.z) : Math.hypot(p.x - bot.x, p.z - bot.z);
          if (d > bestScore) {
            bestScore = d;
            bestTile = { gx, gz };
          }
        }
        if (bestTile) bot.path = WorldGenerator.shortestPath(this.world.size === 0 ? [] : this.world.grid, this.world.size, bot, bestTile) || [];
      }
      this.followPath(bot, CONFIG.panicSpeed, dt);
      return;
    }

    // Extraction win condition check!
    if (bot.carrying.size === 2) {
      const ext = this.world.extraction;
      if (Math.hypot(bot.x - this.world.extWorld.x, bot.z - this.world.extWorld.z) < 0.62) {
        this.finishRound(bot.id, true);
        return;
      }
      this.ensureGoalPath(bot, `ext:${ext.gx},${ext.gz}`, ext, true);
      if (!bot.bubble) this.setBubble(bot, 'portal', 1.8);
      this.followPath(bot, CONFIG.sneakSpeed * 1.12, dt);
      return;
    }

    // Choose smart ToM goal if path complete or no active goal
    if (bot.path.length === 0) {
      this.chooseNextGoal(bot, rival);
    }

    // Check arrival at target container
    if (bot.targetContainerId !== null) {
      const c = this.world.containers[bot.targetContainerId];
      if (c && Math.hypot(bot.x - c.wx, bot.z - c.wz) < 0.68) {
        if (bot.wantRig && !c.trap) {
          bot.wantRig = false;
          bot.mode = 'rig';
          bot.modeTimer = 0.65;
          bot.path = [];
          return;
        }
        if (bot.wantBait) {
          bot.wantBait = false;
          bot.baitCooldown = 11.0;
          c.openAnim = 0.4;
          bot.mode = 'confused';
          bot.modeTimer = 0.55;
          this.setBubble(bot, 'nested_tom', 1.6, { rivalId: rival.id, item: 'key' });
          bot.targetContainerId = null;
          return;
        }
        this.openContainer(bot, c);
        bot.targetContainerId = null;
        bot.path = [];
        return;
      }
    }

    const spd = bot.carrying.size > 0 || bot.wantRig ? CONFIG.sneakSpeed : CONFIG.spySpeed;
    this.followPath(bot, spd, dt);

    // Stuck recovery guard
    if (Math.hypot(bot.x - bot.lastPosX, bot.z - bot.lastPosZ) < dt * 0.2) {
      bot.stuckTimer += dt;
      if (bot.stuckTimer > 1.2) {
        bot.stuckTimer = 0;
        bot.path = [];
        bot.targetContainerId = null;
      }
    } else {
      bot.stuckTimer = 0;
    }
    bot.lastPosX = bot.x;
    bot.lastPosZ = bot.z;
  }

  chooseNextGoal(bot, rival) {
    bot.wantRig = false;
    bot.wantBait = false;
    bot.targetContainerId = null;

    // 0. Guaranteed early sabotage so first trap pops around ~8–18s!
    if (!bot.earlyTrapDone && bot.earlyTrapCandidate !== undefined && bot.trapCooldown <= 0) {
      const c = this.world.containers[bot.earlyTrapCandidate];
      if (c && !c.trap) {
        bot.wantRig = true;
        bot.targetContainerId = c.id;
        this.ensureGoalPath(bot, `rig:${c.id}`, c, false);
        this.setBubble(bot, 'trap_marshmallow', 1.5);
        return;
      }
    }

    // 1. Grab dropped objective if known
    for (const d of this.droppedItems) {
      if (bot.belief.knownItems[d.type] === 'dropped') {
        const g = WorldGenerator.worldToGrid(this.world.size, d.x, d.z);
        this.ensureGoalPath(bot, `drop:${d.type}`, g, true);
        this.setBubble(bot, d.type, 1.4);
        return;
      }
    }

    // 2. Sneak Sabotage: if rival isn't looking at me, rig a container rival likely checks!
    const rivalSeesMe = hasGridLOS(this.world, rival.x, rival.z, bot.x, bot.z, rival.yaw);
    if (!rivalSeesMe && bot.trapCooldown <= 0 && Math.random() < 0.62 * bot.tomSharpness) {
      const trapCandidates = this.world.containers.filter((c) => !c.trap && c.cooldown <= 0 && !bot.belief.knownTraps.has(c.id));
      if (trapCandidates.length) {
        // Strongly prefer containers we believe the rival thinks hold an item!
        const baited = trapCandidates.find(
          (c) => bot.belief.believedRivalItems.key === c.id || bot.belief.believedRivalItems.briefcase === c.id
        );
        const pick = baited || trapCandidates[Math.floor(Math.random() * trapCandidates.length)];
        bot.wantRig = true;
        bot.targetContainerId = pick.id;
        this.ensureGoalPath(bot, `rig:${pick.id}`, pick, false);
        return;
      }
    }

    // 3. Pursue known objective (skipping traps we KNOW about via 1st/2nd-order ToM!)
    for (const itemKey of ['key', 'briefcase']) {
      if (bot.carrying.has(itemKey)) continue;
      const cid = bot.belief.knownItems[itemKey];
      if (typeof cid === 'number') {
        const c = this.world.containers[cid];
        if (c && (!bot.belief.knownTraps.has(cid) || Math.random() > bot.tomSharpness)) {
          bot.targetContainerId = cid;
          this.ensureGoalPath(bot, `item:${cid}`, c, true);
          this.setBubble(bot, itemKey, 1.4);
          return;
        }
      }
    }

    // 4. False-Belief Baiting when in rival's LOS
    if (rivalSeesMe && bot.baitCooldown <= 0 && Math.random() < 0.45) {
      const empty = this.world.containers.find((c) => !c.trap && !c.item && !bot.belief.knownTraps.has(c.id));
      if (empty) {
        bot.wantBait = true;
        bot.targetContainerId = empty.id;
        this.ensureGoalPath(bot, `bait:${empty.id}`, empty, true);
        return;
      }
    }

    // 5. Explore unvisited safe container (skipping known traps!)
    const pool = this.world.containers.filter((c) => c.cooldown <= 0 && (!bot.belief.knownTraps.has(c.id) || Math.random() > bot.tomSharpness));
    const unvis = pool.filter((c) => !bot.belief.visitedEmpty.has(c.id));
    const chooseFrom = unvis.length ? unvis : pool.length ? pool : this.world.containers;
    const pick = chooseFrom[Math.floor(Math.random() * chooseFrom.length)];
    bot.targetContainerId = pick.id;
    this.ensureGoalPath(bot, `exp:${pick.id}`, pick, true);
    if (!bot.bubble && Math.random() < 0.55) {
      this.setBubble(bot, bot.carrying.has('key') ? 'briefcase' : 'key', 1.3);
    }
  }

  ensureGoalPath(bot, goalKey, target, avoidKnownTraps) {
    if (bot.pathGoalKey === goalKey && bot.path.length > 0) return;
    bot.pathGoalKey = goalKey;
    const avoid = avoidKnownTraps
      ? new Set(
          [...bot.belief.knownTraps]
            .map((id) => this.world.containers[id])
            .filter(Boolean)
            .map((c) => keyOf(c.gx, c.gz))
        )
      : null;
    const start = WorldGenerator.worldToGrid(this.world.size, bot.x, bot.z);
    let path = WorldGenerator.shortestPath(this.world.grid, this.world.size, start, target, avoid);
    if (!path) path = WorldGenerator.shortestPath(this.world.grid, this.world.size, start, target, null);
    bot.path = path ? path.slice(1) : [];
  }

  followPath(bot, speed, dt) {
    if (!bot.path.length) return;
    const next = bot.path[0];
    const wp = WorldGenerator.gridToWorld(this.world.size, next.gx, next.gz);
    const dx = wp.x - bot.x;
    const dz = wp.z - bot.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.12) {
      bot.gx = next.gx;
      bot.gz = next.gz;
      bot.path.shift();
      return;
    }
    const step = Math.min(dist, speed * dt);
    bot.x += (dx / dist) * step;
    bot.z += (dz / dist) * step;
    const desiredYaw = Math.atan2(dx, dz);
    bot.yaw = lerpAngle(bot.yaw, desiredYaw, Math.min(1, dt * 11));
    bot.walkPhase += dt * (bot.mode === 'panic' ? 22 : speed * 6.4);
  }

  updateBotVisuals(dt) {
    for (const bot of this.bots) {
      const m = bot.model;
      m.root.position.set(bot.x, 0, bot.z);
      m.root.rotation.y = bot.yaw;
      m.carriedBriefcase.visible = bot.carrying.has('briefcase');
      m.carriedKey.visible = bot.carrying.has('key');

      // Blinking animation
      bot.blinkTimer -= dt;
      if (bot.blinkTimer <= 0) {
        bot.blinkTimer = bot.mode === 'stunned' ? 0.36 : 2.1 + Math.random() * 2.4;
      }
      bot.blinkAmt = bot.blinkTimer < 0.11 ? Math.sin((bot.blinkTimer / 0.11) * Math.PI) : 0;
      bot.dartPhase += dt * 7;

      const moving = bot.path.length > 0 && bot.mode !== 'stunned' && bot.mode !== 'confused';

      // Default resets
      m.bodyPivot.rotation.set(0, 0, 0);
      m.bodyPivot.scale.set(1, 1, 1);
      m.bodyPivot.position.y = Math.max(0, m.bodyPivot.position.y - dt * 1.4);
      m.headPivot.rotation.set(0, bot.headYaw, 0);

      if (bot.mode === 'win') {
        const hop = Math.abs(Math.sin(this.elapsed * 7.8));
        m.bodyPivot.position.y = hop * 0.34;
        m.armR.rotation.z = -2.4 + Math.sin(this.elapsed * 14) * 0.38; // triumphant briefcase wave!
        m.armL.rotation.z = 0.6;
        m.legL.rotation.x = hop * 0.4;
        m.legR.rotation.x = -hop * 0.4;
        m.setExpression('smug');
      } else if (bot.mode === 'lose') {
        m.bodyPivot.rotation.x = 0.14;
        m.armL.rotation.z = 0.18;
        m.armR.rotation.z = -0.18;
        m.headPivot.rotation.y = Math.sin(this.elapsed * 3.5) * 0.25;
        m.setExpression('wide', bot.blinkAmt, Math.sin(bot.dartPhase));
      } else if (bot.mode === 'stunned') {
        const dart = Math.sin(bot.dartPhase * 1.3);
        m.setExpression('wide', bot.blinkAmt, dart);
        if (bot.coating?.phase === 'shake') {
          // Frantic high-frequency full-body shimmy/shudder!
          const w = Math.sin(this.elapsed * 65);
          m.bodyPivot.rotation.y = w * 0.48;
          m.bodyPivot.scale.set(1 + Math.abs(w) * 0.14, 1 - Math.abs(w) * 0.12, 1 + Math.abs(w) * 0.14);
        } else if (bot.coating?.kind === 'jello') {
          // Harmonic gelatin wobble while frozen wide-eyed!
          const j = Math.sin(this.elapsed * 18) * 0.08;
          m.jelloGroup.scale.set(1 + j, 1 - j, 1 + j);
        }
        m.armL.rotation.z = 0.9;
        m.armR.rotation.z = -0.9;
      } else if (bot.mode === 'panic') {
        // Exaggerated cartoon panic-run: forward lean, churning legs, arms flung wide & high!
        m.bodyPivot.rotation.x = 0.34;
        m.bodyPivot.position.y = Math.abs(Math.sin(bot.walkPhase)) * 0.14;
        m.legL.rotation.x = Math.sin(bot.walkPhase) * 1.05;
        m.legR.rotation.x = -Math.sin(bot.walkPhase) * 1.05;
        m.armL.rotation.z = 2.05 + Math.sin(bot.walkPhase * 1.4) * 0.26;
        m.armR.rotation.z = -2.05 - Math.sin(bot.walkPhase * 1.4) * 0.26;
        m.headPivot.rotation.z = Math.sin(bot.walkPhase * 0.9) * 0.14;
        m.setExpression('wide', bot.blinkAmt, Math.sin(bot.dartPhase));
      } else if (bot.mode === 'rig' || bot.wantRig) {
        m.bodyPivot.rotation.x = 0.16;
        m.armL.rotation.x = -0.9 + Math.sin(this.elapsed * 14) * 0.3;
        m.armR.rotation.x = -0.9 - Math.sin(this.elapsed * 14) * 0.3;
        m.setExpression('sneaky');
      } else if (moving) {
        const s = Math.sin(bot.walkPhase);
        m.bodyPivot.position.y = Math.abs(s) * 0.08;
        m.bodyPivot.rotation.x = bot.carrying.size > 0 ? 0.14 : 0.06;
        m.legL.rotation.x = s * 0.65;
        m.legR.rotation.x = -s * 0.65;
        m.armL.rotation.x = -s * 0.55;
        m.armR.rotation.x = s * 0.55;
        m.armL.rotation.z = 0.12;
        m.armR.rotation.z = -0.12;
        m.headPivot.rotation.y = Math.sin(this.elapsed * 2.1 + bot.walkPhase * 0.2) * 0.2;
        m.setExpression(bot.carrying.size > 0 ? 'sneaky' : 'normal', bot.blinkAmt);
      } else {
        m.legL.rotation.x = 0;
        m.legR.rotation.x = 0;
        m.armL.rotation.z = 0.1;
        m.armR.rotation.z = -0.1;
        m.setExpression(bot.mode === 'confused' ? 'wide' : 'normal', bot.blinkAmt, Math.sin(this.elapsed * 6));
      }
    }
  }

  render() {
    // Locked isometric camera: ~35.264° elevation, 45° azimuth + subtle micro-shake on traps
    const dist = 24;
    const elev = Math.atan(1 / Math.SQRT2);
    const azim = Math.PI / 4;
    const sx = (Math.random() - 0.5) * this.shakeAmp;
    const sy = (Math.random() - 0.5) * this.shakeAmp;

    this.camera.position.set(
      this.baseTarget.x + Math.cos(elev) * Math.sin(azim) * dist + sx,
      this.baseTarget.y + Math.sin(elev) * dist + sy,
      this.baseTarget.z + Math.cos(elev) * Math.cos(azim) * dist
    );
    this.camera.lookAt(this.baseTarget.x + sx * 0.4, this.baseTarget.y + sy * 0.4, this.baseTarget.z);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.hide();
    this.clearCurrentWorld();
    this.fx.dispose();
    this.audio.dispose();
    this.bubbles.clear();
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    this.renderer.dispose();
    this.stage.remove();
  }
}
