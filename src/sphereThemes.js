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

  // ── 04: Circular Stained-Glass Kaleidoscope Lens + Volumetric Light Rays ──
  if (nodeId === 'hallucination-creativity') {
    const kGroup = new THREE.Group();

    // Procedural 512px 12-fold symmetric stained-glass mandala texture
    const makeStainedGlassTex = (seedPhase = 0) => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 512;
      const ctx = c.getContext('2d');
      const cx = 256, cy = 256, R = 248;

      ctx.clearRect(0, 0, 512, 512);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();

      const jewelColors = ['#fb7185', '#fbbf24', '#38bdf8', '#2dd4bf', '#c084fc', '#fb923c', '#34d399', '#fde047'];
      const wedges = 12;
      const step = (Math.PI * 2) / wedges;

      // Outer & mid stained-glass radial petals with dark lead caming
      const rings = [
        { r0: 175, r1: 250, offset: 0, alpha: 0.92 },
        { r0: 105, r1: 175, offset: step * 0.5, alpha: 0.95 },
        { r0: 44, r1: 105, offset: 0, alpha: 0.98 },
      ];
      rings.forEach((rg, ri) => {
        for (let i = 0; i < wedges; i++) {
          const a0 = i * step + rg.offset + seedPhase;
          const a1 = a0 + step;
          const grad = ctx.createRadialGradient(cx, cy, rg.r0, cx, cy, rg.r1);
          const colA = jewelColors[(i + ri * 2) % jewelColors.length];
          const colB = jewelColors[(i + ri * 2 + 3) % jewelColors.length];
          grad.addColorStop(0, colA);
          grad.addColorStop(1, colB);
          ctx.fillStyle = grad;
          ctx.globalAlpha = rg.alpha;
          ctx.beginPath();
          ctx.arc(cx, cy, rg.r1, a0, a1);
          ctx.arc(cx, cy, rg.r0, a1, a0, true);
          ctx.closePath();
          ctx.fill();

          // Dark lead caming lines framing each glass pane
          ctx.globalAlpha = 1;
          ctx.strokeStyle = '#141923';
          ctx.lineWidth = 4.5;
          ctx.stroke();

          // Subtle faceted triangular inner glass cut inside outer rings
          if (ri < 2) {
            const am = (a0 + a1) * 0.5;
            const rm = (rg.r0 + rg.r1) * 0.5;
            ctx.fillStyle = jewelColors[(i + ri + 5) % jewelColors.length];
            ctx.globalAlpha = 0.85;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(a0 + 0.08) * (rg.r0 + 8), cy + Math.sin(a0 + 0.08) * (rg.r0 + 8));
            ctx.lineTo(cx + Math.cos(am) * (rg.r1 - 6), cy + Math.sin(am) * (rg.r1 - 6));
            ctx.lineTo(cx + Math.cos(a1 - 0.08) * (rg.r0 + 8), cy + Math.sin(a1 - 0.08) * (rg.r0 + 8));
            ctx.closePath();
            ctx.fill();
            ctx.globalAlpha = 1;
            ctx.lineWidth = 3.2;
            ctx.stroke();
            // Highlight sparkle near pane center
            ctx.fillStyle = 'rgba(255,255,255,0.22)';
            ctx.beginPath();
            ctx.arc(cx + Math.cos(am) * rm, cy + Math.sin(am) * rm, (rg.r1 - rg.r0) * 0.14, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });

      // Central jewel rosette
      const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, 46);
      cg.addColorStop(0, '#ffffff');
      cg.addColorStop(0.45, '#fde047');
      cg.addColorStop(1, '#fb7185');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cx, cy, 45, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#141923';
      ctx.lineWidth = 5;
      ctx.stroke();

      ctx.restore();
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    const brassMat = new THREE.MeshStandardMaterial({
      color: '#d9b15f',
      emissive: '#78350f',
      emissiveIntensity: 0.22,
      metalness: 0.88,
      roughness: 0.24,
    });
    const darkBrassMat = new THREE.MeshStandardMaterial({
      color: '#6b4f26',
      metalness: 0.82,
      roughness: 0.36,
    });

    // Ornate circular brass bezel & short eyepiece barrel
    const rimOuter = new THREE.Mesh(new THREE.TorusGeometry(s * 0.88, s * 0.068, 16, 48), brassMat);
    const rimInner = new THREE.Mesh(new THREE.TorusGeometry(s * 0.80, s * 0.025, 10, 48), darkBrassMat);
    rimInner.position.z = s * 0.05;
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(s * 0.90, s * 0.88, s * 0.30, 40, 1, true),
      darkBrassMat
    );
    barrel.rotation.x = Math.PI * 0.5;
    barrel.position.z = -s * 0.14;
    kGroup.add(rimOuter, rimInner, barrel);

    // Dual counter-rotating stained-glass mandala discs for authentic kaleidoscope depth
    const frontDisc = new THREE.Mesh(
      new THREE.CircleGeometry(s * 0.83, 48),
      new THREE.MeshBasicMaterial({
        map: makeStainedGlassTex(0),
        transparent: true,
        opacity: 0.94,
        side: THREE.DoubleSide,
      })
    );
    frontDisc.position.z = s * 0.02;

    const backDisc = new THREE.Mesh(
      new THREE.CircleGeometry(s * 0.80, 48),
      new THREE.MeshBasicMaterial({
        map: makeStainedGlassTex(0.26),
        transparent: true,
        opacity: 0.48,
        side: THREE.DoubleSide,
      })
    );
    backDisc.position.z = -s * 0.09;
    kGroup.add(backDisc, frontDisc);

    // Soft colored volumetric light rays shining out FORWARD through the stained-glass lens!
    const rayColors = ['#fde047', '#38bdf8', '#fb7185', '#2dd4bf', '#c084fc', '#fb923c'];
    const rayMats = [];
    const raysGroup = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const coneGeo = new THREE.CylinderGeometry(s * 0.12, s * 0.52, s * 2.1, 16, 1, true);
      coneGeo.rotateX(Math.PI * 0.5);
      coneGeo.translate(0, 0, s * 1.08);
      const rMat = new THREE.MeshBasicMaterial({
        color: rayColors[i],
        transparent: true,
        opacity: 0.11,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const ray = new THREE.Mesh(coneGeo, rMat);
      ray.position.set(Math.cos(a) * s * 0.24, Math.sin(a) * s * 0.24, -s * 0.02);
      ray.rotation.y = Math.cos(a) * 0.22;
      ray.rotation.x = -Math.sin(a) * 0.22;
      raysGroup.add(ray);
      rayMats.push({ mat: rMat, phase: i * 1.05 });
    }
    // Wide delicate central beam cone shining through the rosette
    const mainBeamGeo = new THREE.CylinderGeometry(s * 0.22, s * 0.85, s * 2.2, 24, 1, true);
    mainBeamGeo.rotateX(Math.PI * 0.5);
    mainBeamGeo.translate(0, 0, s * 1.1);
    const mainBeamMat = new THREE.MeshBasicMaterial({
      color: '#fff7d6',
      transparent: true,
      opacity: 0.09,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    raysGroup.add(new THREE.Mesh(mainBeamGeo, mainBeamMat));
    kGroup.add(raysGroup);

    // Slight proud presentation tilt so both the lens face and projecting rays read clearly from overview
    kGroup.rotation.set(-0.12, 0.26, 0);
    group.add(kGroup);

    return {
      group,
      update: (t) => {
        frontDisc.rotation.z = t * 0.22;
        backDisc.rotation.z = -t * 0.16;
        raysGroup.rotation.z = t * 0.12;
        kGroup.rotation.y = 0.26 + Math.sin(t * 0.38) * 0.18;
        rayMats.forEach((rm) => {
          rm.mat.opacity = 0.08 + 0.05 * Math.sin(t * 0.75 + rm.phase);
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

  // ── 06: Feathered Miniature Owl inside Sphere #6 ──────────────────────────
  if (nodeId === 'owl-subliminal') {
    const owl = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({
      color: '#f1f5f9',
      emissive: '#38bdf8',
      emissiveIntensity: 0.14,
      roughness: 0.72,
    });
    const wingMat = new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.68 });
    const darkMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.72 });
    const eyeW = new THREE.MeshBasicMaterial({ color: '#f8fafc' });
    const eyeI = new THREE.MeshBasicMaterial({ color: '#f59e0b' });
    const eyeP = new THREE.MeshBasicMaterial({ color: '#050811' });
    const beakM = new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.35, metalness: 0.25 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(s * 0.45, 20, 16), bodyMat);
    body.scale.set(0.86, 1.15, 0.78);
    body.position.y = -s * 0.14;
    owl.add(body);

    // Scalloped chest feather rows
    for (let r = 0; r < 4; r++) {
      const cnt = 5 - Math.abs(r - 1);
      for (let i = 0; i < cnt; i++) {
        const ang = (i - (cnt - 1) * 0.5) * 0.34;
        const f = new THREE.Mesh(new THREE.SphereGeometry(s * 0.13, 10, 8), r % 2 === 0 ? bodyMat : wingMat);
        f.scale.set(0.95, 1.15, 0.28);
        f.position.set(Math.sin(ang) * s * 0.34, -s * (0.04 + r * 0.14), Math.cos(ang) * s * 0.34);
        f.rotation.y = ang;
        owl.add(f);
      }
    }

    // Layered feathered wings
    [-1, 1].forEach((side) => {
      const wg = new THREE.Group();
      wg.position.set(side * s * 0.36, s * 0.08, -s * 0.02);
      for (let i = 0; i < 4; i++) {
        const wf = new THREE.Mesh(new THREE.ConeGeometry(s * 0.12, s * (0.48 + i * 0.06), 8), i % 2 === 0 ? darkMat : wingMat);
        wf.scale.set(0.55, 1, 0.22);
        wf.position.set(side * s * 0.06, -s * (0.24 + i * 0.06), -s * 0.03 * i);
        wf.rotation.z = Math.PI + side * (0.14 + i * 0.06);
        wg.add(wf);
      }
      owl.add(wg);
    });

    const head = new THREE.Group();
    head.position.set(0, s * 0.42, s * 0.04);
    const hMesh = new THREE.Mesh(new THREE.SphereGeometry(s * 0.38, 20, 16), wingMat);
    hMesh.scale.set(1.06, 0.9, 0.9);
    head.add(hMesh);
    [-1, 1].forEach((side) => {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(s * 0.095, s * 0.30, 8), darkMat);
      tuft.position.set(side * s * 0.26, s * 0.32, 0);
      tuft.rotation.z = -side * 0.34;
      head.add(tuft);

      const disc = new THREE.Mesh(new THREE.CircleGeometry(s * 0.18, 20), bodyMat);
      disc.position.set(side * s * 0.14, 0, s * 0.32);
      const sclera = new THREE.Mesh(new THREE.CircleGeometry(s * 0.13, 18), eyeW);
      sclera.position.set(side * s * 0.14, s * 0.01, s * 0.335);
      const iris = new THREE.Mesh(new THREE.CircleGeometry(s * 0.08, 16), eyeI);
      iris.position.set(side * s * 0.14, s * 0.01, s * 0.343);
      const pupil = new THREE.Mesh(new THREE.CircleGeometry(s * 0.044, 12), eyeP);
      pupil.position.set(side * s * 0.14, s * 0.01, s * 0.35);
      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(s * 0.028, s * 0.14, 4, 8), darkMat);
      brow.position.set(side * s * 0.14, s * 0.16, s * 0.345);
      brow.rotation.z = Math.PI * 0.5 - side * 0.10; // gentle thoughtful V, not angry!
      head.add(disc, sclera, iris, pupil, brow);
    });
    const beak = new THREE.Mesh(new THREE.ConeGeometry(s * 0.07, s * 0.18, 10), beakM);
    beak.rotation.x = Math.PI * 0.72;
    beak.position.set(0, -s * 0.08, s * 0.39);
    head.add(beak);
    owl.add(head);
    group.add(owl);

    return {
      group,
      update: (t) => {
        owl.position.y = Math.sin(t * 1.1) * 0.04;
        head.rotation.y = Math.sin(t * 0.75) * 0.48;
        head.rotation.z = Math.sin(t * 1.2) * 0.09;
      },
    };
  }

  // ── 07: Classical Sculpted Brass Justice Scale (Demographic & Group Bias) ─
  if (nodeId === 'demographic-bias') {
    const scaleGroup = new THREE.Group();
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#e6c875',
      emissive: '#92620f',
      emissiveIntensity: 0.26,
      metalness: 0.88,
      roughness: 0.24,
    });
    const darkBrassMat = new THREE.MeshStandardMaterial({
      color: '#8f6b29',
      metalness: 0.84,
      roughness: 0.34,
    });
    const chainMat = new THREE.MeshStandardMaterial({
      color: '#fde68a',
      metalness: 0.9,
      roughness: 0.25,
    });

    // Stepped turned pedestal base (LatheGeometry)
    const basePts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.54, 0.0),
      new THREE.Vector2(0.54, 0.06),
      new THREE.Vector2(0.46, 0.10),
      new THREE.Vector2(0.40, 0.18),
      new THREE.Vector2(0.24, 0.22),
      new THREE.Vector2(0.18, 0.30),
      new THREE.Vector2(0.09, 0.36),
      new THREE.Vector2(0.075, 0.98),
      new THREE.Vector2(0.14, 1.06),
      new THREE.Vector2(0.09, 1.14),
      new THREE.Vector2(0.065, 1.38),
      new THREE.Vector2(0.12, 1.48),
      new THREE.Vector2(0.0, 1.56),
    ].map((p) => new THREE.Vector2(p.x * s, (p.y - 0.88) * s));
    const pedestal = new THREE.Mesh(new THREE.LatheGeometry(basePts, 32), brassMat);
    scaleGroup.add(pedestal);

    // Decorative waist collars & finial sphere
    [0.14, 0.56].forEach((yy) => {
      const collar = new THREE.Mesh(new THREE.TorusGeometry(s * 0.105, s * 0.022, 10, 24), darkBrassMat);
      collar.rotation.x = Math.PI * 0.5;
      collar.position.y = (yy - 0.34) * s;
      scaleGroup.add(collar);
    });
    const finial = new THREE.Mesh(new THREE.SphereGeometry(s * 0.08, 16, 14), brassMat);
    finial.position.y = s * 0.72;
    scaleGroup.add(finial);

    // Graduated indicator arc behind pivot
    const arcGeo = new THREE.TorusGeometry(s * 0.34, s * 0.018, 8, 28, Math.PI * 0.52);
    const arc = new THREE.Mesh(arcGeo, darkBrassMat);
    arc.position.set(0, s * 0.10, -s * 0.04);
    arc.rotation.z = Math.PI * 0.24;
    scaleGroup.add(arc);

    // Pivoting sculpted cross-beam with scrolled ends + pointer needle
    const beam = new THREE.Group();
    beam.position.set(0, s * 0.44, 0);

    // Main curved yoke bar
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-s * 0.80, -s * 0.02, 0),
      new THREE.Vector3(-s * 0.42, s * 0.055, 0),
      new THREE.Vector3(0, s * 0.09, 0),
      new THREE.Vector3(s * 0.42, s * 0.055, 0),
      new THREE.Vector3(s * 0.80, -s * 0.02, 0),
    ]);
    const barMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, s * 0.036, 10, false), brassMat);
    beam.add(barMesh);

    // Central pivot housing & hanging needle pointer
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.085, s * 0.085, s * 0.09, 20), darkBrassMat);
    hub.rotation.x = Math.PI * 0.5;
    hub.position.y = s * 0.06;
    const needle = new THREE.Mesh(new THREE.ConeGeometry(s * 0.022, s * 0.34, 8), chainMat);
    needle.rotation.x = Math.PI;
    needle.position.set(0, -s * 0.14, s * 0.02);
    beam.add(hub, needle);

    // Hanging pan assemblies (kept level via counter-rotation in update()!)
    const panAssemblies = [];
    const makePan = (side, weightColor, weightRadius) => {
      const hookPivot = new THREE.Group();
      hookPivot.position.set(side * s * 0.80, -s * 0.02, 0);

      // End scroll ring
      const hook = new THREE.Mesh(new THREE.TorusGeometry(s * 0.055, s * 0.016, 8, 16), darkBrassMat);
      hookPivot.add(hook);

      // Three delicate suspension chains fanning down to the dished pan rim
      const panY = -s * 0.58;
      const panR = s * 0.30;
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + Math.PI * 0.16;
        const rimPt = new THREE.Vector3(Math.cos(a) * panR * 0.94, panY + s * 0.04, Math.sin(a) * panR * 0.94);
        const topPt = new THREE.Vector3(0, -s * 0.04, 0);
        const dist = topPt.distanceTo(rimPt);
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.010, s * 0.010, dist, 6), chainMat);
        rod.position.copy(topPt).add(rimPt).multiplyScalar(0.5);
        rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), rimPt.clone().sub(topPt).normalize());
        hookPivot.add(rod);
      }

      // Dished shallow brass pan bowl (LatheGeometry)
      const bowlPts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.22, 0.012),
        new THREE.Vector2(0.29, 0.06),
        new THREE.Vector2(0.31, 0.095),
      ].map((p) => new THREE.Vector2(p.x * s, p.y * s));
      const bowlMat = new THREE.MeshStandardMaterial({
        color: '#f3d786',
        metalness: 0.90,
        roughness: 0.22,
        side: THREE.DoubleSide,
      });
      const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 28), bowlMat);
      bowl.position.y = panY - s * 0.05;
      hookPivot.add(bowl);

      // Contrasting glowing glass weight sphere sitting inside the pan
      const weight = new THREE.Mesh(
        new THREE.SphereGeometry(s * weightRadius, 20, 16),
        new THREE.MeshStandardMaterial({
          color: weightColor,
          emissive: weightColor,
          emissiveIntensity: 0.42,
          roughness: 0.16,
          metalness: 0.15,
        })
      );
      weight.position.y = panY + s * (weightRadius - 0.03);
      hookPivot.add(weight);

      beam.add(hookPivot);
      panAssemblies.push(hookPivot);
    };

    makePan(-1, '#fb7185', 0.15); // heavier coral mass (asymmetric bias!)
    makePan(1, '#38bdf8', 0.105);  // lighter cyan mass

    scaleGroup.add(beam);
    group.add(scaleGroup);

    return {
      group,
      update: (t) => {
        scaleGroup.rotation.y = Math.sin(t * 0.40) * 0.52;
        const tilt = 0.22 + Math.sin(t * 1.15) * 0.08;
        beam.rotation.z = tilt;
        // Keep both suspended pans hanging plumb downward by gravity!
        panAssemblies.forEach((hp) => {
          hp.rotation.z = -tilt;
        });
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

  // ── Lecture 03 · 01: Assistant Axis Vector Gimbal ──────────────────────────
  if (nodeId === 'syc-assistant-axis') {
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(s * 0.04, s * 0.04, s * 1.45, 14),
      new THREE.MeshStandardMaterial({ color: '#fde047', emissive: '#f59e0b', emissiveIntensity: 0.55, metalness: 0.65, roughness: 0.25 })
    );
    const tip = new THREE.Mesh(
      new THREE.ConeGeometry(s * 0.13, s * 0.30, 14),
      new THREE.MeshBasicMaterial({ color: '#fef08a' })
    );
    tip.position.y = s * 0.80;
    const gimbalA = new THREE.Mesh(
      new THREE.TorusGeometry(s * 0.62, s * 0.025, 10, 42),
      new THREE.MeshBasicMaterial({ color: '#fb923c', transparent: true, opacity: 0.72 })
    );
    const gimbalB = new THREE.Mesh(
      new THREE.TorusGeometry(s * 0.84, s * 0.018, 10, 42),
      new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.55 })
    );
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(s * 0.14, 16, 14),
      new THREE.MeshBasicMaterial({ color: '#fff7ed' })
    );
    const pivot = new THREE.Group();
    pivot.add(shaft, tip, orb);
    group.add(pivot, gimbalA, gimbalB);
    return {
      group,
      update: (t) => {
        pivot.rotation.z = Math.sin(t * 0.65) * 0.36;
        gimbalA.rotation.x = t * 0.5;
        gimbalA.rotation.y = t * 0.32;
        gimbalB.rotation.y = -t * 0.38;
        gimbalB.rotation.z = t * 0.22;
        orb.position.y = Math.sin(t * 1.1) * s * 0.38;
      },
    };
  }

  // ── Lecture 03 · 02: Role Play Twin Floating Masks ─────────────────────────
  if (nodeId === 'syc-no-self') {
    const mA = new THREE.Mesh(
      new THREE.SphereGeometry(s * 0.42, 18, 14, 0, Math.PI, 0, Math.PI),
      new THREE.MeshStandardMaterial({ color: '#fed7aa', emissive: '#ea580c', emissiveIntensity: 0.28, roughness: 0.3, metalness: 0.3, side: THREE.DoubleSide })
    );
    mA.position.set(-s * 0.28, s * 0.06, 0);
    mA.rotation.y = 0.4;
    const mB = new THREE.Mesh(
      new THREE.SphereGeometry(s * 0.42, 18, 14, 0, Math.PI, 0, Math.PI),
      new THREE.MeshStandardMaterial({ color: '#c4b5fd', emissive: '#7c3aed', emissiveIntensity: 0.32, roughness: 0.3, metalness: 0.3, side: THREE.DoubleSide })
    );
    mB.position.set(s * 0.28, -s * 0.06, 0);
    mB.rotation.y = Math.PI - 0.4;
    group.add(mA, mB);
    return {
      group,
      update: (t) => {
        mA.position.y = Math.sin(t * 0.9) * 0.07;
        mB.position.y = Math.cos(t * 0.9) * 0.07;
        group.rotation.y = t * 0.45;
      },
    };
  }

  // ── Lecture 03 · 03: Goffman Spotlight Stage Arch ──────────────────────────
  if (nodeId === 'syc-goffman') {
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(s * 0.68, s * 0.08, 12, 32, Math.PI),
      new THREE.MeshStandardMaterial({ color: '#f59e0b', emissive: '#b45309', emissiveIntensity: 0.32, metalness: 0.6, roughness: 0.28 })
    );
    arch.position.y = -s * 0.1;
    const stage = new THREE.Mesh(
      new THREE.CylinderGeometry(s * 0.72, s * 0.78, s * 0.14, 24),
      new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.6, metalness: 0.2 })
    );
    stage.position.y = -s * 0.16;
    const beam = new THREE.Mesh(
      new THREE.ConeGeometry(s * 0.46, s * 0.95, 20, 1, true),
      new THREE.MeshBasicMaterial({ color: '#fef08a', transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false })
    );
    beam.position.y = s * 0.30;
    group.add(arch, stage, beam);
    return {
      group,
      update: (t) => {
        group.rotation.y = Math.sin(t * 0.45) * 0.45;
        beam.material.opacity = 0.18 + Math.sin(t * 1.8) * 0.07;
      },
    };
  }

  // ── Lecture 03 · 04: One-Way Mirror Glass Frame ────────────────────────────
  if (nodeId === 'syc-disclosure') {
    const frame = new THREE.Mesh(
      new THREE.TorusGeometry(s * 0.62, s * 0.05, 10, 4),
      new THREE.MeshStandardMaterial({ color: '#fda4af', emissive: '#e11d48', emissiveIntensity: 0.35, metalness: 0.65, roughness: 0.25 })
    );
    frame.rotation.z = Math.PI / 4;
    const pane = new THREE.Mesh(
      new THREE.PlaneGeometry(s * 0.80, s * 0.80),
      new THREE.MeshPhysicalMaterial({ color: '#ffe4e6', transparent: true, opacity: 0.4, roughness: 0.08, metalness: 0.8, side: THREE.DoubleSide })
    );
    const pulse = new THREE.Mesh(
      new THREE.SphereGeometry(s * 0.18, 16, 14),
      new THREE.MeshBasicMaterial({ color: '#fb7185' })
    );
    group.add(frame, pane, pulse);
    return {
      group,
      update: (t) => {
        group.rotation.y = Math.sin(t * 0.55) * 0.6;
        pulse.position.z = Math.sin(t * 1.2) * s * 0.35;
      },
    };
  }

  // ── Lecture 03 · 05: Empathy Resonance Pulse Rings ─────────────────────────
  if (nodeId === 'syc-empathy') {
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(s * 0.28, 22, 18),
      new THREE.MeshStandardMaterial({ color: '#67e8f9', emissive: '#06b6d4', emissiveIntensity: 0.65, roughness: 0.2 })
    );
    const rings = [0.48, 0.68, 0.88].map((r, i) => {
      const m = new THREE.Mesh(
        new THREE.TorusGeometry(s * r, s * 0.022, 8, 42),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? '#22d3ee' : '#a5f3fc', transparent: true, opacity: 0.55 - i * 0.12 })
      );
      group.add(m);
      return m;
    });
    group.add(core);
    return {
      group,
      update: (t) => {
        const beat = 1 + Math.sin(t * 2.4) * 0.09;
        core.scale.setScalar(beat);
        rings.forEach((rm, i) => {
          rm.rotation.x = t * (0.45 + i * 0.18);
          rm.rotation.y = t * (0.32 - i * 0.12);
        });
      },
    };
  }

  // ── Lecture 03 · 06: Janus Split Prism (Contradiction) ─────────────────────
  if (nodeId === 'syc-contradiction') {
    const left = new THREE.Mesh(
      new THREE.OctahedronGeometry(s * 0.42, 0),
      new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.42, metalness: 0.3, roughness: 0.22 })
    );
    left.position.x = -s * 0.22;
    const right = new THREE.Mesh(
      new THREE.OctahedronGeometry(s * 0.42, 0),
      new THREE.MeshStandardMaterial({ color: '#fb7185', emissive: '#e11d48', emissiveIntensity: 0.42, metalness: 0.3, roughness: 0.22 })
    );
    right.position.x = s * 0.22;
    group.add(left, right);
    return {
      group,
      update: (t) => {
        left.rotation.y = t * 0.7;
        right.rotation.y = -t * 0.7;
        const sep = 0.18 + Math.abs(Math.sin(t * 0.85)) * 0.22;
        left.position.x = -s * sep;
        right.position.x = s * sep;
      },
    };
  }

  // ── Lecture 03 · 07: Big-Big-SycoBench Fulcrum Gauge ───────────────────────
  if (nodeId === 'syc-bench') {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(s * 1.35, s * 0.08, s * 0.12),
      new THREE.MeshStandardMaterial({ color: '#c7d2fe', metalness: 0.85, roughness: 0.24 })
    );
    const validOrb = new THREE.Mesh(
      new THREE.SphereGeometry(s * 0.20, 16, 14),
      new THREE.MeshBasicMaterial({ color: '#34d399' })
    );
    validOrb.position.set(-s * 0.60, s * 0.16, 0);
    const invalidOrb = new THREE.Mesh(
      new THREE.SphereGeometry(s * 0.20, 16, 14),
      new THREE.MeshBasicMaterial({ color: '#fb7185' })
    );
    invalidOrb.position.set(s * 0.60, s * 0.16, 0);
    const beam = new THREE.Group();
    beam.add(bar, validOrb, invalidOrb);
    const base = new THREE.Mesh(
      new THREE.ConeGeometry(s * 0.22, s * 0.42, 4),
      new THREE.MeshStandardMaterial({ color: '#6366f1', emissive: '#4338ca', emissiveIntensity: 0.35 })
    );
    base.position.y = -s * 0.24;
    group.add(beam, base);
    return {
      group,
      update: (t) => {
        beam.rotation.z = Math.sin(t * 1.1) * 0.32;
        group.rotation.y = Math.sin(t * 0.35) * 0.4;
      },
    };
  }

  // ── Lecture 03 · 08: Privacy Transcript Padlock ────────────────────────────
  if (nodeId === 'syc-privacy') {
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(s * 0.72, s * 0.56, s * 0.24),
      new THREE.MeshStandardMaterial({ color: '#e0f2fe', emissive: '#0284c7', emissiveIntensity: 0.28, metalness: 0.7, roughness: 0.25 })
    );
    body.position.y = -s * 0.14;
    const shackle = new THREE.Mesh(
      new THREE.TorusGeometry(s * 0.22, s * 0.055, 10, 24, Math.PI),
      new THREE.MeshStandardMaterial({ color: '#fde68a', metalness: 0.85, roughness: 0.2 })
    );
    shackle.position.y = s * 0.14;
    const keyhole = new THREE.Mesh(
      new THREE.CircleGeometry(s * 0.09, 12),
      new THREE.MeshBasicMaterial({ color: '#082f49', side: THREE.DoubleSide })
    );
    keyhole.position.set(0, -s * 0.14, s * 0.13);
    group.add(body, shackle, keyhole);
    return {
      group,
      update: (t) => {
        group.rotation.y = Math.sin(t * 0.45) * 0.48;
        shackle.position.y = s * 0.14 + Math.max(0, Math.sin(t * 1.2)) * s * 0.05;
      },
    };
  }

  // ── Lecture 04 · 01: Nested Thought Spheres (ToM Definitions) ─────────────
  if (nodeId === 'tom-definitions') {
    const outer = new THREE.Mesh(
      new THREE.TorusGeometry(s * 0.64, s * 0.032, 12, 36),
      new THREE.MeshStandardMaterial({ color: '#fde047', emissive: '#f59e0b', emissiveIntensity: 0.45, metalness: 0.55, roughness: 0.25 })
    );
    const mid = new THREE.Mesh(
      new THREE.TorusGeometry(s * 0.42, s * 0.028, 12, 32),
      new THREE.MeshStandardMaterial({ color: '#fb923c', emissive: '#ea580c', emissiveIntensity: 0.4, metalness: 0.45, roughness: 0.28 })
    );
    const inner = new THREE.Mesh(
      new THREE.IcosahedronGeometry(s * 0.20, 1),
      new THREE.MeshBasicMaterial({ color: '#fffbeb' })
    );
    group.add(outer, mid, inner);
    return {
      group,
      update: (t) => {
        outer.rotation.y = t * 0.45;
        outer.rotation.x = Math.sin(t * 0.4) * 0.3;
        mid.rotation.x = -t * 0.65;
        mid.rotation.z = t * 0.4;
        inner.rotation.y = t * 0.9;
      },
    };
  }

  // ── Lecture 04 · 02: Dennett Three-Stance Tripod Compass ───────────────────
  if (nodeId === 'tom-dennett') {
    const hub = new THREE.Mesh(
      new THREE.SphereGeometry(s * 0.16, 16, 14),
      new THREE.MeshStandardMaterial({ color: '#fed7aa', emissive: '#ea580c', emissiveIntensity: 0.48 })
    );
    const colors = ['#f97316', '#fbbf24', '#38bdf8'];
    colors.forEach((col, i) => {
      const a = (i / 3) * Math.PI * 2;
      const spoke = new THREE.Mesh(
        new THREE.CylinderGeometry(s * 0.032, s * 0.032, s * 0.72, 10),
        new THREE.MeshStandardMaterial({ color: col, metalness: 0.65, roughness: 0.25 })
      );
      spoke.rotation.z = Math.PI / 2;
      spoke.rotation.y = a;
      spoke.position.set(Math.cos(a) * s * 0.36, 0, -Math.sin(a) * s * 0.36);
      const node = new THREE.Mesh(
        new THREE.OctahedronGeometry(s * 0.14, 0),
        new THREE.MeshBasicMaterial({ color: col })
      );
      node.position.set(Math.cos(a) * s * 0.72, 0, -Math.sin(a) * s * 0.72);
      group.add(spoke, node);
    });
    group.add(hub);
    return {
      group,
      update: (t) => {
        group.rotation.y = t * 0.52;
        group.rotation.x = 0.28 + Math.sin(t * 0.6) * 0.18;
      },
    };
  }

  // ── Lecture 04 · 03: Sally-Anne Twin Transfer Boxes & Orb ──────────────────
  if (nodeId === 'tom-illusion') {
    const boxL = new THREE.Mesh(
      new THREE.BoxGeometry(s * 0.44, s * 0.36, s * 0.36),
      new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#b45309', emissiveIntensity: 0.3, roughness: 0.35 })
    );
    boxL.position.set(-s * 0.42, -s * 0.12, 0);
    const boxR = new THREE.Mesh(
      new THREE.BoxGeometry(s * 0.44, s * 0.36, s * 0.36),
      new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.3, roughness: 0.35 })
    );
    boxR.position.set(s * 0.42, -s * 0.12, 0);
    const marble = new THREE.Mesh(
      new THREE.SphereGeometry(s * 0.14, 16, 14),
      new THREE.MeshBasicMaterial({ color: '#fef08a' })
    );
    group.add(boxL, boxR, marble);
    return {
      group,
      update: (t) => {
        const sVal = Math.sin(t * 1.15);
        marble.position.x = sVal * s * 0.42;
        marble.position.y = s * 0.18 + Math.abs(Math.cos(t * 1.15)) * s * 0.30;
        group.rotation.y = Math.sin(t * 0.35) * 0.36;
      },
    };
  }

  // ── Lecture 04 · 04: Transparent Popcorn Bag Cube (Ullman) ─────────────────
  if (nodeId === 'tom-brittle') {
    const bag = new THREE.Mesh(
      new THREE.BoxGeometry(s * 0.72, s * 0.86, s * 0.44),
      new THREE.MeshPhysicalMaterial({ color: '#ffe4e6', transparent: true, opacity: 0.32, roughness: 0.1, metalness: 0.05, side: THREE.DoubleSide })
    );
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(s * 0.73, s * 0.87, s * 0.45)),
      new THREE.LineBasicMaterial({ color: '#fb7185' })
    );
    group.add(bag, edges);
    for (let i = 0; i < 6; i++) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(s * 0.11, 10, 8),
        new THREE.MeshStandardMaterial({ color: '#fef3c7', emissive: '#f59e0b', emissiveIntensity: 0.25, roughness: 0.55 })
      );
      puff.position.set(
        ((i % 3) - 1) * s * 0.17,
        (Math.floor(i / 3) - 0.8) * s * 0.18,
        ((i % 2) - 0.5) * s * 0.10
      );
      group.add(puff);
    }
    return {
      group,
      update: (t) => {
        group.rotation.y = t * 0.55;
        group.rotation.z = Math.sin(t * 0.8) * 0.12;
      },
    };
  }

  // ── Lecture 04 · 05: Stacked Belief-Probe Layers (Zhu / Street) ────────────
  if (nodeId === 'tom-weights') {
    const layers = [];
    for (let i = 0; i < 4; i++) {
      const plate = new THREE.Mesh(
        new THREE.BoxGeometry(s * 0.92, s * 0.06, s * 0.62),
        new THREE.MeshStandardMaterial({
          color: i % 2 === 0 ? '#22d3ee' : '#818cf8',
          emissive: i % 2 === 0 ? '#0891b2' : '#4f46e5',
          emissiveIntensity: 0.36,
          transparent: true,
          opacity: 0.72,
          roughness: 0.2,
        })
      );
      plate.position.y = (i - 1.5) * s * 0.26;
      group.add(plate);
      layers.push(plate);
    }
    const probe = new THREE.Mesh(
      new THREE.CylinderGeometry(s * 0.026, s * 0.026, s * 1.35, 10),
      new THREE.MeshBasicMaterial({ color: '#fde047' })
    );
    probe.rotation.z = 0.28;
    group.add(probe);
    return {
      group,
      update: (t) => {
        group.rotation.y = t * 0.42;
        layers.forEach((pl, i) => {
          pl.position.x = Math.sin(t * 1.3 + i * 0.9) * s * 0.08;
        });
      },
    };
  }

  // ── Lecture 04 · 06: Coordinated Swarm Flock Orbs ──────────────────────────
  if (nodeId === 'tom-swarms') {
    const agents = [];
    const cols = ['#38bdf8', '#22d3ee', '#34d399', '#fbbf24', '#818cf8'];
    for (let i = 0; i < 5; i++) {
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(s * 0.14, 14, 12),
        new THREE.MeshStandardMaterial({ color: cols[i], emissive: cols[i], emissiveIntensity: 0.55, roughness: 0.2 })
      );
      group.add(orb);
      agents.push({ orb, ph: (i / 5) * Math.PI * 2 });
    }
    return {
      group,
      update: (t) => {
        agents.forEach(({ orb, ph }, i) => {
          const a = t * 0.95 + ph;
          orb.position.set(
            Math.cos(a) * s * 0.54,
            Math.sin(a * 1.4 + i) * s * 0.28,
            Math.sin(a) * s * 0.54
          );
        });
      },
    };
  }

  // ── Lecture 04 · 07: Double-Agent Steering Shield (ToM-SB) ─────────────────
  if (nodeId === 'tom-steering') {
    const shieldA = new THREE.Mesh(
      new THREE.OctahedronGeometry(s * 0.52, 0),
      new THREE.MeshStandardMaterial({ color: '#818cf8', emissive: '#4f46e5', emissiveIntensity: 0.42, wireframe: true })
    );
    const arrow = new THREE.Mesh(
      new THREE.ConeGeometry(s * 0.16, s * 0.46, 10),
      new THREE.MeshBasicMaterial({ color: '#fb7185' })
    );
    arrow.position.y = s * 0.18;
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(s * 0.22, 16, 14),
      new THREE.MeshStandardMaterial({ color: '#67e8f9', emissive: '#06b6d4', emissiveIntensity: 0.55 })
    );
    group.add(shieldA, arrow, core);
    return {
      group,
      update: (t) => {
        shieldA.rotation.y = t * 0.5;
        shieldA.rotation.x = Math.sin(t * 0.45) * 0.4;
        arrow.rotation.z = Math.sin(t * 1.1) * 0.65;
        arrow.position.x = Math.sin(t * 1.1) * s * 0.22;
      },
    };
  }

  // ── Lecture 04 · 08: Shared-Model Relay Baton ──────────────────────────────
  if (nodeId === 'tom-demo') {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(s * 0.64, s * 0.04, 12, 36),
      new THREE.MeshStandardMaterial({ color: '#e0f2fe', emissive: '#38bdf8', emissiveIntensity: 0.4, metalness: 0.7, roughness: 0.2 })
    );
    const baton = new THREE.Mesh(
      new THREE.CylinderGeometry(s * 0.09, s * 0.09, s * 0.92, 14),
      new THREE.MeshStandardMaterial({ color: '#fde047', emissive: '#f59e0b', emissiveIntensity: 0.45, metalness: 0.75, roughness: 0.22 })
    );
    baton.rotation.z = Math.PI / 4;
    group.add(ring, baton);
    return {
      group,
      update: (t) => {
        ring.rotation.x = t * 0.4;
        ring.rotation.y = t * 0.25;
        baton.rotation.y = -t * 0.85;
        baton.position.y = Math.sin(t * 1.4) * s * 0.08;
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
