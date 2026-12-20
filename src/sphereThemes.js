import * as THREE from 'three';
import aristotleUrl from './assets/busts/aristotle.webp';
import descartesUrl from './assets/busts/descartes.webp';
import ericssonUrl from './assets/busts/ericsson.webp';

const texLoader = new THREE.TextureLoader();

function loadPortraitTex(url) {
  const t = texLoader.load(url);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * Creates a crisp miniature themed 3D animation living INSIDE each translucent crystal sphere.
 * Returns { group, update(t) }.
 */
export function buildSphereInterior(nodeId, radius = 1.0, accentHex = '#22d3ee') {
  const group = new THREE.Group();
  const s = radius * 0.62;
  const accent = new THREE.Color(accentHex);

  // ── 01: Anders Ericsson bronze portrait medallion + mastery rings ──────────
  if (nodeId === 'expertise') {
    const tex = loadPortraitTex(ericssonUrl);
    const medalGroup = new THREE.Group();
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(s * 1.92, s * 1.92),
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: true,
      })
    );
    medalGroup.add(plane);

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(s * 0.94, 0.025, 10, 48),
      new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.72 })
    );
    medalGroup.add(halo);
    group.add(medalGroup);

    const practiceRing = new THREE.Mesh(
      new THREE.TorusGeometry(s * 1.15, 0.015, 8, 48),
      new THREE.MeshBasicMaterial({ color: '#fbbf24', transparent: true, opacity: 0.45 })
    );
    practiceRing.rotation.x = Math.PI * 0.42;
    group.add(practiceRing);

    return {
      group,
      update: (t) => {
        medalGroup.rotation.y = Math.sin(t * 0.52) * 0.34;
        medalGroup.position.y = Math.sin(t * 0.8) * 0.04;
        practiceRing.rotation.z = t * 0.35;
      },
    };
  }

  // ── 02: Chess Pawn (LatheGeometry) ─────────────────────────────────────────
  if (nodeId === 'tuned-bias') {
    const pts = [
      new THREE.Vector2(0.0, -0.78),
      new THREE.Vector2(0.46, -0.78),
      new THREE.Vector2(0.48, -0.66),
      new THREE.Vector2(0.36, -0.56),
      new THREE.Vector2(0.28, -0.32),
      new THREE.Vector2(0.18, 0.04),
      new THREE.Vector2(0.30, 0.14),
      new THREE.Vector2(0.20, 0.22),
      new THREE.Vector2(0.13, 0.30),
      new THREE.Vector2(0.0, 0.30),
    ].map((p) => new THREE.Vector2(p.x * s * 1.18, p.y * s * 1.18));

    const pawnGroup = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: '#fef3c7',
      emissive: '#f59e0b',
      emissiveIntensity: 0.32,
      roughness: 0.24,
      metalness: 0.35,
    });
    const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), mat);
    const head = new THREE.Mesh(new THREE.SphereGeometry(s * 0.30, 24, 20), mat);
    head.position.y = s * 0.62;
    pawnGroup.add(body, head);
    pawnGroup.position.y = s * 0.04;
    group.add(pawnGroup);

    // Subtle tiny checkered hint disc under pawn
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(s * 0.56, s * 0.72, 24),
      new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.42, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.y = -s * 0.92;
    group.add(ring);

    return {
      group,
      update: (t) => {
        pawnGroup.rotation.y = t * 0.55;
        pawnGroup.rotation.z = Math.sin(t * 0.95) * 0.16;
        pawnGroup.position.y = s * 0.04 + Math.sin(t * 1.1) * 0.04;
      },
    };
  }

  // ── 03: Heidegger's Hammer (Ready-to-hand!) ────────────────────────────────
  if (nodeId === 'conditions') {
    const hammerGroup = new THREE.Group();
    const handleMat = new THREE.MeshStandardMaterial({
      color: '#c28144',
      emissive: '#78350f',
      emissiveIntensity: 0.28,
      roughness: 0.62,
      metalness: 0.08,
    });
    const steelMat = new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      emissive: '#f59e0b',
      emissiveIntensity: 0.18,
      roughness: 0.26,
      metalness: 0.85,
    });

    const handle = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.075, s * 0.105, s * 1.55, 16), handleMat);
    handle.position.y = -s * 0.12;
    const head = new THREE.Mesh(new THREE.BoxGeometry(s * 0.98, s * 0.34, s * 0.34), steelMat);
    head.position.y = s * 0.58;
    const strike = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.19, s * 0.17, s * 0.24, 16), steelMat);
    strike.rotation.z = Math.PI * 0.5;
    strike.position.set(s * 0.54, s * 0.58, 0);
    const claw = new THREE.Mesh(new THREE.ConeGeometry(s * 0.16, s * 0.38, 12), steelMat);
    claw.rotation.z = Math.PI * 0.56;
    claw.position.set(-s * 0.58, s * 0.55, 0);
    hammerGroup.add(handle, head, strike, claw);
    group.add(hammerGroup);

    return {
      group,
      update: (t) => {
        // Gentle hammering swing motion!
        const swing = Math.sin(t * 2.2);
        hammerGroup.rotation.z = -0.35 + swing * 0.36;
        hammerGroup.rotation.y = Math.sin(t * 0.55) * 0.45 + 0.3;
      },
    };
  }

  // ── 04: Coruscating Kaleidoscope + Random Outward Light Rays ───────────────
  if (nodeId === 'hallucination-creativity') {
    const core = new THREE.Group();
    const palette = ['#fde047', '#fb7185', '#38bdf8', '#2dd4bf', '#fb923c', '#f472b6', '#a7f3d0'];
    const shards = [];
    for (let i = 0; i < 14; i++) {
      const geo = i % 2 === 0
        ? new THREE.OctahedronGeometry(s * (0.17 + (i % 3) * 0.05), 0)
        : new THREE.TetrahedronGeometry(s * 0.22, 0);
      const mat = new THREE.MeshBasicMaterial({
        color: palette[i % palette.length],
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const m = new THREE.Mesh(geo, mat);
      const a = (i / 14) * Math.PI * 2;
      const rr = s * (0.18 + (i % 3) * 0.14);
      m.position.set(Math.cos(a) * rr, Math.sin(a * 1.5) * rr * 0.85, Math.sin(a) * rr);
      core.add(m);
      shards.push({ m, a, rr, speed: 0.5 + (i % 4) * 0.25 });
    }
    group.add(core);

    // Coruscating light rays shooting out in random directions!
    const rays = [];
    for (let i = 0; i < 18; i++) {
      const theta = ((i * 137.5) * Math.PI) / 180;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 18);
      const dir = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta),
        Math.cos(phi),
        Math.sin(phi) * Math.sin(theta)
      );
      const rGeo = new THREE.CylinderGeometry(0.008, 0.036, s * 2.55, 6);
      const rMat = new THREE.MeshBasicMaterial({
        color: palette[i % palette.length],
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const ray = new THREE.Mesh(rGeo, rMat);
      ray.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      ray.position.copy(dir).multiplyScalar(s * 0.65);
      group.add(ray);
      rays.push({ ray, rMat, phase: i * 1.37, dir });
    }

    return {
      group,
      update: (t) => {
        core.rotation.x = t * 0.48;
        core.rotation.y = t * 0.72;
        shards.forEach((sh) => {
          sh.m.rotation.z = t * sh.speed * 1.4;
          sh.m.scale.setScalar(0.82 + 0.28 * Math.sin(t * 2.8 + sh.a));
        });
        rays.forEach((r) => {
          const pulse = Math.pow(0.5 + 0.5 * Math.sin(t * 3.1 + r.phase), 2.6);
          r.rMat.opacity = 0.08 + pulse * 0.78;
          r.ray.scale.y = 0.65 + pulse * 0.85;
        });
      },
    };
  }

  // ── 05: Entangled Self-Repairing Lattice (Why Bias Resists Debiasing) ─────
  if (nodeId === 'resists-debiasing') {
    const knot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(s * 0.48, s * 0.095, 72, 12, 2, 3),
      new THREE.MeshStandardMaterial({
        color: '#67e8f9',
        emissive: '#0891b2',
        emissiveIntensity: 0.75,
        roughness: 0.22,
        metalness: 0.55,
      })
    );
    const cage = new THREE.Mesh(
      new THREE.IcosahedronGeometry(s * 0.90, 1),
      new THREE.MeshBasicMaterial({
        color: '#cffafe',
        wireframe: true,
        transparent: true,
        opacity: 0.36,
        blending: THREE.AdditiveBlending,
      })
    );
    group.add(knot, cage);

    return {
      group,
      update: (t) => {
        knot.rotation.x = t * 0.4;
        knot.rotation.y = t * 0.58;
        cage.rotation.y = -t * 0.28;
        cage.scale.setScalar(0.96 + Math.sin(t * 2.2) * 0.06);
      },
    };
  }

  // ── 06: Miniature Owl inside Sphere #6 ─────────────────────────────────────
  if (nodeId === 'owl-subliminal') {
    const owl = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({
      color: '#f1f5f9',
      emissive: '#38bdf8',
      emissiveIntensity: 0.22,
      roughness: 0.58,
    });
    const wingMat = new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.65 });
    const eyeW = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const eyeI = new THREE.MeshBasicMaterial({ color: '#f59e0b' });
    const eyeP = new THREE.MeshBasicMaterial({ color: '#050811' });
    const beakM = new THREE.MeshBasicMaterial({ color: '#d97706' });

    const body = new THREE.Mesh(new THREE.SphereGeometry(s * 0.48, 20, 16), bodyMat);
    body.scale.set(0.86, 1.15, 0.8);
    body.position.y = -s * 0.14;
    owl.add(body);

    [-1, 1].forEach((side) => {
      const w = new THREE.Mesh(new THREE.SphereGeometry(s * 0.32, 14, 12), wingMat);
      w.scale.set(0.36, 1.18, 0.68);
      w.position.set(side * s * 0.39, -s * 0.15, -s * 0.04);
      w.rotation.z = side * 0.18;
      owl.add(w);
    });

    const head = new THREE.Group();
    head.position.set(0, s * 0.42, s * 0.04);
    const hMesh = new THREE.Mesh(new THREE.SphereGeometry(s * 0.40, 20, 16), bodyMat);
    hMesh.scale.set(1.06, 0.9, 0.9);
    head.add(hMesh);
    [-1, 1].forEach((side) => {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(s * 0.10, s * 0.28, 8), wingMat);
      tuft.position.set(side * s * 0.26, s * 0.32, 0);
      tuft.rotation.z = -side * 0.36;
      head.add(tuft);

      const sclera = new THREE.Mesh(new THREE.CircleGeometry(s * 0.14, 18), eyeW);
      sclera.position.set(side * s * 0.14, s * 0.02, s * 0.34);
      const iris = new THREE.Mesh(new THREE.CircleGeometry(s * 0.085, 16), eyeI);
      iris.position.set(side * s * 0.14, s * 0.02, s * 0.348);
      const pupil = new THREE.Mesh(new THREE.CircleGeometry(s * 0.048, 12), eyeP);
      pupil.position.set(side * s * 0.14, s * 0.02, s * 0.354);
      head.add(sclera, iris, pupil);
    });
    const beak = new THREE.Mesh(new THREE.ConeGeometry(s * 0.075, s * 0.18, 8), beakM);
    beak.rotation.x = Math.PI * 0.72;
    beak.position.set(0, -s * 0.08, s * 0.39);
    head.add(beak);
    owl.add(head);
    group.add(owl);

    return {
      group,
      update: (t) => {
        owl.position.y = Math.sin(t * 1.1) * 0.05;
        head.rotation.y = Math.sin(t * 0.75) * 0.55;
        head.rotation.z = Math.sin(t * 1.2) * 0.12;
      },
    };
  }

  // ── 07: Tipping Asymmetric Balance Scales (Demographic & Group Bias) ───────
  if (nodeId === 'demographic-bias') {
    const scaleGroup = new THREE.Group();
    const beamMat = new THREE.MeshStandardMaterial({
      color: '#99f6e4',
      emissive: '#0d9488',
      emissiveIntensity: 0.48,
      metalness: 0.65,
      roughness: 0.25,
    });
    const post = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.055, s * 0.075, s * 1.2, 12), beamMat);
    post.position.y = -s * 0.24;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.42, s * 0.48, s * 0.10, 18), beamMat);
    base.position.y = -s * 0.80;
    scaleGroup.add(post, base);

    const beam = new THREE.Group();
    beam.position.y = s * 0.34;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(s * 1.48, s * 0.07, s * 0.07), beamMat);
    beam.add(bar);

    const leftPan = new THREE.Mesh(
      new THREE.SphereGeometry(s * 0.22, 18, 16),
      new THREE.MeshBasicMaterial({ color: '#fb7185' })
    );
    leftPan.position.set(-s * 0.66, -s * 0.34, 0);
    const rightPan = new THREE.Mesh(
      new THREE.SphereGeometry(s * 0.22, 18, 16),
      new THREE.MeshBasicMaterial({ color: '#38bdf8' })
    );
    rightPan.position.set(s * 0.66, -s * 0.34, 0);

    [-0.66, 0.66].forEach((ox) => {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, s * 0.34, 6), beamMat);
      rod.position.set(ox * s, -s * 0.17, 0);
      beam.add(rod);
    });
    beam.add(leftPan, rightPan);
    scaleGroup.add(beam);
    group.add(scaleGroup);

    return {
      group,
      update: (t) => {
        scaleGroup.rotation.y = Math.sin(t * 0.45) * 0.45;
        // Asymmetric tip (leans consistently with subtle wobble!)
        beam.rotation.z = -0.22 + Math.sin(t * 1.55) * 0.14;
      },
    };
  }

  // ── 08: Twin Classical Marble Busts — Aristotle & Descartes ────────────────
  if (nodeId === 'pure-reason') {
    const arTex = loadPortraitTex(aristotleUrl);
    const deTex = loadPortraitTex(descartesUrl);

    const pair = new THREE.Group();
    const arPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(s * 1.25, s * 1.25),
      new THREE.MeshBasicMaterial({ map: arTex, transparent: true, side: THREE.DoubleSide })
    );
    arPlane.position.set(-s * 0.48, 0, s * 0.14);
    arPlane.rotation.y = 0.22;

    const dePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(s * 1.25, s * 1.25),
      new THREE.MeshBasicMaterial({ map: deTex, transparent: true, side: THREE.DoubleSide })
    );
    dePlane.position.set(s * 0.48, 0, -s * 0.14);
    dePlane.rotation.y = -0.22;

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(s * 0.98, 0.016, 8, 64),
      new THREE.MeshBasicMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.55 })
    );
    halo.rotation.x = Math.PI * 0.36;
    pair.add(arPlane, dePlane, halo);
    group.add(pair);

    return {
      group,
      update: (t) => {
        pair.rotation.y = Math.sin(t * 0.36) * 0.38;
        arPlane.position.y = Math.sin(t * 0.8) * 0.045;
        dePlane.position.y = Math.cos(t * 0.8) * 0.045;
        halo.rotation.z = t * 0.25;
      },
    };
  }

  // Fallback
  const fallback = new THREE.Mesh(
    new THREE.OctahedronGeometry(s * 0.55, 0),
    new THREE.MeshBasicMaterial({ color: accent, wireframe: true })
  );
  group.add(fallback);
  return {
    group,
    update: (t) => {
      fallback.rotation.y = t * 0.4;
    },
  };
}
