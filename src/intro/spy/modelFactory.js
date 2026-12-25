import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/**
 * Upgraded Vinyl-Toy Meets Spy vs. Spy Procedural Model Factory.
 * Smooth LatheGeometry, RoundedBoxGeometry, and TubeGeometry silhouettes —
 * no bare boxes or primitive cones.
 */
export function buildKeyMesh(colorHex = 0xfacc15, emissiveHex = 0xb45309, scale = 1.0) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: emissiveHex,
    emissiveIntensity: 0.65,
    roughness: 0.22,
    metalness: 0.85,
  });
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.032, 10, 20), mat);
  bow.position.set(-0.09, 0.02, 0);
  g.add(bow);
  const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), mat);
  crown.position.set(-0.19, 0.02, 0);
  g.add(crown);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.26, 10), mat);
  shaft.rotation.z = Math.PI / 2;
  shaft.position.set(0.10, 0.02, 0);
  g.add(shaft);
  const t1 = new THREE.Mesh(new RoundedBoxGeometry(0.04, 0.085, 0.032, 2, 0.008), mat);
  t1.position.set(0.16, -0.025, 0);
  g.add(t1);
  const t2 = new THREE.Mesh(new RoundedBoxGeometry(0.038, 0.068, 0.032, 2, 0.008), mat);
  t2.position.set(0.22, -0.018, 0);
  g.add(t2);
  g.scale.setScalar(scale);
  return g;
}

export function buildBriefcaseMesh(textures, scale = 1.0) {
  const g = new THREE.Group();
  const leatherSet = textures.get('leather', [1, 1]);
  const caseMat = new THREE.MeshStandardMaterial({
    map: leatherSet.map,
    normalMap: leatherSet.normalMap,
    color: 0xb85228,
    emissive: 0x6b220a,
    emissiveIntensity: 0.32,
    roughness: 0.42,
    metalness: 0.14,
  });
  const body = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.24, 0.14, 3, 0.028), caseMat);
  body.castShadow = true;
  g.add(body);
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xebd087, metalness: 0.85, roughness: 0.22 });
  for (const sx of [-0.10, 0.10]) {
    const clasp = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.045, 0.155, 2, 0.008), brassMat);
    clasp.position.set(sx, 0.04, 0);
    g.add(clasp);
  }
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.018, 8, 14, Math.PI), brassMat);
  handle.position.y = 0.125;
  g.add(handle);
  g.scale.setScalar(scale);
  return g;
}

export function buildBananaPeelMesh() {
  const g = new THREE.Group();
  const yellow = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.42, metalness: 0.04 });
  const tipMat = new THREE.MeshStandardMaterial({ color: 0x4b2f17, roughness: 0.85 });
  for (let i = 0; i < 3; i++) {
    const ang = (i / 3) * Math.PI * 2 + 0.3;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.08, 0),
      new THREE.Vector3(Math.cos(ang) * 0.13, 0.06, Math.sin(ang) * 0.13),
      new THREE.Vector3(Math.cos(ang) * 0.22, 0.015, Math.sin(ang) * 0.22),
    ]);
    const petal = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.032, 7, false), yellow);
    petal.scale.y = 0.55;
    petal.castShadow = true;
    g.add(petal);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), tipMat);
    tip.position.set(Math.cos(ang) * 0.225, 0.015, Math.sin(ang) * 0.225);
    g.add(tip);
  }
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.09, 7), tipMat);
  stem.position.y = 0.10;
  g.add(stem);
  return g;
}

export function buildOilCanMesh(textures) {
  const g = new THREE.Group();
  const brassSet = textures.get('copper', [1, 1]);
  const mat = new THREE.MeshStandardMaterial({
    map: brassSet.map,
    metalness: 0.78,
    roughness: 0.28,
    color: 0xd99b6a,
  });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.125, 0.12, 14), mat);
  base.position.y = 0.06;
  g.add(base);
  const spout = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.19, 10), mat);
  spout.position.set(0.04, 0.19, 0);
  spout.rotation.z = -0.35;
  g.add(spout);
  return g;
}

export function buildCartoonChicken() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf8f5ec, roughness: 0.68, metalness: 0.02 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.48, metalness: 0.04 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.42, metalness: 0.06 });
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x111827 });

  // Pear-shaped LatheGeometry body
  const pts = [
    new THREE.Vector2(0.0, 0.08),
    new THREE.Vector2(0.16, 0.11),
    new THREE.Vector2(0.20, 0.21),
    new THREE.Vector2(0.16, 0.34),
    new THREE.Vector2(0.10, 0.42),
    new THREE.Vector2(0.0, 0.46),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 14), bodyMat);
  body.scale.set(0.95, 1.0, 1.16);
  body.castShadow = true;
  g.add(body);

  // Scalloped red comb & dangling wattle
  for (let i = 0; i < 3; i++) {
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), redMat);
    c.position.set(0, 0.46 + (i === 1 ? 0.025 : 0), 0.04 + (i - 1) * 0.055);
    g.add(c);
  }
  const wattle = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), redMat);
  wattle.scale.set(0.8, 1.3, 0.8);
  wattle.position.set(0, 0.31, 0.20);
  g.add(wattle);

  // Sharp orange beak
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.046, 0.12, 8), orangeMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.36, 0.22);
  g.add(beak);

  // Oversized googly eyes
  for (const sx of [-1, 1]) {
    const ew = new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 8), whiteMat);
    ew.position.set(sx * 0.072, 0.39, 0.15);
    g.add(ew);
    const ep = new THREE.Mesh(new THREE.SphereGeometry(0.019, 6, 6), pupilMat);
    ep.position.set(sx * 0.075, 0.39, 0.19);
    g.add(ep);
  }

  // Feathered tail fan
  for (const ta of [-0.32, 0, 0.32]) {
    const tf = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.16, 0.03, 2, 0.01), bodyMat);
    tf.position.set(Math.sin(ta) * 0.08, 0.31, -0.22);
    tf.rotation.set(-0.6, 0, ta * 0.8);
    g.add(tf);
  }

  // Side flapping wings
  const wingL = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.14, 0.22, 2, 0.02), bodyMat);
  wingL.position.set(-0.20, 0.25, 0);
  const wingR = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.14, 0.22, 2, 0.02), bodyMat);
  wingR.position.set(0.20, 0.25, 0);
  g.add(wingL, wingR);

  // Stubby bouncing orange feet
  const footL = new THREE.Mesh(new RoundedBoxGeometry(0.058, 0.04, 0.11, 2, 0.01), orangeMat);
  footL.position.set(-0.075, 0.035, 0.04);
  const footR = new THREE.Mesh(new RoundedBoxGeometry(0.058, 0.04, 0.11, 2, 0.01), orangeMat);
  footR.position.set(0.075, 0.035, 0.04);
  g.add(footL, footR);

  return { group: g, wingL, wingR, footL, footR };
}

export function buildSpyRobot(id, textures, shaders) {
  const isNoir = id === 'noir';
  const mainCol = isNoir ? 0x202530 : 0xf2efe7;
  const trimCol = isNoir ? 0xf2f5f9 : 0x232833;
  const glowCol = isNoir ? 0x38bdf8 : 0xfb923c;
  const glowHex = isNoir ? 0x0ea5e9 : 0xf97316;
  const metalSet = textures.get(isNoir ? 'brass' : 'copper', [1, 1]);

  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const mainMat = new THREE.MeshStandardMaterial({
    color: mainCol,
    roughness: isNoir ? 0.38 : 0.32,
    metalness: isNoir ? 0.24 : 0.08,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: trimCol, roughness: 0.42, metalness: 0.16 });
  const jointMat = new THREE.MeshStandardMaterial({ color: isNoir ? 0x374151 : 0xd6d1c6, roughness: 0.36, metalness: 0.52 });
  const buckleMat = new THREE.MeshStandardMaterial({
    map: metalSet.map,
    roughness: 0.22,
    metalness: 0.88,
  });
  const eyeGlowMat = new THREE.MeshBasicMaterial({ color: glowCol });
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0b1220 });
  const lidMat = new THREE.MeshStandardMaterial({ color: mainCol, roughness: 0.44, metalness: 0.2 });

  // Soft floor identity marker ring
  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(0.28, 0.35, 32),
    new THREE.MeshBasicMaterial({ color: glowCol, transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false })
  );
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.y = 0.03;
  root.add(floorRing);

  // Articulated legs + sculpted stubby boots
  const makeLeg = (sx) => {
    const lg = new THREE.Group();
    lg.position.set(sx * 0.10, 0.22, 0);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.046, 0.16, 12), jointMat);
    shin.position.y = -0.08; shin.castShadow = true;
    lg.add(shin);
    const boot = new THREE.Mesh(new RoundedBoxGeometry(0.115, 0.07, 0.18, 2, 0.022), trimMat);
    boot.position.set(0, -0.175, 0.04); boot.castShadow = true;
    lg.add(boot);
    return lg;
  };
  const legL = makeLeg(-1);
  const legR = makeLeg(1);
  bodyPivot.add(legL, legR);

  // Flared sculpted trench coat shell (LatheGeometry silhouette!)
  const coatPts = [
    new THREE.Vector2(0.295, 0.18),
    new THREE.Vector2(0.255, 0.32),
    new THREE.Vector2(0.205, 0.44),
    new THREE.Vector2(0.215, 0.56),
    new THREE.Vector2(0.185, 0.72),
  ];
  const coat = new THREE.Mesh(new THREE.LatheGeometry(coatPts, 20), mainMat);
  coat.castShadow = true; coat.receiveShadow = true;
  bodyPivot.add(coat);

  // Dynamic flared coat-tail skirt panel
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.38, -0.18);
  const tailMesh = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.20, 0.06, 2, 0.02), mainMat);
  tailMesh.position.set(0, -0.10, -0.03);
  tailMesh.rotation.x = 0.25;
  tailPivot.add(tailMesh);
  bodyPivot.add(tailPivot);

  // Crisp lapel trim, belt, buttons, brass buckle
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.218, 0.222, 0.055, 20), trimMat);
  belt.position.y = 0.43;
  bodyPivot.add(belt);
  const buckle = new THREE.Mesh(new RoundedBoxGeometry(0.095, 0.075, 0.05, 2, 0.012), buckleMat);
  buckle.position.set(0, 0.43, 0.215);
  bodyPivot.add(buckle);
  for (const by of [0.51, 0.59, 0.66]) {
    for (const sx of [-0.048, 0.048]) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), buckleMat);
      btn.position.set(sx, by, 0.205);
      bodyPivot.add(btn);
    }
  }
  // Upturned coat collar
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.16, 0.125, 16, 1, false, Math.PI * 0.15, Math.PI * 1.7), trimMat);
  collar.rotation.y = Math.PI;
  collar.position.y = 0.74;
  bodyPivot.add(collar);

  // Articulated shoulders, elbows & mitten-clamp hands
  const makeArm = (sx) => {
    const sh = new THREE.Group();
    sh.position.set(sx * 0.225, 0.65, 0.01);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), jointMat);
    sh.add(ball);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.16, 10), mainMat);
    upper.position.y = -0.09; upper.castShadow = true;
    sh.add(upper);
    const elbow = new THREE.Group();
    elbow.position.y = -0.17;
    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.14, 10), mainMat);
    fore.position.y = -0.07; fore.castShadow = true;
    elbow.add(fore);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.046, 0.04, 10), trimMat);
    cuff.position.y = -0.135;
    elbow.add(cuff);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), jointMat);
    hand.position.y = -0.185;
    elbow.add(hand);
    sh.add(elbow);
    return { sh, elbow };
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);
  bodyPivot.add(armL.sh, armR.sh);

  // Secondary pendulum carried briefcase & key slots
  const carriedBriefcase = buildBriefcaseMesh(textures, 0.78);
  carriedBriefcase.position.set(0.02, -0.32, 0.04);
  carriedBriefcase.visible = false;
  armR.elbow.add(carriedBriefcase);

  const carriedKey = buildKeyMesh(0xfacc15, 0xb45309, 0.85);
  carriedKey.position.set(-0.02, -0.26, 0.06);
  carriedKey.rotation.z = 0.9;
  carriedKey.visible = false;
  armL.elbow.add(carriedKey);

  // Head pivot
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.82, 0);
  bodyPivot.add(headPivot);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.188, 18, 14), mainMat);
  cranium.scale.set(0.95, 0.90, 1.06); cranium.castShadow = true;
  headPivot.add(cranium);

  // Sleek sculpted pointy conical snout/beak with tiny tip rivet!
  const snoutPts = [
    new THREE.Vector2(0.125, 0),
    new THREE.Vector2(0.088, 0.16),
    new THREE.Vector2(0.044, 0.34),
    new THREE.Vector2(0.012, 0.49),
    new THREE.Vector2(0.0, 0.52),
  ];
  const snout = new THREE.Mesh(new THREE.LatheGeometry(snoutPts, 16), mainMat);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, -0.02, 0.09);
  snout.castShadow = true;
  headPivot.add(snout);
  const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 6), buckleMat);
  rivet.position.set(0, -0.02, 0.605);
  headPivot.add(rivet);

  // Curved wide-brimmed sculpted fedora (separate movable pivot so it pops up on stair tumbles!)
  const hatPivot = new THREE.Group();
  hatPivot.position.set(0, 0.125, 0.01);
  hatPivot.rotation.x = 0.07;
  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.085, 10, 26), mainMat);
  brim.rotation.x = Math.PI / 2;
  brim.scale.set(1.06, 1.15, 0.22);
  brim.castShadow = true;
  hatPivot.add(brim);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.166, 0.174, 0.048, 20), trimMat);
  band.position.y = 0.045;
  hatPivot.add(band);
  const crown = new THREE.Mesh(new RoundedBoxGeometry(0.27, 0.165, 0.30, 4, 0.06), mainMat);
  crown.position.set(0, 0.115, -0.01);
  crown.castShadow = true;
  hatPivot.add(crown);
  headPivot.add(hatPivot);

  // Expressive oversized optical sockets with mechanical upper/lower eyelids
  const makeEye = (side) => {
    const eg = new THREE.Group();
    eg.position.set(side * 0.118, 0.042, 0.148);
    eg.rotation.y = side * 0.40;
    const socket = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), trimMat);
    socket.scale.set(1.02, 1.08, 0.35);
    eg.add(socket);

    const normalGlow = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), eyeGlowMat);
    normalGlow.scale.set(0.95, 1.05, 0.45);
    normalGlow.position.z = 0.01;
    eg.add(normalGlow);

    const saucer = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), eyeWhiteMat);
    saucer.scale.set(1.02, 1.12, 0.45);
    saucer.position.z = 0.012;
    saucer.visible = false;
    eg.add(saucer);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), pupilMat);
    pupil.position.set(0, 0, 0.052);
    pupil.visible = false;
    eg.add(pupil);

    const smug = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.015, 8, 14, Math.PI), eyeGlowMat);
    smug.position.set(0, -0.01, 0.032);
    smug.visible = false;
    eg.add(smug);

    const browLid = new THREE.Mesh(new RoundedBoxGeometry(0.165, 0.09, 0.065, 2, 0.012), lidMat);
    browLid.position.set(0, 0.072, 0.03);
    browLid.visible = false;
    eg.add(browLid);

    return { eg, side, normalGlow, saucer, pupil, smug, browLid };
  };
  const eyeL = makeEye(-1);
  const eyeR = makeEye(1);
  headPivot.add(eyeL.eg, eyeR.eg);

  // Orbiting golden dizzy stars & cogs (shown during stair tumble / banana daze!)
  const dizzyGroup = new THREE.Group();
  dizzyGroup.position.set(0, 0.46, 0);
  dizzyGroup.visible = false;
  const starMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.062, 0), starMat);
    star.position.set(Math.cos(a) * 0.34, 0, Math.sin(a) * 0.34);
    dizzyGroup.add(star);
  }
  headPivot.add(dizzyGroup);

  // Directional Marshmallow Coating Cluster (clear cutout around wide eyes!)
  const marshGroup = new THREE.Group();
  marshGroup.visible = false;
  const marshMat = new THREE.MeshStandardMaterial({ color: 0xfdfaf4, roughness: 0.38, metalness: 0.02, emissive: 0x2e2a25, emissiveIntensity: 0.1 });
  const blobs = [
    [0, 0.50, -0.07, 0.31, 1.0, 1.05, 0.95],
    [-0.22, 0.62, 0.02, 0.18, 1, 1, 1],
    [0.22, 0.60, 0.04, 0.19, 1, 1, 1],
    [0, 0.34, 0.14, 0.22, 1.15, 0.8, 0.9],
    [0, 1.06, -0.03, 0.23, 1.28, 0.85, 1.12],
    [-0.21, 0.96, -0.02, 0.16, 1, 0.9, 1],
    [0.21, 0.96, -0.03, 0.16, 1, 0.9, 1],
    [0, 0.78, 0.42, 0.13, 1.15, 0.85, 1.45],
  ];
  for (const [x, y, z, r, sx, sy, sz] of blobs) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), marshMat);
    m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true;
    marshGroup.add(m);
  }
  bodyPivot.add(marshGroup);

  // Jiggling translucent domed gelatin coating shell (custom GLSL wobble!)
  const jelloGroup = new THREE.Group();
  jelloGroup.visible = false;
  const jelloMat = shaders.createJelloShaderMaterial(0x84cc16, Math.random() * 6);
  const jDome = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.39, 0.98, 20), jelloMat);
  jDome.position.set(0, 0.52, -0.02);
  jelloGroup.add(jDome);
  const jCap = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), jelloMat);
  jCap.position.set(0, 0.98, -0.02);
  jelloGroup.add(jCap);
  const jSnout = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), jelloMat);
  jSnout.position.set(0, 0.78, 0.39);
  jSnout.scale.set(1.0, 0.85, 1.35);
  jelloGroup.add(jSnout);
  bodyPivot.add(jelloGroup);

  // Floor vision cone wedge (aligned straight along +Z pointy snout!)
  const coneGeo = new THREE.CircleGeometry(7.2, 24, -THREE.MathUtils.degToRad(60), THREE.MathUtils.degToRad(120));
  const coneMat = new THREE.MeshBasicMaterial({
    color: glowCol,
    transparent: true,
    opacity: 0.11,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const visionCone = new THREE.Mesh(coneGeo, coneMat);
  visionCone.rotation.x = -Math.PI / 2;
  visionCone.rotation.z = -Math.PI / 2;
  visionCone.position.y = 0.04;
  visionCone.visible = false;
  root.add(visionCone);

  function setExpression(expr, blinkAmt = 0, dartX = 0, phase = 0) {
    for (const e of [eyeL, eyeR]) {
      e.normalGlow.visible = expr === 'normal' || expr === 'sneaky';
      e.saucer.visible = expr === 'wide' || expr === 'dazed';
      e.pupil.visible = expr === 'wide' || expr === 'dazed';
      e.smug.visible = expr === 'smug';
      if (expr === 'dazed') {
        // Mismatched wobbling eyes!
        const b = e.side < 0 ? Math.abs(Math.sin(phase * 3.1)) * 0.8 : Math.abs(Math.cos(phase * 2.3)) * 0.5;
        e.pupil.position.x = Math.sin(phase * 5 * e.side) * 0.036;
        e.pupil.position.y = Math.cos(phase * 4 * e.side) * 0.025;
        e.browLid.visible = true;
        e.browLid.rotation.z = e.side * 0.18;
        e.browLid.position.y = 0.088 - b * 0.06;
        e.browLid.scale.y = 0.65;
      } else if (expr === 'wide') {
        e.pupil.position.set(dartX * 0.032, 0, 0.052);
        e.browLid.visible = blinkAmt > 0.08;
        e.browLid.rotation.z = 0;
        e.browLid.position.y = 0.098 - blinkAmt * 0.095;
        e.browLid.scale.y = 0.45 + blinkAmt * 1.4;
      } else if (expr === 'sneaky') {
        e.browLid.visible = true;
        e.browLid.rotation.z = e.side * -0.36;
        e.browLid.position.y = 0.056;
        e.browLid.scale.y = 0.76;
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

  return {
    id,
    root,
    bodyPivot,
    tailPivot,
    headPivot,
    hatPivot,
    armL,
    armR,
    legL,
    legR,
    floorRing,
    carriedBriefcase,
    carriedKey,
    dizzyGroup,
    marshGroup,
    jelloGroup,
    jelloMat,
    visionCone,
    setExpression,
  };
}
