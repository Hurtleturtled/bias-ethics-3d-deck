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
  constructor(canvas, getPanelRect) {
    this.canvas = canvas;
    this.getPanelRect = getPanelRect;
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
    // Perch cleanly along the top edge of the glassmorphic text box, clear of header & panel controls
    return this.screenToWorld(rect.left + 148, rect.top + 13);
  }

  buildOwl() {
    this.owlRoot = new THREE.Group();
    this.owlBody = new THREE.Group();
    this.owlRoot.add(this.owlBody);

    const breastTex = createFeatherTexture('#f6f1e6', '#5f728a', true);
    const wingTex = createFeatherTexture('#8194ad', '#2c3d54', true);
    const faceTex = createFeatherTexture('#fbf8f1', '#9db0c7', false);

    const bodyMat = new THREE.MeshStandardMaterial({
      map: breastTex,
      roughness: 0.72,
      metalness: 0.04,
    });
    const wingMat = new THREE.MeshStandardMaterial({
      map: wingTex,
      roughness: 0.68,
      metalness: 0.08,
    });
    const darkMat = new THREE.MeshStandardMaterial({
      color: '#233247',
      roughness: 0.6,
      metalness: 0.12,
    });
    const talonMat = new THREE.MeshStandardMaterial({
      color: '#d99640',
      roughness: 0.42,
      metalness: 0.25,
    });
    const faceMat = new THREE.MeshStandardMaterial({
      map: faceTex,
      roughness: 0.78,
    });

    // 1) Torso (plump, sculpted snowy-owl egg silhouette)
    const torsoGeo = new THREE.SphereGeometry(0.48, 32, 24);
    torsoGeo.scale(0.88, 1.18, 0.82);
    const torso = new THREE.Mesh(torsoGeo, bodyMat);
    torso.position.set(0, 0.62, 0);
    this.owlBody.add(torso);

    // Subtle dark mantle over upper back/shoulders
    const mantleGeo = new THREE.SphereGeometry(0.46, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.52);
    const mantle = new THREE.Mesh(mantleGeo, wingMat);
    mantle.scale.set(0.92, 0.88, 0.84);
    mantle.rotation.x = -0.35;
    mantle.position.set(0, 0.84, -0.05);
    this.owlBody.add(mantle);

    // 2) Fanned tail feathers
    this.tailGroup = new THREE.Group();
    this.tailGroup.position.set(0, 0.24, -0.26);
    for (let i = -2; i <= 2; i++) {
      const fGeo = new THREE.ConeGeometry(0.11, 0.58, 10);
      fGeo.scale(1, 1, 0.25);
      const feather = new THREE.Mesh(fGeo, i % 2 === 0 ? darkMat : wingMat);
      feather.rotation.x = Math.PI * 0.76;
      feather.rotation.z = i * 0.14;
      feather.position.set(i * 0.085, -0.14, -0.1);
      this.tailGroup.add(feather);
    }
    this.owlBody.add(this.tailGroup);

    // 3) Articulated Left & Right Wings (shoulder pivot -> inner + outer primary sweep!)
    const makeWing = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.35, 0.90, -0.02);

      const upperGeo = new THREE.SphereGeometry(0.30, 20, 14);
      upperGeo.scale(0.52, 1.32, 0.22);
      const upper = new THREE.Mesh(upperGeo, wingMat);
      upper.position.set(side * 0.08, -0.32, 0.02);
      upper.rotation.z = side * 0.08;
      pivot.add(upper);

      // Swept primary flight feather fan
      for (let i = 0; i < 4; i++) {
        const pfGeo = new THREE.ConeGeometry(0.075, 0.44 + i * 0.055, 8);
        pfGeo.scale(1, 1, 0.18);
        const pf = new THREE.Mesh(pfGeo, i % 2 === 0 ? darkMat : wingMat);
        pf.position.set(side * (0.09 + i * 0.042), -0.45 + i * 0.03, -0.04);
        pf.rotation.z = side * (0.06 + i * 0.04);
        pf.rotation.x = Math.PI;
        pivot.add(pf);
      }

      this.owlBody.add(pivot);
      return pivot;
    };
    this.wingLeft = makeWing(-1);
    this.wingRight = makeWing(1);

    // 4) Gripping talons (sit directly ON top glass border of #node-panel!)
    [-0.17, 0.17].forEach((tx) => {
      const foot = new THREE.Group();
      foot.position.set(tx, 0.06, 0.12);
      for (let toe = -1; toe <= 1; toe++) {
        const claw = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.14, 6, 8), talonMat);
        claw.rotation.x = Math.PI * 0.44;
        claw.rotation.z = toe * 0.34;
        claw.position.set(toe * 0.055, -0.02, 0.05);
        foot.add(claw);
      }
      this.owlBody.add(foot);
    });

    // 5) Expressive Articulated Head
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 1.24, 0.04);

    const headGeo = new THREE.SphereGeometry(0.41, 32, 24);
    headGeo.scale(1.06, 0.9, 0.92);
    const headMesh = new THREE.Mesh(headGeo, wingMat);
    this.headGroup.add(headMesh);

    // Fluffy chest ruff collar (cartoony tactile feather layer!)
    for (let i = -3; i <= 3; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 10), faceMat);
      puff.scale.set(1.0, 0.72, 0.65);
      puff.position.set(i * 0.088, -0.34 - Math.abs(i) * 0.015, 0.25 - Math.abs(i) * 0.028);
      this.headGroup.add(puff);
    }

    // Heart-shaped luminous facial disc with layered dark rim border
    [-0.145, 0.145].forEach((fx) => {
      const rim = new THREE.Mesh(new THREE.CircleGeometry(0.245, 28), darkMat);
      rim.position.set(fx, -0.01, 0.342);
      rim.rotation.y = fx < 0 ? -0.14 : 0.14;
      this.headGroup.add(rim);

      const disc = new THREE.Mesh(new THREE.CircleGeometry(0.222, 28), faceMat);
      disc.position.set(fx, -0.01, 0.352);
      disc.rotation.y = fx < 0 ? -0.14 : 0.14;
      this.headGroup.add(disc);
    });
    const bridge = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), faceMat);
    bridge.scale.set(0.75, 1.25, 0.3);
    bridge.position.set(0, -0.09, 0.34);
    this.headGroup.add(bridge);

    // Expressive feathered brow ridges + ear tufts (articulate when reading vs. glancing!)
    this.brows = [];
    [-0.16, 0.16].forEach((bx, i) => {
      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.17, 6, 10), darkMat);
      brow.position.set(bx, 0.175, 0.39);
      brow.rotation.z = Math.PI * 0.5 + (i === 0 ? -0.16 : 0.16);
      this.headGroup.add(brow);
      this.brows.push(brow);
    });

    [-0.29, 0.29].forEach((ex, i) => {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.32, 12), darkMat);
      tuft.position.set(ex, 0.35, 0.04);
      tuft.rotation.z = i === 0 ? 0.34 : -0.34;
      tuft.rotation.x = 0.12;
      this.headGroup.add(tuft);
    });

    // Humanlike expressive eyes: wide off-white glossy sclera + radial golden-amber iris + pupil + double specular catchlight!
    this.pupils = [];
    this.eyelids = [];
    const scleraMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.14, metalness: 0.02 });
    const irisTex = createIrisTexture();
    const irisMat = new THREE.MeshBasicMaterial({ map: irisTex });
    const pupilMat = new THREE.MeshStandardMaterial({ color: '#060911', roughness: 0.04, metalness: 0.55 });
    const glintMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });

    [-0.155, 0.155].forEach((ex) => {
      const socket = new THREE.Group();
      socket.position.set(ex, 0.02, 0.335);
      socket.rotation.y = ex < 0 ? -0.11 : 0.11;

      // Wide sclera oval makes gaze direction unmistakable from across the room!
      const sclera = new THREE.Mesh(new THREE.CircleGeometry(0.145, 32), scleraMat);
      sclera.scale.set(1.06, 0.96, 1);
      sclera.position.z = 0.026;
      socket.add(sclera);

      // Movable iris + pupil + glossy double catchlight group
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

      // Curved upper eyelid for blinking & thoughtful squinting while reading
      const lid = new THREE.Mesh(
        new THREE.PlaneGeometry(0.32, 0.28),
        new THREE.MeshStandardMaterial({ color: '#7588a3', roughness: 0.75 })
      );
      lid.position.set(0, 0.145, 0.048);
      lid.scale.y = 0.08;
      socket.add(lid);
      this.eyelids.push(lid);

      this.headGroup.add(socket);
    });

    // Small sculpted hooked bronze beak
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.18, 12), talonMat);
    beak.rotation.x = Math.PI * 0.70;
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
    if (this.state === 'hidden' || this.contextLost) {
      if (this.renderer) this.renderer.clear();
      if (this.canvas) this.canvas.hidden = true;
      this.rafId = null;
      return;
    }

    this.rafId = requestAnimationFrame(this.animate);
    const dt = this.lastTs ? Math.min(0.12, (ts - this.lastTs) / 1000) : 0.016;
    this.lastTs = ts;
    this.totalTime += dt;

    this.stateTime += dt;
    const perch = this.getPerchWorldPos();

    // Natural blinking scheduler
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blinkAmt = 1.0;
      this.blinkTimer = 2.6 + Math.random() * 2.8;
    }
    this.blinkAmt = Math.max(0, this.blinkAmt - dt * 6.5);
    const lidScale = Math.sin(this.blinkAmt * Math.PI);
    this.eyelids.forEach((lid) => {
      lid.scale.y = Math.max(0.01, lidScale * 1.02);
      lid.position.y = 0.13 - lidScale * 0.13;
    });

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

      // Expressive brow ridges furrow slightly when concentrating, lift when glancing at the room
      if (this.brows) {
        const browTargetY = isReading ? 0.155 : 0.20;
        this.brows.forEach((b, bi) => {
          b.position.y += (browTargetY - b.position.y) * 0.1;
          const tilt = isReading ? (bi === 0 ? -0.26 : 0.26) : (bi === 0 ? 0.08 : -0.08);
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
