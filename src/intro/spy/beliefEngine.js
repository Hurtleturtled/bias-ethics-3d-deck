import { CONFIG } from './config.js';

/**
 * 3D Multi-Floor Line-of-Sight & Honest 1st-/2nd-Order BeliefEngine.
 * Railings, low furniture, velvet ropes, and open vertical voids between
 * the Ground Floor and Upper Mezzanine are SIGHTLINE-PERMEABLE — allowing
 * spies on the balcony to spy directly on the rival rigging stairs or chests below!
 */
export function has3DLOS(world, ax, ay, az, bx, by, bz, yawA = null) {
  const dx = bx - ax;
  const dy = by - ay;
  const dz = bz - az;
  const dist = Math.hypot(dx, dy, dz);
  if (dist > CONFIG.visionRange) return false;

  if (yawA !== null && dist > 0.7) {
    const hDist = Math.hypot(dx, dz) || 1;
    const fx = Math.sin(yawA);
    const fz = Math.cos(yawA);
    if ((dx * fx + dz * fz) / hDist < CONFIG.visionHalfAngleCos) return false;
  }

  // Only ground interior full walls & CLOSED doors block sightlines!
  const steps = Math.ceil(dist * 3.5);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = ax + dx * t;
    const y = ay + dy * t;
    const z = az + dz * t;
    const g = world.w2g(x, z);
    if (y < 1.55 && world.nav[0][g.gx][g.gz] === 'wall') return false;
    if (y >= CONFIG.upperFloorY && y < CONFIG.upperFloorY + 1.55 && world.nav[1][g.gx][g.gz] === 'wall') return false;
    for (const d of world.doors) {
      if (!d.open && Math.abs(y - d.wy) < 1.4 && g.gx === d.gx && g.gz === d.gz) return false;
    }
  }
  return true;
}

export function createBeliefState() {
  return {
    knownItems: { key: null, briefcase: null }, // containerId | 'dropped' | null
    knownDoorKeys: new Set(), // 'crimson'
    knownDoorStates: new Map(), // doorId -> open boolean
    knownTraps: new Set(), // containerIds OR stairIds OR peelIds witnessed or planted!
    rivalGhost: null, // { floor, gx, gz, x, y, z, time }
    believedRivalItems: { key: null, briefcase: null }, // 2nd-order ToM!
    visitedEmpty: new Set(),
    lastSeenRival: false,
  };
}
