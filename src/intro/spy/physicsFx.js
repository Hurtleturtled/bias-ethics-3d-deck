import * as THREE from 'three';
import { CONFIG, disposeHierarchy } from './config.js';
import { buildCartoonChicken, buildBananaPeelMesh } from './modelFactory.js';

/**
 * Deterministic 3D Kinematics & Surface-Collision Physics Engine.
 * Supports:
 *   1. Directional Marshmallow Blast (60 puffs sticking flattened along exact hit normals!)
 *   2. Liquid-Physics Jello Tsunami (45 cohesive SPH-inspired blobs cascading down stairs!)
 *   3. Stair-Tumble Sparks / Dust / Impact Puffs
 *   4. Persistent Banana Peels (flip backward when stepped on!)
 *   5. Chicken Stampede (5 plump googly-eyed chickens hopping up/down stairs!)
 *   6. Emoji-like blue teardrop sweat droplets & trailing foot puffs
 */
const UP = new THREE.Vector3(0, 1, 0);

export class PhysicsFX {
  constructor(fxRoot, shaders) {
    this.fxRoot = fxRoot;
    this.shaders = shaders;
    this.particles = [];
    this.stuckDecals = []; // persistent marshmallow splats & jello puddles!
    this.peels = []; // { id, owner, floor, gx, gz, x, y, z, mesh, flipping, flipVy, life }
    this.chickens = [];
    this.tmpNormal = new THREE.Vector3();
    this.tmpQuat = new THREE.Quaternion();

    this.shared = {
      sphere: new THREE.SphereGeometry(0.095, 8, 7),
      blob: new THREE.SphereGeometry(0.115, 9, 7),
      feather: new THREE.BoxGeometry(0.13, 0.015, 0.065),
      drop: new THREE.ConeGeometry(0.038, 0.10, 7),
      puff: new THREE.SphereGeometry(0.095, 7, 6),
      marshWhite: new THREE.MeshStandardMaterial({ color: 0xe5e0d7, roughness: 0.54, metalness: 0.02 }),
      marshCream: new THREE.MeshStandardMaterial({ color: 0xecd8df, roughness: 0.54, metalness: 0.02 }),
      featherMat: new THREE.MeshStandardMaterial({ color: 0xf8f5ee, roughness: 0.9 }),
      sweatMat: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
      puffMat: new THREE.MeshBasicMaterial({ color: 0xe5e7eb, transparent: true, opacity: 0.56 }),
      jelloLime: new THREE.MeshPhysicalMaterial({ color: 0x84cc16, emissive: 0x4d7c0f, emissiveIntensity: 0.25, roughness: 0.09, transparent: true, opacity: 0.84 }),
      jelloCherry: new THREE.MeshPhysicalMaterial({ color: 0xf43f5e, emissive: 0xbe123c, emissiveIntensity: 0.25, roughness: 0.09, transparent: true, opacity: 0.84 }),
      jelloBerry: new THREE.MeshPhysicalMaterial({ color: 0xa855f7, emissive: 0x6b21a8, emissiveIntensity: 0.25, roughness: 0.09, transparent: true, opacity: 0.84 }),
    };
    for (const k of Object.keys(this.shared)) {
      const o = this.shared[k];
      o.userData = o.userData || {};
      if (o.isBufferGeometry) o.userData.sharedGeo = true;
      else o.userData.sharedMat = true;
    }
  }

  /** Directional pressurized marshmallow cone sticking flattened to struck walls/floors/furniture! */
  spawnMarshmallowBlast(ox, oy, oz, dirX, dirZ, count = 60) {
    const baseYaw = Math.atan2(dirX, dirZ);
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.shared.sphere, i % 4 === 0 ? this.shared.marshCream : this.shared.marshWhite);
      mesh.userData.sharedGeo = true; mesh.userData.sharedMat = true;
      const spreadYaw = baseYaw + (Math.random() - 0.5) * 1.45;
      const spd = 2.0 + Math.random() * 4.4;
      const s = 0.72 + Math.random() * 1.15;
      mesh.scale.setScalar(s);
      mesh.position.set(ox, oy + 0.48, oz);
      mesh.castShadow = true;
      this.fxRoot.add(mesh);
      this.particles.push({
        mesh,
        vx: Math.sin(spreadYaw) * spd,
        vy: 1.0 + Math.random() * 2.8,
        vz: Math.cos(spreadYaw) * spd,
        gravity: 9.2,
        baseScale: s,
        kind: 'marsh',
        life: 0,
        maxLife: 4.5,
      });
    }
  }

  /** Cohesive soft-liquid jello tsunami wave! */
  spawnJelloTsunami(ox, oy, oz, dirX, dirZ, flavor = 'lime', count = 46) {
    const mat = flavor === 'cherry' ? this.shared.jelloCherry : flavor === 'berry' ? this.shared.jelloBerry : this.shared.jelloLime;
    const baseYaw = Math.atan2(dirX, dirZ);
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.shared.blob, mat);
      mesh.userData.sharedGeo = true; mesh.userData.sharedMat = true;
      const ang = baseYaw + (Math.random() - 0.5) * 1.7;
      const spd = 1.6 + Math.random() * 3.1;
      const s = 0.85 + Math.random() * 1.15;
      mesh.scale.setScalar(s);
      mesh.position.set(ox, oy + 0.48, oz);
      mesh.castShadow = true;
      this.fxRoot.add(mesh);
      this.particles.push({
        mesh,
        vx: Math.sin(ang) * spd,
        vy: 1.8 + Math.random() * 2.5,
        vz: Math.cos(ang) * spd,
        gravity: 10.6,
        baseScale: s,
        kind: 'jello',
        flavor,
        life: 0,
        maxLife: 16.0,
        slick: true,
      });
    }
  }

  spawnFlingOff(x, y, z, kind, flavor = 'lime') {
    const mat =
      kind === 'jello'
        ? flavor === 'cherry' ? this.shared.jelloCherry : flavor === 'berry' ? this.shared.jelloBerry : this.shared.jelloLime
        : this.shared.marshWhite;
    for (let i = 0; i < 14; i++) {
      const mesh = new THREE.Mesh(kind === 'jello' ? this.shared.blob : this.shared.sphere, mat);
      mesh.userData.sharedGeo = true; mesh.userData.sharedMat = true;
      const a = (i / 14) * Math.PI * 2 + Math.random() * 0.35;
      mesh.position.set(x, y + 0.72, z);
      this.fxRoot.add(mesh);
      this.particles.push({
        mesh,
        vx: Math.cos(a) * (1.8 + Math.random() * 1.4),
        vy: 1.8 + Math.random() * 1.7,
        vz: Math.sin(a) * (1.8 + Math.random() * 1.4),
        gravity: 10.0,
        baseScale: 0.72,
        kind: kind === 'jello' ? 'jello' : 'marsh',
        life: 0,
        maxLife: 5.0,
      });
    }
  }

  spawnBananaPeel(owner, floor, gx, gz, x, y, z) {
    const mesh = buildBananaPeelMesh();
    mesh.position.set(x, y + 0.02, z);
    mesh.rotation.y = Math.random() * Math.PI * 2;
    this.fxRoot.add(mesh);
    this.peels.push({
      id: `peel_${Math.random().toString(36).slice(2, 8)}`,
      owner, floor, gx, gz, x, y, z, mesh,
      flipping: false, flipVy: 0, life: 0, active: true,
    });
  }

  spawnFeathers(x, y, z, count = 20) {
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.shared.feather, this.shared.featherMat);
      mesh.userData.sharedGeo = true; mesh.userData.sharedMat = true;
      const a = Math.random() * Math.PI * 2;
      const spd = 0.8 + Math.random() * 2.0;
      mesh.position.set(x, y, z);
      this.fxRoot.add(mesh);
      this.particles.push({
        mesh,
        vx: Math.cos(a) * spd,
        vy: 1.5 + Math.random() * 2.0,
        vz: Math.sin(a) * spd,
        gravity: 2.0,
        baseScale: 1,
        kind: 'feather',
        life: 0,
        maxLife: 2.1 + Math.random() * 1.2,
      });
    }
  }

  spawnSweatDrops(x, y, z, yaw) {
    for (const side of [-1, 1]) {
      const mesh = new THREE.Mesh(this.shared.drop, this.shared.sweatMat);
      mesh.userData.sharedGeo = true; mesh.userData.sharedMat = true;
      const rx = Math.cos(yaw) * side;
      const rz = -Math.sin(yaw) * side;
      mesh.position.set(x + rx * 0.25, y + 1.02, z + rz * 0.25);
      mesh.rotation.z = side * -1.1;
      this.fxRoot.add(mesh);
      this.particles.push({
        mesh,
        vx: rx * (1.25 + Math.random() * 0.45),
        vy: 1.65 + Math.random() * 0.45,
        vz: rz * (1.25 + Math.random() * 0.45),
        gravity: 8.8,
        baseScale: 1,
        kind: 'sweat',
        life: 0,
        maxLife: 0.5,
      });
    }
  }

  spawnDustPuff(x, y, z, count = 1) {
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.shared.puff, this.shared.puffMat);
      mesh.userData.sharedGeo = true; mesh.userData.sharedMat = true;
      mesh.position.set(x + (Math.random() - 0.5) * 0.25, y + 0.08, z + (Math.random() - 0.5) * 0.25);
      mesh.scale.setScalar(0.55);
      this.fxRoot.add(mesh);
      this.particles.push({
        mesh,
        vx: (Math.random() - 0.5) * 0.9,
        vy: 0.65 + Math.random() * 0.45,
        vz: (Math.random() - 0.5) * 0.9,
        gravity: 0,
        baseScale: 1.0,
        kind: 'puff',
        life: 0,
        maxLife: 0.52,
      });
    }
  }

  spawnChickenStampede(x, y, z, targetBotId, count = 5) {
    this.spawnFeathers(x, y + 0.65, z, 24);
    for (let i = 0; i < count; i++) {
      const ch = buildCartoonChicken();
      const ang = (i / count) * Math.PI * 2;
      ch.group.position.set(x + Math.cos(ang) * 0.28, y + 0.2, z + Math.sin(ang) * 0.28);
      this.fxRoot.add(ch.group);
      this.chickens.push({
        ...ch,
        targetBotId,
        x: ch.group.position.x,
        y: y + 0.2,
        z: ch.group.position.z,
        life: 0,
        maxLife: 5.8 + Math.random() * 0.8,
        phase: Math.random() * Math.PI * 2,
        peckCd: 0.7,
        fleeing: false,
        fleeAng: ang,
      });
    }
  }

  /** Test particle point against world AABBs to return exact contact normal for marshmallow splats! */
  checkColliderHit(x, y, z, colliders) {
    for (const c of colliders) {
      if (x >= c.minX && x <= c.maxX && y >= c.minY && y <= c.maxY && z >= c.minZ && z <= c.maxZ) {
        const dx1 = Math.abs(x - c.minX), dx2 = Math.abs(c.maxX - x);
        const dy1 = Math.abs(y - c.minY), dy2 = Math.abs(c.maxY - y);
        const dz1 = Math.abs(z - c.minZ), dz2 = Math.abs(c.maxZ - z);
        const m = Math.min(dx1, dx2, dy1, dy2, dz1, dz2);
        if (m === dy2) return { nx: 0, ny: 1, nz: 0, py: c.maxY };
        if (m === dy1) return { nx: 0, ny: -1, nz: 0, py: c.minY };
        if (m === dx1) return { nx: -1, ny: 0, nz: 0, px: c.minX };
        if (m === dx2) return { nx: 1, ny: 0, nz: 0, px: c.maxX };
        if (m === dz1) return { nx: 0, ny: 0, nz: -1, pz: c.minZ };
        return { nx: 0, ny: 0, nz: 1, pz: c.maxZ };
      }
    }
    return null;
  }

  update(dt, bots, world, elapsed, onChickenCatch) {
    // 1. Projectiles, Cohesive Jello Wave, Feathers, Sweat & Dust
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;

      if (p.kind === 'feather') {
        if (p.life >= p.maxLife) { this.fxRoot.remove(p.mesh); this.particles.splice(i, 1); continue; }
        p.vy -= p.gravity * dt;
        p.vx *= 0.96; p.vz *= 0.96;
        p.mesh.position.x += p.vx * dt + Math.sin(p.life * 8) * 0.015;
        p.mesh.position.y = Math.max(0.03, p.mesh.position.y + p.vy * dt);
        p.mesh.position.z += p.vz * dt;
        p.mesh.rotation.x += dt * 4; p.mesh.rotation.z += dt * 3;
      } else if (p.kind === 'puff') {
        if (p.life >= p.maxLife) { this.fxRoot.remove(p.mesh); this.particles.splice(i, 1); continue; }
        const r = p.life / p.maxLife;
        p.mesh.position.x += p.vx * dt; p.mesh.position.y += p.vy * dt; p.mesh.position.z += p.vz * dt;
        p.mesh.scale.setScalar(p.baseScale * (0.55 + r * 0.9) * (1 - r * 0.6));
      } else if (p.kind === 'sweat') {
        if (p.life >= p.maxLife) { this.fxRoot.remove(p.mesh); this.particles.splice(i, 1); continue; }
        p.vy -= p.gravity * dt;
        p.mesh.position.x += p.vx * dt; p.mesh.position.y += p.vy * dt; p.mesh.position.z += p.vz * dt;
        p.mesh.scale.setScalar(1 - (p.life / p.maxLife) * 0.65);
      } else if (p.kind === 'marsh') {
        p.vy -= p.gravity * dt;
        const bound = world.size * 0.47;
        let nx = p.mesh.position.x + p.vx * dt;
        const ny = p.mesh.position.y + p.vy * dt;
        let nz = p.mesh.position.z + p.vz * dt;
        if (Math.abs(nx) > bound) { nx = Math.sign(nx) * bound; p.vx *= -0.45; }
        if (Math.abs(nz) > bound) { nz = Math.sign(nz) * bound; p.vz *= -0.45; }
        const hit = this.checkColliderHit(nx, ny, nz, world.colliders);
        if (hit || ny <= 0.04) {
          // Flatten/squash along the struck surface's EXACT contact normal & stick persistently!
          const normal = hit ? this.tmpNormal.set(hit.nx, hit.ny, hit.nz) : this.tmpNormal.set(0, 1, 0);
          p.mesh.position.set(hit?.px ?? nx, hit?.py ?? Math.max(0.04, ny), hit?.pz ?? nz);
          this.tmpQuat.setFromUnitVectors(UP, normal);
          p.mesh.quaternion.copy(this.tmpQuat);
          p.mesh.scale.set(p.baseScale * 1.45, p.baseScale * 0.36, p.baseScale * 1.45);
          this.stuckDecals.push({ mesh: p.mesh, sagRate: hit && Math.abs(hit.ny) < 0.2 ? 0.015 : 0 });
          this.particles.splice(i, 1);
          // Cap total decals so 60 FPS stays silky smooth even on long presentations
          if (this.stuckDecals.length > 180) {
            const old = this.stuckDecals.shift();
            this.fxRoot.remove(old.mesh);
          }
          continue;
        }
        p.mesh.position.set(nx, ny, nz);
        if (p.life >= p.maxLife) { this.fxRoot.remove(p.mesh); this.particles.splice(i, 1); }
      } else if (p.kind === 'jello') {
        // Cohesive liquid-blob wobble + floor/stair bounce + spread into trembling puddles!
        p.vy -= p.gravity * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        const hit = this.checkColliderHit(p.mesh.position.x, p.mesh.position.y, p.mesh.position.z, world.colliders);
        if (hit && hit.ny > 0.5) {
          p.mesh.position.y = hit.py + 0.06;
          if (Math.abs(p.vy) > 0.8) {
            p.vy = -p.vy * 0.42;
            p.vx *= 0.68; p.vz *= 0.68;
          } else {
            p.vy = 0; p.vx *= 0.88; p.vz *= 0.88;
          }
        } else if (p.mesh.position.y < 0.06) {
          p.mesh.position.y = 0.06;
          p.vy = Math.abs(p.vy) > 0.8 ? -p.vy * 0.4 : 0;
          p.vx *= 0.82; p.vz *= 0.82;
        }
        // Subtle trembling gelatin squash/stretch!
        const w = 1 + Math.sin(elapsed * 12 + p.baseScale * 5) * 0.12;
        if (p.vy === 0) {
          p.mesh.scale.set(p.baseScale * 1.45 * w, p.baseScale * 0.34 / w, p.baseScale * 1.45 * w);
        } else {
          p.mesh.scale.set(p.baseScale * 0.9, p.baseScale * 1.15, p.baseScale * 0.9);
        }
        if (p.life > p.maxLife - 1.2) {
          p.mesh.scale.multiplyScalar(Math.max(0.01, (p.maxLife - p.life) / 1.2));
        }
        if (p.life >= p.maxLife) { this.fxRoot.remove(p.mesh); this.particles.splice(i, 1); }
      }
    }

    // Gentle sag on wall-stuck marshmallow puffs
    for (const d of this.stuckDecals) {
      if (d.sagRate > 0 && d.mesh.position.y > 0.15) {
        d.mesh.position.y -= d.sagRate * dt;
      }
    }

    // 2. Banana peels flipping animation
    for (let i = this.peels.length - 1; i >= 0; i--) {
      const bp = this.peels[i];
      if (bp.flipping) {
        bp.life += dt;
        bp.flipVy -= 10.2 * dt;
        bp.mesh.position.y += bp.flipVy * dt;
        bp.mesh.rotation.x += dt * 13;
        bp.mesh.rotation.z += dt * 8;
        if (bp.life > 1.0) {
          this.fxRoot.remove(bp.mesh);
          disposeHierarchy(bp.mesh);
          this.peels.splice(i, 1);
        }
      }
    }

    // 3. Chasing plump googly-eyed chickens (follow victim across elevation too!)
    for (let i = this.chickens.length - 1; i >= 0; i--) {
      const ch = this.chickens[i];
      ch.life += dt;
      ch.phase += dt * 20;
      ch.peckCd = Math.max(0, ch.peckCd - dt);
      const flap = Math.sin(ch.phase) * 0.82;
      ch.wingL.rotation.z = flap;
      ch.wingR.rotation.z = -flap;
      ch.footL.position.z = Math.sin(ch.phase * 1.1) * 0.06;
      ch.footR.position.z = -Math.sin(ch.phase * 1.1) * 0.06;

      if (ch.life > ch.maxLife) {
        this.spawnFeathers(ch.x, ch.y + 0.3, ch.z, 8);
        this.fxRoot.remove(ch.group);
        disposeHierarchy(ch.group);
        this.chickens.splice(i, 1);
        continue;
      }
      if (ch.life > ch.maxLife - 0.9) ch.fleeing = true;

      const target = bots.find((b) => b.id === ch.targetBotId);
      let dx = Math.cos(ch.fleeAng), dz = Math.sin(ch.fleeAng), targetY = ch.y;
      if (target && !ch.fleeing) {
        dx = target.x - ch.x;
        dz = target.z - ch.z;
        targetY = target.y;
        const dist = Math.hypot(dx, dz) || 1;
        dx = dx / dist + Math.cos(ch.phase * 0.08 + i * 1.4) * 0.22;
        dz = dz / dist + Math.sin(ch.phase * 0.08 + i * 1.4) * 0.22;
        if (dist < 0.58 && Math.abs(target.y - ch.y) < 0.9 && ch.peckCd <= 0) {
          ch.peckCd = 1.45;
          this.spawnFeathers(target.x, target.y + 0.55, target.z, 8);
          onChickenCatch(target);
        }
      }
      const len = Math.hypot(dx, dz) || 1;
      const spd = ch.fleeing ? CONFIG.chickenSpeed * 1.5 : CONFIG.chickenSpeed;
      ch.x += (dx / len) * spd * dt;
      ch.z += (dz / len) * spd * dt;
      ch.y = ch.fleeing ? ch.y + 2.2 * dt : THREE.MathUtils.lerp(ch.y, targetY, dt * 4.5);
      ch.group.position.set(ch.x, ch.y + (ch.fleeing ? 0 : Math.abs(Math.sin(ch.phase * 0.65)) * 0.16), ch.z);
      ch.group.rotation.y = Math.atan2(dx, dz);
      if (Math.random() < dt * 2.2) this.spawnFeathers(ch.x, ch.y + 0.25, ch.z, 1);
    }
  }

  clear() {
    for (const p of this.particles) this.fxRoot.remove(p.mesh);
    this.particles = [];
    for (const d of this.stuckDecals) this.fxRoot.remove(d.mesh);
    this.stuckDecals = [];
    for (const bp of this.peels) { this.fxRoot.remove(bp.mesh); disposeHierarchy(bp.mesh); }
    this.peels = [];
    for (const ch of this.chickens) { this.fxRoot.remove(ch.group); disposeHierarchy(ch.group); }
    this.chickens = [];
  }

  dispose() {
    this.clear();
    for (const k of Object.keys(this.shared)) {
      this.shared[k].dispose?.();
    }
  }
}
