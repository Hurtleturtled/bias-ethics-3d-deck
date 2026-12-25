import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { CONFIG, DIR4, tileKey, clamp } from './config.js';
import { buildKeyMesh, buildBriefcaseMesh } from './modelFactory.js';

/**
 * Multi-Level Cutaway Diorama WorldBuilder.
 *
 * Every diorama is mounted on a thick dark-walnut & earth-strata architectural plinth
 * with exposed brass basement pipes, corner brackets, recessed foundation arches,
 * Ground Floor (y = 0) + Upper Mezzanine/Balcony (y = CONFIG.upperFloorY),
 * full multi-tread staircase(s), hinged doors + color-coded locked door(s),
 * instanced clutter (hundreds of books / foliage tufts), miniature oil paintings,
 * practical local lights, volumetric god-rays, ambient motes/rain, and exact
 * surface colliders for the marshmallow/jello/oil/stair-tumble physics engine.
 */
const SIZE = 9; // Crisp 9x9 ground footprint — huge multi-level presence in 1280x712!
const UPPER_Y = CONFIG.upperFloorY;

function g2w(gx, gz) {
  const half = (SIZE - 1) * 0.5;
  return { x: (gx - half) * CONFIG.tileSize, z: (gz - half) * CONFIG.tileSize };
}

function w2g(x, z) {
  const half = (SIZE - 1) * 0.5;
  return {
    gx: clamp(Math.round(x / CONFIG.tileSize + half), 0, SIZE - 1),
    gz: clamp(Math.round(z / CONFIG.tileSize + half), 0, SIZE - 1),
  };
}

function matPBR(texSet, opts = {}) {
  return new THREE.MeshStandardMaterial({
    map: texSet?.map || null,
    normalMap: texSet?.normalMap || null,
    roughnessMap: texSet?.roughnessMap || null,
    roughness: opts.roughness ?? 0.78,
    metalness: opts.metalness ?? 0.06,
    color: opts.color ?? 0xffffff,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: !!opts.transparent,
    opacity: opts.opacity ?? 1,
  });
}

// Theme visual presets
const THEME_META = {
  manor: {
    floorTex: 'herringboneOak',
    upperFloorTex: 'herringboneOak',
    wallTex: 'wallpaperStripe',
    wallTrim: 0x3f2a1d,
    keyLightCol: 0xffe4b8,
    keyLightInt: 1.85,
    hemiSky: 0x9ab3d8,
    hemiGround: 0x3b2a1e,
    hemiInt: 0.72,
    rayCol: 0xffe6a8,
    rayOpacity: 0.08,
    moteCol: 0xffd580,
    hasRain: false,
    accentLight: 0xff9b42,
  },
  conservatory: {
    floorTex: 'mossFlagstone',
    upperFloorTex: 'iron',
    wallTex: 'brickAged',
    wallTrim: 0x2c3833,
    keyLightCol: 0xcbe4ff,
    keyLightInt: 1.65,
    hemiSky: 0x93c5fd,
    hemiGround: 0x2f3c2d,
    hemiInt: 0.82,
    rayCol: 0xcbe4ff,
    rayOpacity: 0.09,
    moteCol: 0xd9f99d,
    hasRain: false,
    accentLight: 0xfde68a,
  },
  museum: {
    floorTex: 'terrazzoMarble',
    upperFloorTex: 'terrazzoMarble',
    wallTex: 'wainscot',
    wallTrim: 0x5c6870,
    keyLightCol: 0xf4eee0,
    keyLightInt: 1.32,
    hemiSky: 0xc2d4ea,
    hemiGround: 0x3b4446,
    hemiInt: 0.62,
    rayCol: 0xfff0cc,
    rayOpacity: 0.055,
    moteCol: 0xdbeafe,
    hasRain: false,
    accentLight: 0x38bdf8,
  },
  observatory: {
    floorTex: 'archiveStone',
    upperFloorTex: 'mahogany',
    wallTex: 'brickAged',
    wallTrim: 0x4f3020,
    keyLightCol: 0xffdfb0,
    keyLightInt: 1.75,
    hemiSky: 0x93b4e0,
    hemiGround: 0x3a261a,
    hemiInt: 0.72,
    rayCol: 0xffc978,
    rayOpacity: 0.095,
    moteCol: 0xfde047,
    hasRain: false,
    accentLight: 0x60a5fa,
  },
  speakeasy: {
    floorTex: 'cobbleWet',
    upperFloorTex: 'mahogany',
    wallTex: 'brickAged',
    wallTrim: 0x2f2f38,
    keyLightCol: 0xbfd4f8,
    keyLightInt: 1.35,
    hemiSky: 0x647ea8,
    hemiGround: 0x2a1f2d,
    hemiInt: 0.68,
    rayCol: 0x93c5fd,
    rayOpacity: 0.065,
    moteCol: 0xf472b6,
    hasRain: true,
    accentLight: 0xf43f5e,
  },
};

export class WorldBuilder {
  static build(theme, textures, shaders) {
    const meta = THEME_META[theme] || THEME_META.manor;
    const root = new THREE.Group();
    const animatedProps = [];
    const colliders = []; // { minX, maxX, minY, maxY, minZ, maxZ, kind }
    const doors = [];
    const containers = [];
    const keyPickups = []; // { id, colorName: 'crimson'|'sapphire', floor, gx, gz, wx, wy, wz, mesh, taken }
    const puddles = []; // oil slicks & banana peels live in PhysicsFX, world stores stair list

    const pushCollider = (cx, cy, cz, sx, sy, sz, kind = 'solid') => {
      colliders.push({
        minX: cx - sx * 0.5, maxX: cx + sx * 0.5,
        minY: cy - sy * 0.5, maxY: cy + sy * 0.5,
        minZ: cz - sz * 0.5, maxZ: cz + sz * 0.5,
        kind,
      });
    };

    // ── Navigation Grid (Two Floors: 0 = Ground, 1 = Upper Mezzanine) ──
    // Floor 0 is 9x9; Floor 1 occupies the iconic cutaway L-shaped rear mezzanine (gz <= 2 or gx <= 2, avoiding front-right sightline blocking!)
    const nav = [
      Array.from({ length: SIZE }, () => Array(SIZE).fill('floor')),
      Array.from({ length: SIZE }, () => Array(SIZE).fill('void')),
    ];
    for (let gx = 0; gx < SIZE; gx++) {
      for (let gz = 0; gz < SIZE; gz++) {
        // Rear mezzanine strip along gz in [0..2] for wide architectural drama
        if (gz <= 2 && gx >= 0 && gx <= SIZE - 1) nav[1][gx][gz] = 'floor';
        // Left wing mezzanine balcony (gx in [0..2], gz in [3..5])
        if (gx <= 2 && gz >= 3 && gz <= 5) nav[1][gx][gz] = 'floor';
      }
    }

    // Main architectural staircase connecting Ground (0, 6, 3) <-> Upper (1, 6, 2)
    // Plus secondary flanking staircase Ground (0, 3, 5) <-> Upper (1, 2, 5) for true looping!
    const stairs = [
      {
        id: 'main_stair',
        bottom: { floor: 0, gx: 6, gz: 4 },
        top: { floor: 1, gx: 6, gz: 2 },
        axis: 'z',
        dir: -1,
        oiled: false,
        oilMesh: null,
        oilOwner: null,
      },
      {
        id: 'side_stair',
        bottom: { floor: 0, gx: 3, gz: 5 },
        top: { floor: 1, gx: 1, gz: 5 },
        axis: 'x',
        dir: -1,
        oiled: false,
        oilMesh: null,
        oilOwner: null,
      },
    ];
    // Mark stair footprints on ground as walkable
    nav[0][6][3] = 'stair'; nav[0][6][4] = 'stair';
    nav[0][2][5] = 'stair'; nav[0][3][5] = 'stair';

    // Interior ground-floor room walls framing vault_door at (4,3) cleanly between (4,2) and (4,4)-(4,5)!
    const wallCells0 = [
      [4, 2], [4, 4], [4, 5],
    ];
    for (const [gx, gz] of wallCells0) nav[0][gx][gz] = 'wall';
    // Doorway cells (openable hinged doors / color-coded locked door!)
    nav[0][4][6] = 'floor';
    nav[0][4][3] = 'floor';

    // Upper mezzanine partition walls framing balcony_door at (3,1) cleanly between (3,0) and (3,2)!
    const wallCells1 = [
      [3, 0], [3, 2],
    ];
    for (const [gx, gz] of wallCells1) nav[1][gx][gz] = 'wall';
    nav[1][3][1] = 'floor';

    // Ground low sightline-permeable furniture props (blocks walk, allows LOS!)
    const lowCells0 = [
      [5, 7], [7, 7], [1, 7],
    ];
    for (const [gx, gz] of lowCells0) {
      if (nav[0][gx][gz] === 'floor') nav[0][gx][gz] = 'low';
    }

    // ── 1. Sculpted Museum-Quality Cutaway Diorama Plinth ──
    const walnutMat = matPBR(textures.get('walnut', [2, 1]), { roughness: 0.56, metalness: 0.08 });
    const strataMat = matPBR(textures.get('strata', [3, 1]), { roughness: 0.92, metalness: 0.04 });
    const brassMat = matPBR(textures.get('brass', [2, 1]), { roughness: 0.25, metalness: 0.88 });
    const ironMat = matPBR(textures.get('iron', [2, 1]), { roughness: 0.48, metalness: 0.78 });
    const copperMat = matPBR(textures.get('copper', [2, 1]), { roughness: 0.30, metalness: 0.85 });

    const plinthW = SIZE + 0.68;
    // Lower strata cross-section block
    const strata = new THREE.Mesh(new RoundedBoxGeometry(plinthW - 0.16, 0.92, plinthW - 0.16, 2, 0.04), strataMat);
    strata.position.y = -0.62;
    strata.receiveShadow = true;
    strata.castShadow = true;
    root.add(strata);

    // Beveled dark walnut museum casing frame
    const casing = new THREE.Mesh(new RoundedBoxGeometry(plinthW + 0.1, 0.24, plinthW + 0.1, 3, 0.045), walnutMat);
    casing.position.y = -1.04;
    casing.receiveShadow = true;
    root.add(casing);

    const rimTop = new THREE.Mesh(new RoundedBoxGeometry(plinthW + 0.12, 0.18, plinthW + 0.12, 3, 0.035), walnutMat);
    rimTop.position.y = -0.10;
    rimTop.receiveShadow = true;
    root.add(rimTop);

    // Brass corner brackets
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const br = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.28, 0.32, 2, 0.025), brassMat);
        br.position.set(sx * (plinthW * 0.5 - 0.02), -0.10, sz * (plinthW * 0.5 - 0.02));
        root.add(br);
        const brB = br.clone();
        brB.position.y = -1.02;
        root.add(brB);
      }
    }

    // Exposed brass basement pipes & recessed foundation arches along front-right/front-left cutaway edges
    for (const pY of [-0.50, -0.74]) {
      const pipeX = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, plinthW - 0.7, 12), pY > -0.6 ? brassMat : copperMat);
      pipeX.rotation.z = Math.PI / 2;
      pipeX.position.set(0, pY, plinthW * 0.5 - 0.05);
      root.add(pipeX);
      const pipeZ = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, plinthW - 0.7, 12), pY > -0.6 ? copperMat : brassMat);
      pipeZ.rotation.x = Math.PI / 2;
      pipeZ.position.set(plinthW * 0.5 - 0.05, pY, 0);
      root.add(pipeZ);
    }

    // Ground Floor Surface (multi-channel PBR!)
    const floorMat = matPBR(textures.get(meta.floorTex, [SIZE * 0.5, SIZE * 0.5]), {
      roughness: theme === 'museum' ? 0.42 : theme === 'speakeasy' ? 0.36 : 0.78,
      metalness: theme === 'museum' ? 0.14 : theme === 'speakeasy' ? 0.22 : 0.05,
    });
    const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(SIZE, 0.08, SIZE), floorMat);
    floorMesh.position.y = -0.02;
    floorMesh.receiveShadow = true;
    root.add(floorMesh);
    pushCollider(0, -0.02, 0, SIZE, 0.08, SIZE, 'floor');

    // ── 2. Upper Mezzanine / Balcony Floor & Balustrades ──
    const upFloorTex = textures.get(meta.upperFloorTex, [3, 1.5]);
    const upFloorMat = matPBR(upFloorTex, {
      roughness: theme === 'conservatory' ? 0.55 : 0.62,
      metalness: theme === 'conservatory' ? 0.65 : 0.12,
    });
    // Back strip (gz 0..2, width 9, depth 3)
    const upBack = new THREE.Mesh(new RoundedBoxGeometry(SIZE, 0.18, 3.0, 2, 0.02), upFloorMat);
    upBack.position.set(0, UPPER_Y - 0.09, -SIZE * 0.5 + 1.5);
    upBack.castShadow = true;
    upBack.receiveShadow = true;
    root.add(upBack);
    pushCollider(0, UPPER_Y - 0.09, -SIZE * 0.5 + 1.5, SIZE, 0.18, 3.0, 'floor');

    // Left wing strip (gx 0..2, gz 3..5, width 3, depth 3)
    const upWing = new THREE.Mesh(new RoundedBoxGeometry(3.0, 0.18, 3.0, 2, 0.02), upFloorMat);
    upWing.position.set(-SIZE * 0.5 + 1.5, UPPER_Y - 0.09, -SIZE * 0.5 + 4.5);
    upWing.castShadow = true;
    upWing.receiveShadow = true;
    root.add(upWing);
    pushCollider(-SIZE * 0.5 + 1.5, UPPER_Y - 0.09, -SIZE * 0.5 + 4.5, 3.0, 0.18, 3.0, 'floor');

    // Supporting columns under upper mezzanine
    const colMat = theme === 'conservatory' || theme === 'speakeasy' ? ironMat : walnutMat;
    for (const [cx, cz] of [[-1.6, -1.6], [1.6, -1.6], [4.1, -1.6], [-1.6, 1.35], [-4.1, 1.35]]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, UPPER_Y - 0.14, 14), colMat);
      col.position.set(cx, (UPPER_Y - 0.14) * 0.5, cz);
      col.castShadow = true; col.receiveShadow = true;
      root.add(col);
      const cap = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.1, 0.32, 2, 0.02), brassMat);
      cap.position.set(cx, UPPER_Y - 0.2, cz);
      root.add(cap);
    }

    // Sightline-permeable Balcony Railings (cross-floor ToM spying goldmine!)
    const buildRailing = (x1, z1, x2, z2) => {
      const len = Math.hypot(x2 - x1, z2 - z1);
      const ang = Math.atan2(x2 - x1, z2 - z1);
      const rg = new THREE.Group();
      const railMat = theme === 'museum' ? brassMat : theme === 'manor' ? walnutMat : ironMat;
      const topRail = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.07, len, 2, 0.015), railMat);
      topRail.position.y = 0.62;
      rg.add(topRail);
      const count = Math.max(2, Math.floor(len * 2.8));
      for (let i = 0; i <= count; i++) {
        const z = -len * 0.5 + (i / count) * len;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.60, 8), railMat);
        post.position.set(0, 0.30, z);
        rg.add(post);
      }
      if (theme === 'museum') {
        const glass = new THREE.Mesh(
          new THREE.BoxGeometry(0.03, 0.54, len - 0.1),
          new THREE.MeshPhysicalMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.24, roughness: 0.08, metalness: 0.1 })
        );
        glass.position.y = 0.30;
        rg.add(glass);
      }
      rg.position.set((x1 + x2) * 0.5, UPPER_Y, (z1 + z2) * 0.5);
      rg.rotation.y = ang;
      root.add(rg);
    };
    // Leave clean gaps at both stair tops (gx=6 and gz=5)!
    buildRailing(-1.5, -1.52, 1.48, -1.52);
    buildRailing(2.6, -1.52, 4.45, -1.52);
    buildRailing(-1.52, -1.5, -1.52, 0.48);
    buildRailing(-4.45, 1.48, -1.55, 1.48);

    // ── 3. Full Architectural Staircases (individual treads, risers, runners, balusters!) ──
    const runnerMat = matPBR(textures.get('runnerCrimson', [1, 3]), { roughness: 0.92, metalness: 0.02 });
    const buildStaircase = (st) => {
      const steps = 8;
      const startW = g2w(st.bottom.gx, st.bottom.gz);
      const endW = g2w(st.top.gx, st.top.gz);
      const sg = new THREE.Group();
      const treadMat = theme === 'conservatory' ? upFloorMat : walnutMat;

      for (let i = 0; i < steps; i++) {
        const t = (i + 0.5) / steps;
        const sx = THREE.MathUtils.lerp(startW.x, endW.x, t);
        const sz = THREE.MathUtils.lerp(startW.z, endW.z, t);
        const sy = ((i + 1) / steps) * UPPER_Y;
        const wX = st.axis === 'z' ? 0.96 : Math.abs(endW.x - startW.x) / steps + 0.04;
        const wZ = st.axis === 'x' ? 0.96 : Math.abs(endW.z - startW.z) / steps + 0.04;

        const tread = new THREE.Mesh(new RoundedBoxGeometry(wX, sy, wZ, 2, 0.015), treadMat);
        tread.position.set(sx, sy * 0.5, sz);
        tread.castShadow = true; tread.receiveShadow = true;
        sg.add(tread);
        pushCollider(sx, sy * 0.5, sz, wX, sy, wZ, 'stair');

        if (theme === 'manor' || theme === 'museum') {
          const rw = st.axis === 'z' ? 0.54 : wX + 0.01;
          const rd = st.axis === 'x' ? 0.54 : wZ + 0.01;
          const run = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.018, rd), runnerMat);
          run.position.set(sx, sy + 0.008, sz);
          run.receiveShadow = true;
          sg.add(run);
        }
      }

      // Carved newel post & brass knob at stair foot
      const newel = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.85, 0.14, 2, 0.02), colMat);
      newel.position.set(startW.x + (st.axis === 'z' ? 0.48 : 0), 0.42, startW.z + (st.axis === 'x' ? 0.48 : 0));
      sg.add(newel);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), brassMat);
      knob.position.set(newel.position.x, 0.88, newel.position.z);
      sg.add(knob);

      // Animated thin-film iridescent Oil Slick overlay (toggled when oiled!)
      const oilGroup = new THREE.Group();
      oilGroup.visible = false;
      const oilMat = shaders.createOilSlickMaterial();
      for (let i = 1; i < steps; i += 2) {
        const t = (i + 0.5) / steps;
        const sx = THREE.MathUtils.lerp(startW.x, endW.x, t);
        const sz = THREE.MathUtils.lerp(startW.z, endW.z, t);
        const sy = ((i + 1) / steps) * UPPER_Y + 0.026;
        const patch = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.72), oilMat);
        patch.rotation.x = -Math.PI / 2;
        patch.position.set(sx, sy, sz);
        oilGroup.add(patch);
      }
      // Puddle pooling at the bottom landing!
      const puddle = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.05), oilMat);
      puddle.rotation.x = -Math.PI / 2;
      puddle.position.set(startW.x, 0.032, startW.z);
      oilGroup.add(puddle);
      sg.add(oilGroup);

      st.oilMesh = oilGroup;
      st.startW = startW;
      st.endW = endW;
      root.add(sg);
    };
    stairs.forEach(buildStaircase);

    // ── 4. Cutaway Rear Architectural Walls with Windows, Moldings & Paintings ──
    const wallMat = matPBR(textures.get(meta.wallTex, [3, 1.5]), { roughness: 0.82, metalness: 0.05 });
    const trimMat = new THREE.MeshStandardMaterial({ color: meta.wallTrim, roughness: 0.58, metalness: 0.14 });
    const wallH = 3.95;

    const addBackWall = (w, d, px, pz, isX) => {
      const wg = new THREE.Mesh(new RoundedBoxGeometry(w, wallH, d, 2, 0.02), wallMat);
      wg.position.set(px, wallH * 0.5, pz);
      wg.receiveShadow = true; wg.castShadow = true;
      root.add(wg);
      pushCollider(px, wallH * 0.5, pz, w, wallH, d, 'wall');
      const crown = new THREE.Mesh(new RoundedBoxGeometry(w + 0.08, 0.14, d + 0.08, 2, 0.02), trimMat);
      crown.position.set(px, wallH + 0.05, pz);
      root.add(crown);
      // Framed crooked miniature oil paintings!
      for (let i = 0; i < 2; i++) {
        const pTex = textures.makePainting((i + CONFIG.themes.indexOf(theme)) % 4);
        const frame = new THREE.Group();
        const border = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.68, 0.06, 2, 0.015), brassMat);
        frame.add(border);
        const art = new THREE.Mesh(
          new THREE.PlaneGeometry(0.72, 0.54),
          new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.45 })
        );
        art.position.z = 0.036;
        frame.add(art);
        const off = i === 0 ? -1.8 : 2.1;
        if (isX) {
          frame.position.set(off, 3.05, pz + 0.15);
          frame.rotation.z = i === 0 ? 0.045 : -0.038;
        } else {
          frame.position.set(px + 0.15, 3.05, off);
          frame.rotation.y = Math.PI / 2;
          frame.rotation.z = i === 0 ? -0.04 : 0.05;
        }
        root.add(frame);
      }
    };
    addBackWall(SIZE + 0.36, 0.24, 0, -SIZE * 0.5 - 0.11, true);
    addBackWall(0.24, SIZE + 0.36, -SIZE * 0.5 - 0.11, 0, false);

    // Tall glowing arched window + soft volumetric god-ray plane!
    const winFrame = new THREE.Group();
    const glowMat = new THREE.MeshBasicMaterial({ color: meta.rayCol, transparent: true, opacity: 0.52 });
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 1.55), glowMat);
    winFrame.add(pane);
    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.6, 0.06), trimMat);
    const mullionH = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.06, 0.06), trimMat);
    winFrame.add(mullionV, mullionH);
    winFrame.position.set(0.15, 3.0, -SIZE * 0.5 + 0.04);
    root.add(winFrame);

    const rayMat = shaders.createVolumetricRayMaterial(meta.rayCol, meta.rayOpacity);
    const godRay = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 4.4), rayMat);
    godRay.position.set(0.5, 1.85, -SIZE * 0.5 + 1.7);
    godRay.rotation.x = -0.68;
    godRay.rotation.y = 0.18;
    root.add(godRay);

    // Ground Interior Walls + Architectural Trim (flush against vault_door!)
    for (const [gx, gz] of wallCells0) {
      const wp = g2w(gx, gz);
      const wMesh = new THREE.Mesh(new RoundedBoxGeometry(0.26, 1.56, 1.0, 2, 0.02), wallMat);
      wMesh.position.set(wp.x, 0.78, wp.z);
      wMesh.castShadow = true; wMesh.receiveShadow = true;
      root.add(wMesh);
      pushCollider(wp.x, 0.78, wp.z, 0.30, 1.56, 1.0, 'wall');
      const cap = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.09, 1.02, 2, 0.015), trimMat);
      cap.position.set(wp.x, 1.58, wp.z);
      root.add(cap);
    }

    // Upper Mezzanine Partition Walls (flush against balcony_door!)
    for (const [gx, gz] of wallCells1) {
      const wp = g2w(gx, gz);
      const wMesh = new THREE.Mesh(new RoundedBoxGeometry(0.26, 1.56, 1.02, 2, 0.02), wallMat);
      wMesh.position.set(wp.x, UPPER_Y + 0.78, wp.z);
      wMesh.castShadow = true; wMesh.receiveShadow = true;
      root.add(wMesh);
      pushCollider(wp.x, UPPER_Y + 0.78, wp.z, 0.30, 1.56, 1.02, 'wall');
      const cap = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.09, 1.04, 2, 0.015), trimMat);
      cap.position.set(wp.x, UPPER_Y + 1.58, wp.z);
      root.add(cap);
    }

    // Subtle pillar end-caps framing doorway jambs seamlessly
    const addWallEndCap = (x, y, z) => {
      const post = new THREE.Mesh(new RoundedBoxGeometry(0.32, 1.58, 0.14, 2, 0.015), trimMat);
      post.position.set(x, y + 0.79, z);
      post.castShadow = true;
      root.add(post);
    };
    addWallEndCap(g2w(4, 5).x, 0, g2w(4, 5).z + 0.50);
    addWallEndCap(g2w(4, 2).x, 0, g2w(4, 2).z - 0.50);
    addWallEndCap(g2w(3, 2).x, UPPER_Y, g2w(3, 2).z + 0.50);

    // ── 5. Physical Hinged Door + Color-Coded Locked Security Door ──
    const addDoor = (id, floor, gx, gz, lockedColor = null, rotY = 0) => {
      const wp = g2w(gx, gz);
      const baseY = floor === 1 ? UPPER_Y : 0;
      const dg = new THREE.Group();
      const hinge = new THREE.Group();
      hinge.position.set(-0.42, 0, 0);
      const doorColor = lockedColor === 'crimson' ? 0x8b1e24 : lockedColor === 'sapphire' ? 0x1e40af : 0x5c3c24;
      const panelMat = new THREE.MeshStandardMaterial({
        map: textures.get('walnut', [1, 1]).map,
        color: doorColor,
        roughness: 0.45,
        metalness: lockedColor ? 0.35 : 0.1,
      });
      const panel = new THREE.Mesh(new RoundedBoxGeometry(0.84, 1.38, 0.09, 2, 0.015), panelMat);
      panel.position.set(0.42, 0.69, 0);
      panel.castShadow = true;
      hinge.add(panel);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), brassMat);
      knob.position.set(0.72, 0.66, 0.08);
      hinge.add(knob);
      if (lockedColor) {
        const lockGlow = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.09, 0),
          new THREE.MeshBasicMaterial({ color: lockedColor === 'crimson' ? 0xf87171 : 0x60a5fa })
        );
        lockGlow.position.set(0.42, 0.96, 0.09);
        hinge.add(lockGlow);
        panel.userData.lockBadge = lockGlow;
      }
      // Door frame jambs + lintel matching 0.26 partition wall thickness flush!
      for (const sx of [-0.46, 0.46]) {
        const jamb = new THREE.Mesh(new RoundedBoxGeometry(0.11, 1.54, 0.30, 2, 0.015), trimMat);
        jamb.position.set(sx, 0.77, 0);
        dg.add(jamb);
      }
      const lintel = new THREE.Mesh(new RoundedBoxGeometry(1.04, 0.14, 0.32, 2, 0.015), trimMat);
      lintel.position.set(0, 1.54, 0);
      dg.add(lintel);
      dg.add(hinge);
      dg.position.set(wp.x, baseY, wp.z);
      dg.rotation.y = rotY;
      root.add(dg);

      const d = {
        id, floor, gx, gz, wx: wp.x, wy: baseY, wz: wp.z,
        lockedColor, open: false, openAngle: 0, hinge, lockBadge: panel.userData.lockBadge || null,
      };
      doors.push(d);
    };
    addDoor('vault_door', 0, 4, 3, 'crimson', Math.PI / 2);
    addDoor('balcony_door', 1, 3, 1, null, Math.PI / 2);

    // ── 6. Theme-Specific Hero Storytelling Props & Instanced Clutter ──
    WorldBuilder.buildThemeProps(theme, root, textures, shaders, animatedProps, brassMat, ironMat, walnutMat);

    // Low sightline-permeable furniture on ground floor
    for (const [gx, gz] of lowCells0) {
      const wp = g2w(gx, gz);
      const prop = WorldBuilder.buildLowFurniture(theme, textures, brassMat, ironMat);
      prop.position.set(wp.x, 0, wp.z);
      root.add(prop);
      pushCollider(wp.x, 0.34, wp.z, 0.82, 0.68, 0.56, 'furniture');
    }

    // ── 7. Extraction Zone (glowing brass elevator / skylight hatch / escape beacon) ──
    const extPos = { floor: 0, gx: 8, gz: 1 };
    const extW = g2w(extPos.gx, extPos.gz);
    const extGroup = new THREE.Group();
    const extBase = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.06, 24), ironMat);
    extBase.position.y = 0.03;
    extGroup.add(extBase);
    const extRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.04, 12, 32),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.4, roughness: 0.2 })
    );
    extRing.rotation.x = Math.PI / 2;
    extRing.position.y = 0.08;
    extGroup.add(extRing);
    const extCore = new THREE.Mesh(
      new THREE.CircleGeometry(0.25, 24),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.42 })
    );
    extCore.rotation.x = -Math.PI / 2;
    extCore.position.y = 0.065;
    extGroup.add(extCore);
    extGroup.position.set(extW.x, 0, extW.z);
    root.add(extGroup);
    animatedProps.push((t) => {
      extRing.rotation.z = t * 1.5;
      extCore.material.opacity = 0.28 + 0.16 * Math.sin(t * 3.5);
    });

    // ── 8. Interactive Hinged Chests / Cabinets (across BOTH floors!) ──
    const containerDefs = [
      { floor: 0, gx: 1, gz: 6, item: null },
      { floor: 0, gx: 2, gz: 3, item: 'key' }, // Golden Vault Key!
      { floor: 0, gx: 7, gz: 6, item: null },
      { floor: 0, gx: 5, gz: 2, item: null },
      { floor: 1, gx: 1, gz: 1, item: 'briefcase' }, // Top-Secret Briefcase on Upper Mezzanine!
      { floor: 1, gx: 4, gz: 1, item: null },
      { floor: 1, gx: 7, gz: 1, item: null },
    ];
    containerDefs.forEach((def, idx) => {
      const wp = g2w(def.gx, def.gz);
      const wy = def.floor === 1 ? UPPER_Y : 0;
      const cg = new THREE.Group();
      const bodyMat = matPBR(textures.get(theme === 'museum' ? 'brass' : 'walnut', [1, 1]), {
        roughness: theme === 'museum' ? 0.35 : 0.62,
        metalness: theme === 'museum' ? 0.65 : 0.1,
        color: theme === 'museum' ? 0x6b7280 : 0xffffff,
      });
      const body = new THREE.Mesh(new RoundedBoxGeometry(0.58, 0.46, 0.50, 2, 0.03), bodyMat);
      body.position.y = 0.23; body.castShadow = true; body.receiveShadow = true;
      cg.add(body);
      const trimBand = new THREE.Mesh(new RoundedBoxGeometry(0.60, 0.055, 0.52, 2, 0.01), brassMat);
      trimBand.position.y = 0.32;
      cg.add(trimBand);
      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, 0.46, -0.25);
      const lid = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.12, 0.54, 2, 0.03), bodyMat);
      lid.position.set(0, 0.06, 0.25); lid.castShadow = true;
      lidPivot.add(lid);
      const pull = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.04, 0.06, 2, 0.01), brassMat);
      pull.position.set(0, 0.125, 0.38);
      lidPivot.add(pull);
      cg.add(lidPivot);

      // Audience ground-truth hovering indicator icons
      const truthGroup = new THREE.Group();
      truthGroup.position.y = 0.84;
      const keyMesh = buildKeyMesh(0xfacc15, 0xb45309, 0.9);
      const caseMesh = buildBriefcaseMesh(textures, 0.85);
      const trapMesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.12, 0),
        new THREE.MeshBasicMaterial({ color: 0xf43f5e })
      );
      keyMesh.visible = false; caseMesh.visible = false; trapMesh.visible = false;
      truthGroup.add(keyMesh, caseMesh, trapMesh);
      cg.add(truthGroup);

      cg.position.set(wp.x, wy, wp.z);
      root.add(cg);

      containers.push({
        id: idx, floor: def.floor, gx: def.gx, gz: def.gz, wx: wp.x, wy, wz: wp.z,
        item: def.item, trap: null, openAnim: 0, cooldown: 0,
        group: cg, lidPivot, keyMesh, caseMesh, trapMesh,
      });
    });

    // Collectible Crimson Door Key on ground floor side!
    const ckGrid = { floor: 0, gx: 6, gz: 7 };
    const ckW = g2w(ckGrid.gx, ckGrid.gz);
    const ckMesh = buildKeyMesh(0xf43f5e, 0x9f1239, 1.05);
    ckMesh.position.set(ckW.x, 0.45, ckW.z);
    root.add(ckMesh);
    keyPickups.push({
      id: 'key_crimson', colorName: 'crimson',
      floor: ckGrid.floor, gx: ckGrid.gx, gz: ckGrid.gz,
      wx: ckW.x, wy: 0, wz: ckW.z, mesh: ckMesh, taken: false,
    });
    animatedProps.push((t) => {
      if (ckMesh.visible) {
        ckMesh.position.y = 0.44 + Math.sin(t * 3.8) * 0.06;
        ckMesh.rotation.y = t * 1.9;
      }
    });

    // ── 9. Practical Local Lighting, Floating Dust Motes & Optional Rain ──
    const localLight1 = new THREE.PointLight(meta.accentLight, 1.9, 6.2, 1.6);
    localLight1.position.set(-2.5, 2.9, -2.5);
    root.add(localLight1);
    const localLight2 = new THREE.PointLight(0xffdfb0, 1.6, 5.8, 1.6);
    localLight2.position.set(2.8, 2.2, 1.2);
    root.add(localLight2);
    animatedProps.push((t) => {
      localLight1.intensity = 1.8 + Math.sin(t * 6.2) * 0.25;
    });

    // Dust motes / chimney embers / pollen
    const moteCount = 60;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * SIZE;
      motePos[i * 3 + 1] = 0.4 + Math.random() * 3.6;
      motePos[i * 3 + 2] = (Math.random() - 0.5) * SIZE;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const motes = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({ color: meta.moteCol, size: 0.08, transparent: true, opacity: 0.55, depthWrite: false })
    );
    root.add(motes);
    animatedProps.push((t, dt) => {
      const arr = moteGeo.attributes.position.array;
      for (let i = 0; i < moteCount; i++) {
        arr[i * 3] += Math.sin(t * 0.6 + i) * dt * 0.09;
        arr[i * 3 + 1] += dt * 0.14;
        if (arr[i * 3 + 1] > 4.2) arr[i * 3 + 1] = 0.35;
      }
      moteGeo.attributes.position.needsUpdate = true;
    });

    // Optional gentle rain streaks on speakeasy rooftop!
    if (meta.hasRain) {
      const rc = 90;
      const rPos = new Float32Array(rc * 6);
      const rSeeds = [];
      for (let i = 0; i < rc; i++) {
        const rx = (Math.random() - 0.5) * (SIZE + 1);
        const ry = Math.random() * 5.0;
        const rz = (Math.random() - 0.5) * (SIZE + 1);
        rSeeds.push({ x: rx, y: ry, z: rz, s: 5.5 + Math.random() * 2.5 });
      }
      const rGeo = new THREE.BufferGeometry();
      rGeo.setAttribute('position', new THREE.BufferAttribute(rPos, 3));
      const rain = new THREE.LineSegments(
        rGeo,
        new THREE.LineBasicMaterial({ color: 0xbfdbfe, transparent: true, opacity: 0.28 })
      );
      root.add(rain);
      animatedProps.push((t, dt) => {
        const arr = rGeo.attributes.position.array;
        for (let i = 0; i < rc; i++) {
          const rs = rSeeds[i];
          rs.y -= rs.s * dt;
          if (rs.y < 0) rs.y = 4.8 + Math.random() * 0.6;
          arr[i * 6] = rs.x; arr[i * 6 + 1] = rs.y; arr[i * 6 + 2] = rs.z;
          arr[i * 6 + 3] = rs.x - 0.06; arr[i * 6 + 4] = rs.y + 0.36; arr[i * 6 + 5] = rs.z;
        }
        rGeo.attributes.position.needsUpdate = true;
      });
    }

    const spawns = [
      { id: 'noir', floor: 0, gx: 1, gz: 7 },
      { id: 'blanc', floor: 1, gx: 7, gz: 1 },
    ];

    return {
      theme,
      meta,
      size: SIZE,
      nav,
      stairs,
      doors,
      containers,
      keyPickups,
      puddles,
      spawns,
      extraction: { ...extPos, wx: extW.x, wy: 0, wz: extW.z },
      root,
      colliders,
      animatedProps,
      g2w,
      w2g,
    };
  }

  static buildLowFurniture(theme, textures, brassMat, ironMat) {
    const g = new THREE.Group();
    if (theme === 'museum') {
      // Velvet rope stanchions
      const ropeMat = new THREE.MeshStandardMaterial({ color: 0x992e3b, roughness: 0.72 });
      for (const sx of [-0.36, 0.36]) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.56, 10), brassMat);
        p.position.set(sx, 0.28, 0); g.add(p);
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.04, 12), brassMat);
        b.position.set(sx, 0.02, 0); g.add(b);
      }
      const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.36, 0.52, 0), new THREE.Vector3(0, 0.36, 0), new THREE.Vector3(0.36, 0.52, 0));
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.025, 8, false), ropeMat));
    } else if (theme === 'conservatory') {
      // Potted fern with curved fronds
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.28, 12), new THREE.MeshStandardMaterial({ color: 0xa45b3e, roughness: 0.86 }));
      pot.position.y = 0.14; g.add(pot);
      const leafMat = new THREE.MeshStandardMaterial({ color: 0x427547, roughness: 0.7 });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const leaf = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.03, 0.38, 2, 0.01), leafMat);
        leaf.position.set(Math.cos(a) * 0.16, 0.36, Math.sin(a) * 0.16);
        leaf.rotation.set(0.35, -a + Math.PI / 2, 0);
        g.add(leaf);
      }
    } else if (theme === 'speakeasy') {
      // Candlelit round bistro table
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.08, 0.52, 10), ironMat);
      stem.position.y = 0.26; g.add(stem);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.05, 18), matPBR(textures.get('walnut', [1, 1])));
      top.position.y = 0.54; top.castShadow = true; g.add(top);
      const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.12, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      candle.position.set(0, 0.62, 0); g.add(candle);
    } else {
      // Classic leather armchair / wood desk
      const lMat = matPBR(textures.get('leather', [1, 1]), { roughness: 0.54 });
      const base = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.28, 0.54, 3, 0.06), lMat);
      base.position.y = 0.14; base.castShadow = true; g.add(base);
      const back = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.32, 0.18, 3, 0.05), lMat);
      back.position.set(0, 0.36, -0.18); back.castShadow = true; g.add(back);
    }
    return g;
  }

  static buildThemeProps(theme, root, textures, shaders, animatedProps, brassMat, ironMat, walnutMat) {
    if (theme === 'manor') {
      // Floor-to-ceiling bookcase filled with hundreds of InstancedMesh varied books!
      const shelf = new THREE.Group();
      const frame = new THREE.Mesh(new RoundedBoxGeometry(2.2, 2.8, 0.42, 2, 0.03), walnutMat);
      frame.position.y = 1.4; shelf.add(frame);
      const bookGeo = new THREE.BoxGeometry(0.065, 0.26, 0.24);
      const bookMat = new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0.06 });
      const inst = new THREE.InstancedMesh(bookGeo, bookMat, 96);
      const dummy = new THREE.Object3D();
      const palette = [0x8b2635, 0x2a4d69, 0x3b6e52, 0xa87c3e, 0x5f3d66, 0x6b4423];
      let bi = 0;
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 24; col++) {
          dummy.position.set(-0.92 + col * 0.08, 0.42 + row * 0.58 + (Math.random() - 0.5) * 0.03, 0.14);
          dummy.scale.set(1, 0.78 + Math.random() * 0.38, 1);
          dummy.rotation.z = (Math.random() - 0.5) * 0.1;
          dummy.updateMatrix();
          inst.setMatrixAt(bi, dummy.matrix);
          inst.setColorAt(bi, new THREE.Color(palette[bi % palette.length]));
          bi++;
        }
      }
      inst.instanceMatrix.needsUpdate = true;
      inst.instanceColor.needsUpdate = true;
      shelf.add(inst);
      shelf.position.set(-2.9, 0, -4.18);
      root.add(shelf);

      // Persian area rug on ground floor
      const rug = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 0.02, 2.4),
        matPBR(textures.get('persianRug'), { roughness: 0.96 })
      );
      rug.position.set(-1.1, 0.022, 1.5); rug.receiveShadow = true;
      root.add(rug);

      // Grandfather clock with swinging brass pendulum!
      const clock = new THREE.Group();
      const body = new THREE.Mesh(new RoundedBoxGeometry(0.62, 2.4, 0.46, 2, 0.03), walnutMat);
      body.position.y = 1.2; clock.add(body);
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.22, 18), new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));
      face.position.set(0, 1.98, 0.24); clock.add(face);
      const pendPivot = new THREE.Group();
      pendPivot.position.set(0, 1.48, 0.24);
      const rod = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.52, 0.02), brassMat);
      rod.position.y = -0.26;
      const bob = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), brassMat);
      bob.scale.z = 0.35; bob.position.y = -0.54;
      pendPivot.add(rod, bob); clock.add(pendPivot);
      clock.position.set(-4.1, 0, -2.1); clock.rotation.y = Math.PI / 2;
      root.add(clock);
      animatedProps.push((t) => { pendPivot.rotation.z = Math.sin(t * 2.4) * 0.24; });

      // Swaying crystal chandelier overhead
      const chan = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.04, 8, 24), brassMat);
      ring.rotation.x = Math.PI / 2; chan.add(ring);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
        bulb.position.set(Math.cos(a) * 0.68, 0.08, Math.sin(a) * 0.68);
        chan.add(bulb);
      }
      chan.position.set(0.3, 4.15, 0.1);
      root.add(chan);
      animatedProps.push((t) => { chan.rotation.z = Math.sin(t * 1.1) * 0.03; });

    } else if (theme === 'conservatory') {
      // Central tiered stone fountain with custom GLSL animated water ripples!
      const ftn = new THREE.Group();
      const stoneMat = matPBR(textures.get('archiveStone', [1, 1]), { roughness: 0.85 });
      const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.84, 0.42, 20), stoneMat);
      basin.position.y = 0.21; basin.castShadow = true; ftn.add(basin);
      const waterMat = shaders.createWaterMaterial(0x60a5c8, 0.86);
      const water = new THREE.Mesh(new THREE.CircleGeometry(0.66, 22), waterMat);
      water.rotation.x = -Math.PI / 2; water.position.y = 0.43; ftn.add(water);
      const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 0.62, 12), stoneMat);
      spout.position.y = 0.56; ftn.add(spout);
      ftn.position.set(0.4, 0, 1.4);
      root.add(ftn);

      // Clustered InstancedMesh foliage tufts (zero flat green cubes!)
      const leafGeo = new THREE.IcosahedronGeometry(0.19, 0);
      const leafMat = new THREE.MeshStandardMaterial({ roughness: 0.82 });
      const inst = new THREE.InstancedMesh(leafGeo, leafMat, 64);
      const dummy = new THREE.Object3D();
      const colors = [0x2d5a34, 0x3f7844, 0x4f8e52, 0x26482b];
      for (let i = 0; i < 64; i++) {
        const bx = i < 32 ? -3.8 + (i % 4) * 0.24 : 3.2 + (i % 4) * 0.24;
        const bz = 2.6 + Math.floor((i % 32) / 4) * 0.22;
        dummy.position.set(bx, 0.28 + Math.random() * 0.65, bz);
        dummy.scale.setScalar(0.8 + Math.random() * 0.6);
        dummy.rotation.set(Math.random() * 2, Math.random() * 2, 0);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
        inst.setColorAt(i, new THREE.Color(colors[i % colors.length]));
      }
      inst.instanceMatrix.needsUpdate = true;
      inst.instanceColor.needsUpdate = true;
      root.add(inst);

      // Draped warm fairy-light garlands
      for (let i = 0; i < 10; i++) {
        const t = i / 9;
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfde68a }));
        bulb.position.set(-4 + t * 8, 3.6 - Math.sin(t * Math.PI) * 0.45, -1.5);
        root.add(bulb);
      }

    } else if (theme === 'museum') {
      // Glowing glass vitrine housing miniature golden astrolabe
      const vit = new THREE.Group();
      const ped = new THREE.Mesh(new RoundedBoxGeometry(0.72, 0.85, 0.72, 2, 0.02), matPBR(textures.get('terrazzoMarble', [1, 1])));
      ped.position.y = 0.425; vit.add(ped);
      const caseGlass = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.72, 0.62),
        new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.28, roughness: 0.06, metalness: 0.1 })
      );
      caseGlass.position.y = 1.22; vit.add(caseGlass);
      const art = new THREE.Mesh(new THREE.TorusKnotGeometry(0.14, 0.035, 36, 8), brassMat);
      art.position.y = 1.22; vit.add(art);
      vit.position.set(-1.1, 0, 1.5);
      root.add(vit);
      animatedProps.push((t) => { art.rotation.y = t * 1.1; art.rotation.x = t * 0.4; });

      // Hovering spinning mid-century wire mobile overhead
      const mobile = new THREE.Group();
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.03, 0.03), ironMat);
      mobile.add(arm);
      const orb1 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
      orb1.position.set(-0.92, -0.18, 0);
      const orb2 = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
      orb2.position.set(0.92, -0.18, 0);
      mobile.add(orb1, orb2);
      mobile.position.set(0.6, 3.85, 0.2);
      root.add(mobile);
      animatedProps.push((t) => { mobile.rotation.y = t * 0.55; });

    } else if (theme === 'observatory') {
      // Grounded brass mechanical orrery mounted on a carved walnut pedestal in the rear-left alcove (never floating in front!)
      const orrStand = new THREE.Group();
      const pedBase = new THREE.Mesh(new RoundedBoxGeometry(0.54, 0.14, 0.54, 2, 0.02), walnutMat);
      pedBase.position.y = 0.07; orrStand.add(pedBase);
      const pedStem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.10, 0.78, 12), brassMat);
      pedStem.position.y = 0.50; orrStand.add(pedStem);

      const orr = new THREE.Group();
      for (const [r, speed, col] of [[0.32, 0.9, 0x38bdf8], [0.50, 0.55, 0xfb923c], [0.68, 0.35, 0x34d399]]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.014, 8, 32), brassMat);
        ring.rotation.x = Math.PI / 2; orr.add(ring);
        const pivot = new THREE.Group();
        const pl = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), new THREE.MeshBasicMaterial({ color: col }));
        pl.position.x = r; pivot.add(pl); orr.add(pivot);
        animatedProps.push((t) => { pivot.rotation.y = t * speed; });
      }
      const sun = new THREE.Mesh(new THREE.SphereGeometry(0.10, 14, 10), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
      orr.add(sun);
      orr.position.y = 0.96;
      orrStand.add(orr);
      orrStand.position.set(-3.3, UPPER_Y, -3.1);
      root.add(orrStand);

      // Brass telescope aimed outward on upper mezzanine
      const tele = new THREE.Group();
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.15, 1.38, 16), brassMat);
      tube.rotation.z = -1.0; tube.position.y = 0.72;
      tele.add(tube);
      const tri = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.34, 0.68, 3), walnutMat);
      tri.position.y = 0.34; tele.add(tri);
      tele.position.set(3.4, UPPER_Y, -3.1);
      root.add(tele);

    } else {
      // Noir Harbor Speakeasy: built-in recessed stone quay harbor trough with timber pilings + linear waves (no galaxy bullseye!)
      const canalGroup = new THREE.Group();
      const quayStone = matPBR(textures.get('archiveStone', [2, 1]), { roughness: 0.85, color: 0x5c6066 });
      const dockEdge = new THREE.Mesh(new RoundedBoxGeometry(SIZE + 0.56, 0.22, 0.20, 2, 0.02), walnutMat);
      dockEdge.position.set(0, -0.32, 4.78);
      canalGroup.add(dockEdge);
      const troughWall = new THREE.Mesh(new THREE.BoxGeometry(SIZE + 0.56, 0.42, 0.16), quayStone);
      troughWall.position.set(0, -0.64, 5.56);
      canalGroup.add(troughWall);
      for (const sx of [-1, 1]) {
        const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.88), quayStone);
        sideWall.position.set(sx * (SIZE * 0.5 + 0.20), -0.64, 5.18);
        canalGroup.add(sideWall);
      }
      const water = new THREE.Mesh(
        new THREE.PlaneGeometry(SIZE + 0.44, 0.82),
        shaders.createWaterMaterial(0x1f4b6e, 0.90, false)
      );
      water.rotation.x = -Math.PI / 2;
      water.position.set(0, -0.46, 5.18);
      canalGroup.add(water);
      // Weathered timber dock pilings & brass mooring caps along harbor edge
      for (let i = -3; i <= 3; i += 2) {
        const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.11, 0.92, 10), walnutMat);
        piling.position.set(i * 1.18, -0.36, 4.86);
        piling.castShadow = true;
        canalGroup.add(piling);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 10), brassMat);
        cap.position.set(i * 1.18, 0.11, 4.86);
        canalGroup.add(cap);
      }
      root.add(canalGroup);

      // Mounted Art-Deco "JAZZ CLUB" brass marquee sign anchored flush onto rear brick wall (gentle glow, zero strobe!)
      const signCanvas = document.createElement('canvas');
      signCanvas.width = 512; signCanvas.height = 128;
      const sctx = signCanvas.getContext('2d');
      sctx.fillStyle = '#1b141a';
      sctx.fillRect(0, 0, 512, 128);
      sctx.strokeStyle = '#d4af62';
      sctx.lineWidth = 8;
      sctx.strokeRect(8, 8, 496, 112);
      sctx.strokeStyle = '#f43f5e';
      sctx.lineWidth = 3;
      sctx.strokeRect(20, 20, 472, 88);
      sctx.fillStyle = '#fda4af';
      sctx.font = 'bold 54px "Liberation Sans", sans-serif';
      sctx.textAlign = 'center';
      sctx.textBaseline = 'middle';
      sctx.shadowColor = '#f43f5e';
      sctx.shadowBlur = 14;
      sctx.fillText('JAZZ CLUB', 256, 66);
      const signTex = new THREE.CanvasTexture(signCanvas);
      signTex.colorSpace = THREE.SRGBColorSpace;
      const signGroup = new THREE.Group();
      const signBacking = new THREE.Mesh(new RoundedBoxGeometry(2.18, 0.56, 0.12, 2, 0.02), ironMat);
      signGroup.add(signBacking);
      const signFace = new THREE.Mesh(
        new THREE.PlaneGeometry(2.04, 0.48),
        new THREE.MeshBasicMaterial({ map: signTex })
      );
      signFace.position.z = 0.068;
      signGroup.add(signFace);
      // Wall mounting brackets anchoring into rear brick wall
      for (const sx of [-0.82, 0.82]) {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.24), brassMat);
        strut.position.set(sx, 0, -0.10);
        signGroup.add(strut);
      }
      signGroup.position.set(-3.05, 3.24, -4.34);
      root.add(signGroup);
      animatedProps.push((t) => {
        // Gentle calm incandescent warmth instead of harsh on/off flashing
        const pulse = 0.88 + 0.12 * Math.sin(t * 2.2);
        signFace.material.color.setRGB(pulse, pulse * 0.94, pulse * 0.96);
      });

      // Glowing vintage Art-Deco jukebox on ground floor
      const juke = new THREE.Mesh(
        new RoundedBoxGeometry(0.72, 1.35, 0.52, 3, 0.12),
        new THREE.MeshStandardMaterial({ color: 0x3b1d2e, emissive: 0xc026d3, emissiveIntensity: 0.35, roughness: 0.28 })
      );
      juke.position.set(-3.7, 0.675, 2.2);
      root.add(juke);
    }
  }

  /** Multi-floor BFS shortest path across Ground (0), Stairs, and Upper Mezzanine (1)! */
  static shortestPath(world, start, goal, canPassLocked = false, avoidKeys = null) {
    const sk = tileKey(start.floor, start.gx, start.gz);
    const gk = tileKey(goal.floor, goal.gx, goal.gz);
    if (sk === gk) return [start];

    const lockedSet = new Set();
    if (!canPassLocked) {
      for (const d of world.doors) {
        if (d.lockedColor && !d.open) lockedSet.add(tileKey(d.floor, d.gx, d.gz));
      }
    }

    const q = [start];
    const prev = new Map([[sk, null]]);

    const neighborsOf = (node) => {
      const out = [];
      for (const [dx, dz] of DIR4) {
        const nx = node.gx + dx;
        const nz = node.gz + dz;
        if (nx < 0 || nz < 0 || nx >= world.size || nz >= world.size) continue;
        const cell = world.nav[node.floor][nx][nz];
        if (cell === 'floor' || cell === 'stair') {
          out.push({ floor: node.floor, gx: nx, gz: nz });
        }
      }
      // Staircase vertical connectors (bidirectional!)
      for (const st of world.stairs) {
        if (node.floor === st.bottom.floor && node.gx === st.bottom.gx && node.gz === st.bottom.gz) {
          out.push({ floor: st.top.floor, gx: st.top.gx, gz: st.top.gz, viaStair: st.id });
        } else if (node.floor === st.top.floor && node.gx === st.top.gx && node.gz === st.top.gz) {
          out.push({ floor: st.bottom.floor, gx: st.bottom.gx, gz: st.bottom.gz, viaStair: st.id });
        }
      }
      return out;
    };

    while (q.length) {
      const cur = q.shift();
      for (const nb of neighborsOf(cur)) {
        const k = tileKey(nb.floor, nb.gx, nb.gz);
        if (prev.has(k)) continue;
        if (k !== gk && lockedSet.has(k)) continue;
        if (avoidKeys && k !== gk && k !== sk && avoidKeys.has(k)) continue;
        prev.set(k, cur);
        if (k === gk) {
          const path = [];
          let p = nb;
          while (p) {
            path.push(p);
            p = prev.get(tileKey(p.floor, p.gx, p.gz));
          }
          return path.reverse();
        }
        q.push(nb);
      }
    }
    return null;
  }

  static tileWorldPos(world, node) {
    const wp = world.g2w(node.gx, node.gz);
    return { x: wp.x, y: node.floor === 1 ? UPPER_Y : 0, z: wp.z };
  }
}
