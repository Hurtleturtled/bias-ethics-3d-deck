import * as THREE from 'three';

/**
 * Generates a delicate scalloped ivory/warm-slate feather texture for the owl's breast & wings.
 */
function createFeatherTexture(baseHex = '#f5f1e6', fleckHex = '#6c7d94', bars = true) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  if (bars) {
    ctx.fillStyle = fleckHex;
    const rows = 14;
    const cols = 9;
    for (let r = 0; r < rows; r++) {
      const y = (r / rows) * 256;
      const offset = r % 2 === 0 ? 0 : 14;
      for (let col = -1; col < cols; col++) {
        const x = col * 30 + offset;
        ctx.globalAlpha = 0.22 + ((r * 7 + col * 13) % 5) * 0.04;
        ctx.beginPath();
        ctx.ellipse(x, y + 6, 9, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  // Soft vertical belly shadow gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, 'rgba(255,255,255,0.2)');
  grad.addColorStop(0.6, 'rgba(255,255,255,0.0)');
  grad.addColorStop(1, 'rgba(30,52,78,0.28)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a detailed humanlike golden-amber radial iris with a dark limbal ring.
 */
function createIrisTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const cx = 64, cy = 64;

  const bg = ctx.createRadialGradient(cx, cy, 8, cx, cy, 62);
  bg.addColorStop(0.0, '#ffe082');
  bg.addColorStop(0.42, '#f59e0b');
  bg.addColorStop(0.76, '#b45309');
  bg.addColorStop(0.92, '#3a220c');
  bg.addColorStop(1.0, '#1e1307');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 128, 128);

  // Delicate radial iris fibers
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 245, 200, 0.34)' : 'rgba(120, 53, 15, 0.32)';
    ctx.lineWidth = i % 3 === 0 ? 1.8 : 1.0;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 18, cy + Math.sin(a) * 18);
    ctx.lineTo(cx + Math.cos(a) * 56, cy + Math.sin(a) * 56);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Lightweight transparent foreground WebGL overlay that renders a sculpted 3D owl.
 * Because it lives in its own transparent canvas above the glassmorphic HTML panel,
 * the owl flies across the viewport, lands ON TOP of the panel's top glass rim,
 * looks around curiously, and scans its head & amber eyes side-to-side reading the 3D PDF paper!
 */
export class OwlOverlayAgent {
  constructor(canvas, getPanelRect, getSettings = null) {
    this.canvas = canvas;
    this.getPanelRect = getPanelRect;
    this.getSettings = getSettings || (() => ({}));
    this.state = 'hidden'; // hidden | flying-in | perched-look | reading | flying-out
    this.stateTime = 0;
    this.totalTime = 0;
    this.blinkTimer = 2.4;
    this.blinkAmt = 0;
    this.lastTs = 0;
    this.initialized = false;
    this.contextLost = false;
    this.rafId = null;

    // Keep the overlay canvas completely hidden until Node 06 summons the owl
    if (this.canvas) this.canvas.hidden = true;
  }

  init() {
    if (this.initialized || this.contextLost || !this.canvas) return;
    this.canvas.hidden = false;

    this.onContextLost = (e) => {
      e.preventDefault();
      this.contextLost = true;
      this.state = 'hidden';
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.canvas.hidden = true;
      console.warn('Owl overlay WebGL context lost; hiding overlay.');
    };
    this.canvas.addEventListener('webglcontextlost', this.onContextLost, false);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();

    // Orthographic-like crisp perspective camera in pixel-friendly world coordinates (1 unit ≈ 100px at z=0)
    this.aspect = window.innerWidth / window.innerHeight;
    this.viewHeight = 10;
    this.camera = new THREE.PerspectiveCamera(34, this.aspect, 0.5, 60);
    this.camera.position.set(0, 0, 16.3); // tan(17deg)*16.3 ≈ 4.98 -> exact half-height ~5 units

    // Cinematic warm/cool lighting matching the lecture's sapphire-and-amber palette
    this.scene.add(new THREE.HemisphereLight('#d8f1ff', '#1e293b', 1.1));
    const key = new THREE.DirectionalLight('#fff4dc', 2.0);
    key.position.set(-6, 8, 12);
    this.scene.add(key);

    const rimCyan = new THREE.DirectionalLight('#38bdf8', 1.55);
    rimCyan.position.set(7, 3, -6);
    this.scene.add(rimCyan);

    const rimAmber = new THREE.PointLight('#fbbf24', 9, 14, 1.5);
    rimAmber.position.set(-3, 2, 5);
    this.scene.add(rimAmber);

    this.buildOwl();
    this.owlRoot.visible = false;

    window.addEventListener('resize', this.handleResize);
    this.initialized = true;
  }

  screenToWorld(px, py) {
    const halfH = Math.tan(THREE.MathUtils.degToRad(this.camera.fov * 0.5)) * this.camera.position.z;
    const halfW = halfH * (window.innerWidth / window.innerHeight);
    const nx = (px / window.innerWidth) * 2 - 1;
    const ny = -(py / window.innerHeight) * 2 + 1;
    return new THREE.Vector3(nx * halfW, ny * halfH, 0);
  }

  getPerchWorldPos() {
    const rect = this.getPanelRect();
    if (!rect || rect.width === 0) {
      return new THREE.Vector3(0.4, 3.6, 0);
    }
    // Perch squarely ON TOP of the glass panel border so only the front claws hook over the rim
    return this.screenToWorld(rect.left + 148, rect.top - 1);
  }

  buildOwl() {
    this.owlRoot = new THREE.Group();
    this.owlBody = new THREE.Group();
    this.owlRoot.add(this.owlBody);

    const breastTex = createFeatherTexture('#f6f1e6', '#5f728a', true);
    const wingTex = createFeatherTexture('#7a8ea8', '#243449', true);
    const faceTex = createFeatherTexture('#fbf8f1', '#9db0c7', false);

    // Helper: creates a tapered curved individual feather vane (much richer than ellipsoids!)
    const makeFeatherGeo = (w = 0.14, h = 0.30, bend = 0.03) => {
      const shape = new THREE.Shape();
      shape.moveTo(0, h * 0.52);
      shape.bezierCurveTo(w * 0.62, h * 0.25, w * 0.56, -h * 0.28, 0, -h * 0.52);
      shape.bezierCurveTo(-w * 0.56, -h * 0.28, -w * 0.62, h * 0.25, 0, h * 0.52);
      const geo = new THREE.ShapeGeometry(shape, 8);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const px = pos.getX(i);
        const py = pos.getY(i);
        // Gentle cup curvature along width & length
        pos.setZ(i, -bend * (px / (w * 0.5)) ** 2 - bend * 0.5 * (py / (h * 0.5)) ** 2);
      }
      geo.computeVertexNormals();
      return geo;
    };

    const bodyMat = new THREE.MeshStandardMaterial({
      map: breastTex,
      roughness: 0.78,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    const creamFeatherMat = new THREE.MeshStandardMaterial({
      color: '#f7f2e8',
      roughness: 0.80,
      side: THREE.DoubleSide,
    });
    const speckFeatherMat = new THREE.MeshStandardMaterial({
      color: '#e6e0d4',
      roughness: 0.78,
      side: THREE.DoubleSide,
    });
    const wingMat = new THREE.MeshStandardMaterial({
      map: wingTex,
      roughness: 0.72,
      metalness: 0.05,
      side: THREE.DoubleSide,
    });
    const slateFeatherMat = new THREE.MeshStandardMaterial({
      color: '#5a6e87',
      roughness: 0.74,
      side: THREE.DoubleSide,
    });
    const darkMat = new THREE.MeshStandardMaterial({
      color: '#253449',
      roughness: 0.66,
      metalness: 0.08,
      side: THREE.DoubleSide,
    });
    const talonMat = new THREE.MeshStandardMaterial({
      color: '#d99640',
      roughness: 0.40,
      metalness: 0.25,
    });
    const clawTipMat = new THREE.MeshStandardMaterial({
      color: '#1e2430',
      roughness: 0.28,
      metalness: 0.4,
    });
    const faceMat = new THREE.MeshStandardMaterial({
      map: faceTex,
      roughness: 0.80,
      side: THREE.DoubleSide,
    });

    // 1) Inner core torso (smaller so individual layered feathers define the outer silhouette!)
    const coreGeo = new THREE.SphereGeometry(0.41, 24, 18);
    coreGeo.scale(0.84, 1.15, 0.76);
    const torsoCore = new THREE.Mesh(coreGeo, bodyMat);
    torsoCore.position.set(0, 0.62, -0.02);
    this.owlBody.add(torsoCore);

    // Individual overlapping breast & belly feather plumes (6 staggered scalloped rows!)
    const chestFeatherGeo = makeFeatherGeo(0.18, 0.24, 0.028);
    for (let r = 0; r < 6; r++) {
      const v = r / 5; // 0 = upper chest, 1 = lower belly
      const y = 0.94 - v * 0.62;
      const radX = 0.26 + Math.sin(v * Math.PI) * 0.125;
      const radZ = 0.24 + Math.sin(v * Math.PI) * 0.125;
      const count = 6 + (r >= 2 && r <= 4 ? 2 : 0);
      const span = 1.92;
      for (let i = 0; i < count; i++) {
        const u = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
        const ang = u * (span * 0.5) + (r % 2 === 0 ? 0.04 : -0.04);
        const f = new THREE.Mesh(
          chestFeatherGeo,
          (i + r) % 3 === 0 ? speckFeatherMat : r === 5 ? slateFeatherMat : creamFeatherMat
        );
        const sc = 0.88 + Math.sin(v * Math.PI) * 0.26;
        f.scale.setScalar(sc);
        f.position.set(Math.sin(ang) * radX, y, Math.cos(ang) * radZ + 0.02);
        f.rotation.y = ang;
        f.rotation.x = -0.16 + v * 0.22;
        this.owlBody.add(f);
      }
    }

    // Individual back/mantle scalloped slate feather rows
    const mantleFeatherGeo = makeFeatherGeo(0.18, 0.26, 0.025);
    for (let r = 0; r < 4; r++) {
      const y = 0.94 - r * 0.17;
      const count = 6;
      for (let i = 0; i < count; i++) {
        const u = (i / (count - 1)) * 2 - 1;
        const ang = Math.PI + u * 0.95;
        const f = new THREE.Mesh(mantleFeatherGeo, (i + r) % 2 === 0 ? wingMat : darkMat);
        f.position.set(Math.sin(ang) * 0.35, y, Math.cos(ang) * 0.31 - 0.02);
        f.rotation.y = ang;
        f.rotation.x = 0.12;
        this.owlBody.add(f);
      }
    }

    // 2) Layered 7-feather tapered tail fan
    this.tailGroup = new THREE.Group();
    this.tailGroup.position.set(0, 0.28, -0.24);
    const tailFeatherGeo = makeFeatherGeo(0.15, 0.56, 0.02);
    for (let i = -3; i <= 3; i++) {
      const f = new THREE.Mesh(tailFeatherGeo, Math.abs(i) % 2 === 0 ? darkMat : wingMat);
      const len = 1.0 - Math.abs(i) * 0.06;
      f.scale.set(0.95, len, 1);
      f.rotation.x = Math.PI * 0.28;
      f.rotation.z = i * 0.15;
      f.position.set(i * 0.072, -0.16, -0.12 - (3 - Math.abs(i)) * 0.012);
      this.tailGroup.add(f);
    }
    this.owlBody.add(this.tailGroup);

    // 3) Broad, rounded, lush owl wings (solid rounded shell + tightly shingled covert & primary feathers — NO spiky bat gaps!)
    const covertGeo = makeFeatherGeo(0.20, 0.25, 0.022);
    const broadPrimaryGeo = makeFeatherGeo(0.16, 0.44, 0.018);
    const makeWing = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.34, 0.89, -0.02);

      // Soft rounded sculpted wing silhouette core hugging the owl's flank
      const wingCoreGeo = new THREE.SphereGeometry(0.32, 20, 16);
      wingCoreGeo.scale(0.34, 1.38, 0.72);
      const wingCore = new THREE.Mesh(wingCoreGeo, wingMat);
      wingCore.position.set(side * 0.07, -0.34, -0.02);
      wingCore.rotation.z = side * 0.12;
      pivot.add(wingCore);

      // Tightly overlapping scalloped upper covert feathers (3 lush arched rows)
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const cf = new THREE.Mesh(covertGeo, (r + c) % 2 === 0 ? slateFeatherMat : wingMat);
          cf.scale.set(1.0 + r * 0.06, 0.92 + r * 0.08, 1);
          cf.position.set(side * (0.105 + r * 0.008), -0.10 - r * 0.15, 0.09 - c * 0.10);
          cf.rotation.y = side * (Math.PI * 0.48 - c * 0.08);
          cf.rotation.x = 0.06;
          cf.rotation.z = side * 0.10;
          pivot.add(cf);
        }
      }

      // Rounded overlapping flight feathers tucked along lower rear wing edge
      for (let i = 0; i < 5; i++) {
        const pf = new THREE.Mesh(broadPrimaryGeo, i % 2 === 0 ? darkMat : slateFeatherMat);
        const arch = Math.sin((i / 4) * Math.PI);
        pf.scale.set(1.08, 0.84 + arch * 0.24, 1);
        pf.position.set(side * 0.095, -0.44 - arch * 0.08, 0.09 - i * 0.055);
        pf.rotation.y = side * (Math.PI * 0.48 - i * 0.03);
        pf.rotation.z = side * 0.12;
        pivot.add(pf);
      }

      this.owlBody.add(pivot);
      return pivot;
    };
    this.wingLeft = makeWing(-1);
    this.wingRight = makeWing(1);

    // 4) Feathered thigh fluff & curved gripping talons with distinct claws!
    const thighFeatherGeo = makeFeatherGeo(0.16, 0.22, 0.025);
    [-0.17, 0.17].forEach((tx) => {
      for (let k = -1; k <= 1; k++) {
        const legF = new THREE.Mesh(thighFeatherGeo, creamFeatherMat);
        legF.position.set(tx + k * 0.045, 0.16, 0.13);
        legF.rotation.z = k * 0.16;
        this.owlBody.add(legF);
      }
      const foot = new THREE.Group();
      foot.position.set(tx, 0.045, 0.12);
      for (let toe = -1; toe <= 1; toe++) {
        const toeSeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.030, 0.11, 6, 8), talonMat);
        toeSeg.rotation.x = Math.PI * 0.46;
        toeSeg.rotation.z = toe * 0.34;
        toeSeg.position.set(toe * 0.052, -0.018, 0.045);
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.020, 0.085, 8), clawTipMat);
        claw.rotation.x = Math.PI * 0.80;
        claw.position.set(toe * 0.072, -0.068, 0.105);
        foot.add(toeSeg, claw);
      }
      this.owlBody.add(foot);
    });

    // 5) Expressive Feathered Head (clean natural contour — no doily ring!)
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 1.24, 0.04);

    const headGeo = new THREE.SphereGeometry(0.39, 28, 22);
    headGeo.scale(1.08, 0.92, 0.90);
    const headMesh = new THREE.Mesh(headGeo, wingMat);
    this.headGroup.add(headMesh);

    // Subtle soft throat/collar ruff blending head into chest
    const ruffGeo = makeFeatherGeo(0.16, 0.20, 0.022);
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.32;
      const rf = new THREE.Mesh(ruffGeo, Math.abs(i) % 2 === 0 ? creamFeatherMat : speckFeatherMat);
      rf.position.set(Math.sin(a) * 0.32, -0.32 - Math.abs(i) * 0.008, Math.cos(a) * 0.28);
      rf.rotation.y = a;
      rf.rotation.x = -0.22;
      this.headGroup.add(rf);
    }

    // Heart-shaped luminous facial disc with sleek dark rim border
    [-0.145, 0.145].forEach((fx) => {
      const rim = new THREE.Mesh(new THREE.CircleGeometry(0.242, 28), darkMat);
      rim.position.set(fx, -0.01, 0.336);
      rim.rotation.y = fx < 0 ? -0.14 : 0.14;
      this.headGroup.add(rim);

      const disc = new THREE.Mesh(new THREE.CircleGeometry(0.220, 28), faceMat);
      disc.position.set(fx, -0.01, 0.346);
      disc.rotation.y = fx < 0 ? -0.14 : 0.14;
      this.headGroup.add(disc);
    });
    const bridge = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 12), faceMat);
    bridge.scale.set(0.75, 1.25, 0.3);
    bridge.position.set(0, -0.09, 0.336);
    this.headGroup.add(bridge);

    // Soft feathered brow ridges (gentle slight thoughtful V — NOT angry!)
    this.brows = [];
    [-0.155, 0.155].forEach((bx, i) => {
      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.16, 6, 10), darkMat);
      brow.position.set(bx, 0.175, 0.39);
      brow.rotation.z = Math.PI * 0.5 + (i === 0 ? -0.09 : 0.09);
      this.headGroup.add(brow);
      this.brows.push(brow);
    });

    // Multi-layered curved plumicorn ear tufts (3 individual feathers per tuft!)
    const tuftFeatherGeo = makeFeatherGeo(0.11, 0.30, 0.02);
    [-1, 1].forEach((side) => {
      const tg = new THREE.Group();
      tg.position.set(side * 0.27, 0.30, 0.05);
      for (let k = 0; k < 3; k++) {
        const tf = new THREE.Mesh(tuftFeatherGeo, k === 1 ? wingMat : darkMat);
        tf.scale.set(0.9 - k * 0.14, 1.05 - k * 0.14, 1);
        tf.position.set(side * k * 0.038, k * 0.025, -k * 0.022);
        tf.rotation.z = -side * (0.28 + k * 0.14);
        tf.rotation.y = side * 0.22;
        tg.add(tf);
      }
      this.headGroup.add(tg);
    });

    // Humanlike expressive eyes: wide off-white glossy sclera + radial golden-amber iris + upper & lower squinting lids
    this.pupils = [];
    this.eyelids = [];
    this.lowerLids = [];
    const scleraMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.14, metalness: 0.02 });
    const irisTex = createIrisTexture();
    const irisMat = new THREE.MeshBasicMaterial({ map: irisTex });
    const pupilMat = new THREE.MeshStandardMaterial({ color: '#060911', roughness: 0.04, metalness: 0.55 });
    const glintMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });

    [-0.155, 0.155].forEach((ex) => {
      const socket = new THREE.Group();
      socket.position.set(ex, 0.02, 0.335);
      socket.rotation.y = ex < 0 ? -0.11 : 0.11;

      const sclera = new THREE.Mesh(new THREE.CircleGeometry(0.145, 32), scleraMat);
      sclera.scale.set(1.06, 0.96, 1);
      sclera.position.z = 0.026;
      socket.add(sclera);

      const gazeGroup = new THREE.Group();
      gazeGroup.position.z = 0.036;
      const iris = new THREE.Mesh(new THREE.CircleGeometry(0.088, 28), irisMat);
      const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.052, 24), pupilMat);
      pupil.position.z = 0.004;
      const glint1 = new THREE.Mesh(new THREE.CircleGeometry(0.021, 12), glintMat);
      glint1.position.set(-0.024, 0.026, 0.008);
      const glint2 = new THREE.Mesh(new THREE.CircleGeometry(0.010, 10), glintMat);
      glint2.position.set(0.022, -0.020, 0.008);
      gazeGroup.add(iris, pupil, glint1, glint2);
      socket.add(gazeGroup);
      this.pupils.push(gazeGroup);

      // Upper eyelid (blink + slight thoughtful squint)
      const upperLid = new THREE.Mesh(
        new THREE.PlaneGeometry(0.32, 0.28),
        new THREE.MeshStandardMaterial({ color: '#70839e', roughness: 0.78 })
      );
      upperLid.position.set(0, 0.145, 0.048);
      upperLid.scale.y = 0.08;
      socket.add(upperLid);
      this.eyelids.push(upperLid);

      // Lower eyelid (subtle upward squint when concentrating hard on reading!)
      const lowerLid = new THREE.Mesh(
        new THREE.PlaneGeometry(0.32, 0.18),
        new THREE.MeshStandardMaterial({ color: '#d7d1c5', roughness: 0.80 })
      );
      lowerLid.position.set(0, -0.145, 0.048);
      lowerLid.scale.y = 0.05;
      socket.add(lowerLid);
      this.lowerLids.push(lowerLid);

      this.headGroup.add(socket);
    });

    // Small sculpted hooked bronze beak
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.064, 0.18, 12), talonMat);
    beak.rotation.x = Math.PI * 0.72;
    beak.position.set(0, -0.10, 0.425);
    this.headGroup.add(beak);

    this.owlBody.add(this.headGroup);
    this.owlRoot.scale.setScalar(0.54);
    this.scene.add(this.owlRoot);

    // Subtle tiny landing puff ring when talons touch the glass panel
    const ringGeo = new THREE.RingGeometry(0.18, 0.25, 32);
    this.landingRingMat = new THREE.MeshBasicMaterial({
      color: '#7dd3fc',
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    this.landingRing = new THREE.Mesh(ringGeo, this.landingRingMat);
    this.landingRing.rotation.x = Math.PI * 0.44;
    this.scene.add(this.landingRing);
    this.ringProgress = 1;
  }

  enter() {
    if (this.getSettings().owlEnabled === false) {
      this.exit();
      return;
    }
    if (this.contextLost) return;
    if (!this.initialized) {
      try {
        this.init();
      } catch (err) {
        this.contextLost = true;
        if (this.canvas) this.canvas.hidden = true;
        console.warn('Owl overlay WebGL failed to initialize; hiding overlay.', err);
        return;
      }
    }
    this.canvas.hidden = false;
    this.state = 'flying-in';
    this.stateTime = 0;
    this.lastTs = 0;
    this.owlRoot.visible = true;
    this.ringProgress = 1;
    this.landingRingMat.opacity = 0;
    if (!this.rafId) {
      this.rafId = requestAnimationFrame(this.animate);
    }
  }

  exit() {
    if (!this.initialized || this.state === 'hidden' || this.state === 'flying-out') return;
    this.state = 'flying-out';
    this.stateTime = 0;
    this.exitFrom = this.owlRoot.position.clone();
  }

  replay() {
    this.enter();
  }

  handleResize = () => {
    if (!this.initialized || !this.renderer) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  animate = (ts) => {
    const s = this.getSettings();
    if (this.state === 'hidden' || this.contextLost || s.owlEnabled === false) {
      if (this.renderer) this.renderer.clear();
      if (this.canvas) this.canvas.hidden = true;
      this.state = 'hidden';
      this.rafId = null;
      return;
    }

    this.rafId = requestAnimationFrame(this.animate);
    const dt = this.lastTs ? Math.min(0.12, (ts - this.lastTs) / 1000) : 0.016;
    this.lastTs = ts;
    const readSpeed = s.owlReadSpeed ?? 1.0;
    const scaledDt = this.state === 'reading' ? dt * readSpeed : dt;
    this.totalTime += scaledDt;
    this.stateTime += scaledDt;
    if (this.owlRoot) this.owlRoot.scale.setScalar(s.owlScale ?? 0.54);
    const perch = this.getPerchWorldPos();

    // Natural blinking scheduler
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blinkAmt = 1.0;
      this.blinkTimer = 2.6 + Math.random() * 2.8;
    }
    this.blinkAmt = Math.max(0, this.blinkAmt - dt * 6.5);
    const blinkVal = Math.sin(this.blinkAmt * Math.PI);
    const targetSquint = this.state === 'reading' && (this.stateTime % 9.5) < 7.6 ? 1 : 0;
    this.readSquint = (this.readSquint || 0) + (targetSquint - (this.readSquint || 0)) * 0.08;
    const upperAmt = Math.max(blinkVal * 1.02, this.readSquint * 0.24);
    this.eyelids.forEach((lid) => {
      lid.scale.y = Math.max(0.01, upperAmt);
      lid.position.y = 0.145 - upperAmt * 0.135;
    });
    if (this.lowerLids) {
      const lowerAmt = this.readSquint * 0.28 + blinkVal * 0.12;
      this.lowerLids.forEach((lid) => {
        lid.scale.y = Math.max(0.01, lowerAmt);
        lid.position.y = -0.145 + lowerAmt * 0.088;
      });
    }

    // Landing puff ring animation
    if (this.ringProgress < 1) {
      this.ringProgress = Math.min(1, this.ringProgress + dt * 2.2);
      this.landingRing.position.set(perch.x, perch.y, perch.z);
      this.landingRing.scale.setScalar(0.8 + this.ringProgress * 2.6);
      this.landingRingMat.opacity = (1 - this.ringProgress) * 0.6;
    } else {
      this.landingRingMat.opacity = 0;
    }

    let pupilX = 0;
    let pupilY = 0;

    if (this.state === 'flying-in') {
      const dur = 1.48;
      const p = Math.min(1, this.stateTime / dur);
      const e = 1 - Math.pow(1 - p, 3);

      // Swoop gracefully in from upper-left offscreen with a gentle banking curve
      const start = new THREE.Vector3(-8.8, 5.2, 2.2);
      const ctrl = new THREE.Vector3(-2.6, 4.9, 1.4);
      const inv = 1 - e;
      this.owlRoot.position.set(
        inv * inv * start.x + 2 * inv * e * ctrl.x + e * e * perch.x,
        inv * inv * start.y + 2 * inv * e * ctrl.y + e * e * perch.y,
        inv * inv * start.z + 2 * inv * e * ctrl.z + e * e * perch.z
      );

      // Vigorous smooth flapping, slowing into a landing flare
      const flapSpeed = 19 - e * 6;
      const flap = Math.sin(this.totalTime * flapSpeed) * (1 - e * 0.25);
      this.wingLeft.rotation.z = -1.1 + flap * 0.85;
      this.wingRight.rotation.z = 1.1 - flap * 0.85;
      this.wingLeft.rotation.x = 0.25;
      this.wingRight.rotation.x = 0.25;

      this.owlBody.rotation.set(0.32 * (1 - e), 0.35 * (1 - e), -0.22 * (1 - e));
      this.tailGroup.rotation.x = -0.35 * (1 - e);
      this.headGroup.rotation.set(0.06, 0.25, 0);

      if (p >= 1) {
        this.state = 'perched-look';
        this.stateTime = 0;
        this.ringProgress = 0;
      }
    } else if (this.state === 'perched-look') {
      // Soft landing bounce & wings folding cleanly
      const t = this.stateTime;
      const bounce = Math.exp(-t * 6.5) * Math.sin(t * 16) * 0.14;
      this.owlRoot.position.set(perch.x, perch.y + Math.abs(bounce), perch.z);

      const fold = Math.min(1, t * 2.8);
      this.wingLeft.rotation.z = THREE.MathUtils.lerp(-0.9, 0.08, fold);
      this.wingRight.rotation.z = THREE.MathUtils.lerp(0.9, -0.08, fold);
      this.wingLeft.rotation.x = THREE.MathUtils.lerp(0.25, 0, fold);
      this.wingRight.rotation.x = THREE.MathUtils.lerp(0.25, 0, fold);
      this.owlBody.rotation.set(Math.sin(t * 2.0) * 0.025, -0.1, 0);
      this.tailGroup.rotation.x = 0;

      // Inquisitive looking-around sequence: right → center (audience) → curious tilt → left toward PDF!
      if (t < 0.85) {
        this.headGroup.rotation.y = THREE.MathUtils.lerp(0.2, 0.48, t / 0.85);
        this.headGroup.rotation.z = THREE.MathUtils.lerp(0, -0.18, t / 0.85);
        pupilX = 0.022;
      } else if (t < 1.6) {
        const k = (t - 0.85) / 0.75;
        this.headGroup.rotation.y = THREE.MathUtils.lerp(0.48, -0.04, k);
        this.headGroup.rotation.z = THREE.MathUtils.lerp(-0.18, 0.22, k);
        pupilX = 0;
        pupilY = 0.008;
      } else {
        const k = Math.min(1, (t - 1.6) / 0.75);
        this.headGroup.rotation.y = THREE.MathUtils.lerp(-0.04, -0.58, k);
        this.headGroup.rotation.z = THREE.MathUtils.lerp(0.22, 0.04, k);
        pupilX = -0.028;
      }

      if (t >= 2.55) {
        this.state = 'reading';
        this.stateTime = 0;
      }
    } else if (this.state === 'reading') {
      // Locked onto perch rim with subtle gentle breathing
      const t = this.stateTime;
      this.owlRoot.position.set(perch.x, perch.y, perch.z);
      this.owlBody.scale.set(1, 1 + Math.sin(t * 2.1) * 0.018, 1);
      // Clearly lean over toward the floating paper on the left while gripping the glass rim!
      const cycle = t % 9.5;
      const isReading = cycle < 7.6;
      const targetLeanX = isReading ? 0.24 : 0.04;
      const targetLeanZ = isReading ? 0.14 : -0.02;
      const targetBodyY = isReading ? -0.34 : -0.04;
      this.owlBody.rotation.x += (targetLeanX - this.owlBody.rotation.x) * 0.08;
      this.owlBody.rotation.z += (targetLeanZ - this.owlBody.rotation.z) * 0.08;
      this.owlBody.rotation.y += (targetBodyY - this.owlBody.rotation.y) * 0.08;
      this.wingLeft.rotation.z = 0.08 + Math.sin(t * 1.4) * 0.015;
      this.wingRight.rotation.z = -0.08 - Math.sin(t * 1.4) * 0.015;

      // Expressive brow ridges tilt gently in a thoughtful V while concentrating, relax when glancing up
      if (this.brows) {
        const browTargetY = isReading ? 0.168 : 0.195;
        this.brows.forEach((b, bi) => {
          b.position.y += (browTargetY - b.position.y) * 0.1;
          const tilt = isReading ? (bi === 0 ? -0.10 : 0.10) : (bi === 0 ? 0.04 : -0.04);
          b.rotation.z += (Math.PI * 0.5 + tilt - b.rotation.z) * 0.1;
        });
      }

      if (isReading) {
        // 4 lines scanned briskly left-to-right across the PDF page with clear humanlike gaze sweep!
        const lineDur = 1.9;
        const lineIdx = Math.floor(cycle / lineDur); // 0..3
        const lineProg = (cycle % lineDur) / lineDur;
        // Smooth read across line + quick carriage-return snap back to next line start
        const scan = lineProg < 0.84 ? lineProg / 0.84 : 1 - (lineProg - 0.84) / 0.16;
        const targetYaw = -0.62 + scan * 0.30;
        const targetPitch = 0.12 + lineIdx * -0.075;
        this.headGroup.rotation.y += (targetYaw - this.headGroup.rotation.y) * 0.16;
        this.headGroup.rotation.x += (targetPitch - this.headGroup.rotation.x) * 0.16;
        this.headGroup.rotation.z += (0.06 * Math.sin(lineProg * Math.PI) - this.headGroup.rotation.z) * 0.12;
        // Wide unmistakable iris+pupil excursion inside the white sclera
        pupilX = -0.052 + scan * 0.098;
        pupilY = -0.016 - lineIdx * 0.008;
      } else {
        // Brief knowing glance back toward the audience before looping!
        this.headGroup.rotation.y += (0.06 - this.headGroup.rotation.y) * 0.09;
        this.headGroup.rotation.x += (-0.04 - this.headGroup.rotation.x) * 0.09;
        this.headGroup.rotation.z += (0.14 - this.headGroup.rotation.z) * 0.09;
        pupilX = 0;
        pupilY = 0.01;
      }
    } else if (this.state === 'flying-out') {
      const dur = 0.88;
      const p = Math.min(1, this.stateTime / dur);
      const e = p * p;
      this.owlRoot.position.set(
        this.exitFrom.x - e * 4.5,
        this.exitFrom.y + e * 6.5,
        this.exitFrom.z + e * 2.0
      );
      const flap = Math.sin(this.totalTime * 22);
      this.wingLeft.rotation.z = -1.15 + flap * 0.85;
      this.wingRight.rotation.z = 1.15 - flap * 0.85;
      this.owlBody.rotation.set(0.38, -0.45, 0.25);

      if (p >= 1) {
        this.state = 'hidden';
        this.owlRoot.visible = false;
        this.renderer.clear();
        this.canvas.hidden = true;
        if (this.rafId) {
          cancelAnimationFrame(this.rafId);
          this.rafId = null;
        }
        return;
      }
    }

    // Apply subtle tracking pupil offsets inside both eye sockets
    this.pupils.forEach((pg) => {
      pg.position.x = pupilX;
      pg.position.y = pupilY;
    });

    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('resize', this.handleResize);
    if (this.canvas && this.onContextLost) {
      this.canvas.removeEventListener('webglcontextlost', this.onContextLost);
    }
    if (this.renderer) this.renderer.dispose();
  }
}
