import * as THREE from 'three';

function seededRand(seed) {
  let s = (seed * 9301 + 49297) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Generates a real tangent-space normalMap from a grayscale height canvas using Sobel filters.
 */
function heightToNormalTexture(heightCanvas, strength = 2.6, repeatX = true) {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const src = heightCanvas.getContext('2d').getImageData(0, 0, w, h).data;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d');
  const dst = outCtx.createImageData(w, h);

  const sample = (x, y) => {
    const wx = repeatX ? ((x % w) + w) % w : Math.max(0, Math.min(w - 1, x));
    const wy = Math.max(0, Math.min(h - 1, y));
    return src[(wy * w + wx) * 4] / 255.0;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const invLen = 1.0 / Math.hypot(dx, dy, dz);

      const i = (y * w + x) * 4;
      dst.data[i] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      dst.data[i + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      dst.data[i + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      dst.data[i + 3] = 255;
    }
  }
  outCtx.putImageData(dst, 0, 0);
  const tex = new THREE.CanvasTexture(outCanvas);
  if (repeatX) tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates an IBL PMREM environment map mimicking soft warm/cool celestial studio panels
 * so every metallic ring, crystal sphere, moon, hammer, and pawn catches realistic AAA reflections.
 */
export function createCelestialEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#071226');

  // Warm key softbox (left/top)
  const warmPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffdfa0').multiplyScalar(2.6), side: THREE.DoubleSide })
  );
  warmPanel.position.set(-14, 9, 8);
  warmPanel.lookAt(0, 0, 0);
  envScene.add(warmPanel);

  // Cool cyan rim softbox (right/top)
  const coolPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 9),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#6ee7ff').multiplyScalar(2.8), side: THREE.DoubleSide })
  );
  coolPanel.position.set(14, 7, 10);
  coolPanel.lookAt(0, 0, 0);
  envScene.add(coolPanel);

  // Overhead horizon strip
  const skyStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 6),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#c8e8ff').multiplyScalar(1.8), side: THREE.DoubleSide })
  );
  skyStrip.position.set(0, 16, -6);
  skyStrip.lookAt(0, 0, 0);
  envScene.add(skyStrip);

  // Subtle floor bounce strip
  const bounce = new THREE.Mesh(
    new THREE.PlaneGeometry(32, 32),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#132c4a').multiplyScalar(0.9), side: THREE.DoubleSide })
  );
  bounce.rotation.x = -Math.PI / 2;
  bounce.position.y = -12;
  envScene.add(bounce);

  // Back zenith glint
  const backGlint = new THREE.Mesh(
    new THREE.SphereGeometry(2.6, 16, 12),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff5e0').multiplyScalar(3.5) })
  );
  backGlint.position.set(-6, 5, -16);
  envScene.add(backGlint);

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return envRT.texture;
}

/**
 * Multi-layer PBR texture suite for celestial crystal spheres (albedo, normal, roughness, emissive).
 */
export function createAAASphereTextures(hexColor, seed = 1, isAnchor = false, preset = 'celestial-glass') {
  const W = 512;
  const H = 256;
  const rand = seededRand(seed * 97 + preset.length * 19);
  const base = new THREE.Color(hexColor);
  const hsl = { h: 0, s: 0, l: 0 };
  base.getHSL(hsl);

  const albedoC = document.createElement('canvas');
  albedoC.width = W;
  albedoC.height = H;
  const aCtx = albedoC.getContext('2d');

  const roughC = document.createElement('canvas');
  roughC.width = W;
  roughC.height = H;
  const rCtx = roughC.getContext('2d');

  const emC = document.createElement('canvas');
  emC.width = W;
  emC.height = H;
  const eCtx = emC.getContext('2d');

  const hC = document.createElement('canvas');
  hC.width = W;
  hC.height = H;
  const hCtx = hC.getContext('2d');

  // Base gradient fill tailored to preset
  const gA = aCtx.createLinearGradient(0, 0, 0, H);
  if (preset === 'rocky-crust') {
    gA.addColorStop(0, `hsl(${(hsl.h * 360 + 8) % 360}, 32%, 28%)`);
    gA.addColorStop(0.5, `hsl(${hsl.h * 360}, 36%, 22%)`);
    gA.addColorStop(1, `hsl(${(hsl.h * 360 + 348) % 360}, 28%, 16%)`);
  } else if (preset === 'volcanic-basalt') {
    gA.addColorStop(0, `hsl(${hsl.h * 360}, 22%, 14%)`);
    gA.addColorStop(0.5, `hsl(${hsl.h * 360}, 28%, 11%)`);
    gA.addColorStop(1, `hsl(${hsl.h * 360}, 20%, 8%)`);
  } else if (preset === 'brushed-obsidian') {
    gA.addColorStop(0, `hsl(${hsl.h * 360}, 28%, 12%)`);
    gA.addColorStop(0.5, `hsl(${hsl.h * 360}, 40%, 19%)`);
    gA.addColorStop(1, `hsl(${hsl.h * 360}, 24%, 9%)`);
  } else if (preset === 'gilded-astrolabe') {
    gA.addColorStop(0, `hsl(${hsl.h * 360}, 68%, 26%)`);
    gA.addColorStop(0.5, `hsl(${hsl.h * 360}, 78%, 42%)`);
    gA.addColorStop(1, `hsl(${hsl.h * 360}, 62%, 18%)`);
  } else if (preset === 'frosted-quartz') {
    gA.addColorStop(0, `hsl(${hsl.h * 360}, 52%, 34%)`);
    gA.addColorStop(0.5, `hsl(${hsl.h * 360}, 62%, 52%)`);
    gA.addColorStop(1, `hsl(${hsl.h * 360}, 45%, 24%)`);
  } else if (preset === 'minimal-matte') {
    gA.addColorStop(0, `hsl(${hsl.h * 360}, 46%, 28%)`);
    gA.addColorStop(0.5, `hsl(${hsl.h * 360}, 52%, 34%)`);
    gA.addColorStop(1, `hsl(${hsl.h * 360}, 44%, 22%)`);
  } else {
    // celestial-glass
    gA.addColorStop(0, `hsl(${hsl.h * 360}, 62%, 22%)`);
    gA.addColorStop(0.5, `hsl(${(hsl.h * 360 + 16) % 360}, 72%, 32%)`);
    gA.addColorStop(1, `hsl(${(hsl.h * 360 + 340) % 360}, 58%, 16%)`);
  }
  aCtx.fillStyle = gA;
  aCtx.fillRect(0, 0, W, H);

  const isRocky = preset === 'rocky-crust' || preset === 'volcanic-basalt';
  rCtx.fillStyle = isRocky ? '#c8c8c8' : preset === 'frosted-quartz' ? '#969696' : preset === 'minimal-matte' ? '#d4d4d4' : '#585858';
  rCtx.fillRect(0, 0, W, H);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, W, H);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, W, H);

  if (isRocky) {
    // Seamless multi-octave rocky crust / volcanic basalt heightfield (NO latitude/longitude cuts!)
    const hImg = hCtx.createImageData(W, H);
    const aImg = aCtx.createImageData(W, H);
    const rImg = rCtx.createImageData(W, H);
    const eImg = eCtx.createImageData(W, H);
    const hd = hImg.data;
    const ad = aImg.data;
    const rd = rImg.data;
    const ed = eImg.data;
    const pOff = (seed % 97) * 1.73;

    const hash2 = (ix, iy) => {
      const n = Math.sin(ix * 127.1 + iy * 311.7 + pOff) * 43758.5453123;
      return n - Math.floor(n);
    };
    const vnoise = (u, v, fx, fy) => {
      const x = u * fx;
      const y = v * fy;
      const ix = Math.floor(x);
      const iy = Math.floor(y);
      const tx = x - ix;
      const ty = y - iy;
      const sx = tx * tx * (3 - 2 * tx);
      const sy = ty * ty * (3 - 2 * ty);
      const a = hash2(ix % fx, iy % fy);
      const b = hash2((ix + 1) % fx, iy % fy);
      const c = hash2(ix % fx, (iy + 1) % fy);
      const d = hash2((ix + 1) % fx, (iy + 1) % fy);
      return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
    };

    const baseR = accent.r;
    const baseG = accent.g;
    const baseB = accent.b;

    for (let y = 0; y < H; y++) {
      const v = y / H;
      for (let x = 0; x < W; x++) {
        const u = x / W;
        const n1 = vnoise(u, v, 6, 3);
        const n2 = vnoise(u, v, 14, 7);
        const n3 = vnoise(u, v, 30, 15);
        const n4 = vnoise(u, v, 64, 32);
        const ridge = 1.0 - Math.abs(n2 * 2.0 - 1.0);
        const hVal = preset === 'volcanic-basalt'
          ? n1 * 0.34 + ridge * ridge * 0.38 + n3 * 0.18 + n4 * 0.10
          : n1 * 0.44 + n2 * 0.28 + ridge * 0.14 + n3 * 0.10 + n4 * 0.04;

        const idx = (y * W + x) * 4;
        const hb = Math.max(0, Math.min(255, Math.round(hVal * 255)));
        hd[idx] = hd[idx + 1] = hd[idx + 2] = hb;
        hd[idx + 3] = 255;

        if (preset === 'volcanic-basalt') {
          const rock = 0.22 + hVal * 0.48;
          const vein = ridge > 0.86 ? Math.pow((ridge - 0.86) / 0.14, 1.5) : 0;
          ad[idx] = Math.min(255, Math.round((baseR * 0.42 + 0.12) * rock * 255 + baseR * vein * 190));
          ad[idx + 1] = Math.min(255, Math.round((baseG * 0.42 + 0.12) * rock * 255 + baseG * vein * 190));
          ad[idx + 2] = Math.min(255, Math.round((baseB * 0.42 + 0.14) * rock * 255 + baseB * vein * 190));
          ad[idx + 3] = 255;

          const rv = Math.round(Math.max(90, Math.min(245, 228 - vein * 110 - hVal * 32)));
          rd[idx] = rd[idx + 1] = rd[idx + 2] = rv;
          rd[idx + 3] = 255;

          ed[idx] = Math.min(255, Math.round(baseR * vein * 210));
          ed[idx + 1] = Math.min(255, Math.round(baseG * vein * 210));
          ed[idx + 2] = Math.min(255, Math.round(baseB * vein * 210));
          ed[idx + 3] = 255;
        } else {
          // rocky-crust: striated mineral sandstone / asteroid regolith
          const tone = 0.36 + hVal * 0.72;
          const fleck = n4 > 0.72 ? 0.14 : n4 < 0.24 ? -0.10 : 0;
          ad[idx] = Math.max(0, Math.min(255, Math.round((baseR * 0.68 + 0.20 + fleck) * tone * 255)));
          ad[idx + 1] = Math.max(0, Math.min(255, Math.round((baseG * 0.66 + 0.19 + fleck) * tone * 255)));
          ad[idx + 2] = Math.max(0, Math.min(255, Math.round((baseB * 0.64 + 0.18 + fleck) * tone * 255)));
          ad[idx + 3] = 255;

          const rv = Math.round(Math.max(150, Math.min(250, 198 + (1 - hVal) * 44)));
          rd[idx] = rd[idx + 1] = rd[idx + 2] = rv;
          rd[idx + 3] = 255;

          ed[idx] = Math.round(baseR * Math.max(0, hVal - 0.62) * 85);
          ed[idx + 1] = Math.round(baseG * Math.max(0, hVal - 0.62) * 85);
          ed[idx + 2] = Math.round(baseB * Math.max(0, hVal - 0.62) * 85);
          ed[idx + 3] = 255;
        }
      }
    }

    hCtx.putImageData(hImg, 0, 0);
    aCtx.putImageData(aImg, 0, 0);
    rCtx.putImageData(rImg, 0, 0);
    eCtx.putImageData(eImg, 0, 0);

    // Stamp realistic rocky impact craters & mineral pits
    const craterCount = preset === 'rocky-crust' ? 42 : 24;
    for (let i = 0; i < craterCount; i++) {
      const cx = rand() * W;
      const cy = 24 + rand() * (H - 48);
      const rad = 5 + Math.pow(rand(), 2.1) * 28;

      const cg = hCtx.createRadialGradient(cx, cy, rad * 0.08, cx, cy, rad);
      cg.addColorStop(0, 'rgba(20,20,20,0.62)');
      cg.addColorStop(0.68, 'rgba(42,42,42,0.45)');
      cg.addColorStop(0.88, 'rgba(232,232,232,0.52)');
      cg.addColorStop(1, 'rgba(128,128,128,0)');
      hCtx.fillStyle = cg;
      hCtx.beginPath();
      hCtx.arc(cx, cy, rad, 0, Math.PI * 2);
      hCtx.fill();

      const ag = aCtx.createRadialGradient(cx, cy, rad * 0.1, cx, cy, rad);
      ag.addColorStop(0, 'rgba(0,0,0,0.34)');
      ag.addColorStop(0.76, 'rgba(0,0,0,0.14)');
      ag.addColorStop(0.90, 'rgba(255,255,255,0.12)');
      ag.addColorStop(1, 'rgba(0,0,0,0)');
      aCtx.fillStyle = ag;
      aCtx.beginPath();
      aCtx.arc(cx, cy, rad, 0, Math.PI * 2);
      aCtx.fill();
    }
  } else {
    // Layer 1: Swirling planetary marble / brushed bands
    if (preset === 'brushed-obsidian') {
      for (let y = 0; y < H; y += 2) {
        const lum = 18 + rand() * 34;
        aCtx.fillStyle = `rgba(210, 230, 255, ${rand() * 0.06})`;
        aCtx.fillRect(0, y, W, 1 + rand() * 1.4);
        hCtx.fillStyle = `rgb(${115 + lum}, ${115 + lum}, ${115 + lum})`;
        hCtx.fillRect(0, y, W, 1);
        rCtx.fillStyle = `rgb(${70 + rand() * 60}, ${70 + rand() * 60}, ${70 + rand() * 60})`;
        rCtx.fillRect(0, y, W, 1.5);
      }
    } else {
      const bandCount = preset === 'minimal-matte' ? 6 : 16;
      for (let i = 0; i < bandCount; i++) {
        const y0 = rand() * H;
        const amp = 8 + rand() * 24;
        const freq = 1 + Math.floor(rand() * 3);
        const phase = rand() * Math.PI * 2;
        aCtx.strokeStyle = `hsla(${(hsl.h * 360 + (rand() - 0.5) * 44 + 360) % 360}, 82%, ${50 + rand() * 22}%, ${0.08 + rand() * 0.12})`;
        aCtx.lineWidth = 5 + rand() * 14;
        aCtx.beginPath();
        for (let x = 0; x <= W; x += 8) {
          const y = y0 + Math.sin((x / W) * Math.PI * 2 * freq + phase) * amp;
          if (x === 0) aCtx.moveTo(x, y);
          else aCtx.lineTo(x, y);
        }
        aCtx.stroke();

        hCtx.strokeStyle = rand() > 0.5 ? 'rgba(185,185,185,0.16)' : 'rgba(75,75,75,0.16)';
        hCtx.lineWidth = 4 + rand() * 8;
        hCtx.stroke();
      }
    }

    // Layer 2: Fine micro-faceted surface grain
    const specks = preset === 'frosted-quartz' ? 1200 : 520;
    for (let i = 0; i < specks; i++) {
      const x = rand() * W;
      const y = rand() * H;
      const rad = 0.8 + rand() * 2.0;
      const hv = rand() > 0.5 ? 190 : 70;
      hCtx.fillStyle = `rgba(${hv},${hv},${hv},0.12)`;
      hCtx.beginPath();
      hCtx.arc(x, y, rad, 0, Math.PI * 2);
      hCtx.fill();
      rCtx.fillStyle = rand() > 0.5 ? 'rgba(180,180,180,0.14)' : 'rgba(65,65,65,0.14)';
      rCtx.beginPath();
      rCtx.arc(x, y, rad * 1.3, 0, Math.PI * 2);
      rCtx.fill();
    }

    // Layer 3: Precision engraved latitude & longitude astrolabe grooves (softer width to avoid shimmer aliasing!)
    const lats = preset === 'gilded-astrolabe' ? 10 : isAnchor ? 8 : 6;
    for (let i = 1; i < lats; i++) {
      const y = (i / lats) * H;
      const major = i % 2 === 0;
      aCtx.strokeStyle = preset === 'gilded-astrolabe'
        ? `rgba(255, 240, 196, ${major ? 0.44 : 0.20})`
        : `rgba(225, 246, 255, ${major ? 0.24 : 0.10})`;
      aCtx.lineWidth = major ? 2.6 : 1.6;
      aCtx.beginPath();
      aCtx.moveTo(0, y);
      aCtx.lineTo(W, y);
      aCtx.stroke();

      eCtx.strokeStyle = `hsla(${hsl.h * 360}, 86%, 66%, ${major ? 0.30 : 0.11})`;
      eCtx.lineWidth = major ? 2.4 : 1.4;
      eCtx.beginPath();
      eCtx.moveTo(0, y);
      eCtx.lineTo(W, y);
      eCtx.stroke();

      hCtx.strokeStyle = major ? '#bcbcbc' : '#9a9a9a';
      hCtx.lineWidth = major ? 2.8 : 1.6;
      hCtx.beginPath();
      hCtx.moveTo(0, y);
      hCtx.lineTo(W, y);
      hCtx.stroke();

      rCtx.strokeStyle = '#484848';
      rCtx.lineWidth = major ? 2.6 : 1.6;
      rCtx.stroke();
    }

    const lons = preset === 'gilded-astrolabe' ? 12 : 12;
    for (let i = 0; i < lons; i++) {
      const x = (i / lons) * W;
      const major = i % 3 === 0;
      aCtx.strokeStyle = `rgba(235, 248, 255, ${major ? 0.22 : 0.08})`;
      aCtx.lineWidth = major ? 2.4 : 1.4;
      aCtx.beginPath();
      aCtx.moveTo(x, 0);
      aCtx.lineTo(x, H);
      aCtx.stroke();

      if (major) {
        eCtx.strokeStyle = `hsla(${(hsl.h * 360 + 20) % 360}, 88%, 68%, 0.22)`;
        eCtx.lineWidth = 2.2;
        eCtx.stroke();
        hCtx.strokeStyle = '#b6b6b6';
        hCtx.lineWidth = 2.2;
        hCtx.stroke();
      }
    }

    // Layer 4: Subtle constellation pinpoints (lower peak brightness to eliminate bloom strobing)
    const dots = isAnchor ? 30 : 18;
    for (let i = 0; i < dots; i++) {
      const x = rand() * W;
      const y = 26 + rand() * (H - 52);
      const rad = 2.2 + rand() * 3.0;
      eCtx.fillStyle = `hsla(${(hsl.h * 360 + (rand() - 0.5) * 40 + 360) % 360}, 85%, 72%, ${0.38 + rand() * 0.25})`;
      eCtx.beginPath();
      eCtx.arc(x, y, rad, 0, Math.PI * 2);
      eCtx.fill();
    }
  }

  const map = new THREE.CanvasTexture(albedoC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.anisotropy = 4;

  const emissiveMap = new THREE.CanvasTexture(emC);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.minFilter = THREE.LinearMipmapLinearFilter;

  const roughnessMap = new THREE.CanvasTexture(roughC);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.minFilter = THREE.LinearMipmapLinearFilter;

  const normalMap = heightToNormalTexture(hC, isRocky ? 4.4 : 1.5, true);
  normalMap.minFilter = THREE.LinearMipmapLinearFilter;

  return { map, emissiveMap, roughnessMap, normalMap };
}

/**
 * Generates a high-detail brushed sapphire/titanium astrolabe floor plate texture set.
 */
export function createAstrolabeFloorTextures(palette) {
  const S = 1024;
  const albedoC = document.createElement('canvas');
  albedoC.width = S;
  albedoC.height = S;
  const ctx = albedoC.getContext('2d');

  const hC = document.createElement('canvas');
  hC.width = S;
  hC.height = S;
  const hCtx = hC.getContext('2d');

  const cx = S / 2;
  const cy = S / 2;

  ctx.clearRect(0, 0, S, S);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, S, S);

  // Radial transparent metallic dial wash
  const radG = ctx.createRadialGradient(cx, cy, 40, cx, cy, S * 0.49);
  radG.addColorStop(0.0, 'rgba(18, 42, 74, 0.32)');
  radG.addColorStop(0.45, 'rgba(10, 26, 52, 0.22)');
  radG.addColorStop(0.84, 'rgba(8, 22, 46, 0.12)');
  radG.addColorStop(1.0, 'rgba(8, 22, 46, 0.0)');
  ctx.fillStyle = radG;
  ctx.beginPath();
  ctx.arc(cx, cy, S * 0.49, 0, Math.PI * 2);
  ctx.fill();

  // Brushed circular grain lines
  for (let r = 36; r < S * 0.47; r += 6) {
    ctx.strokeStyle = 'rgba(200, 232, 255, 0.035)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Concentric engraved astrolabe rings (warm left, cool right!)
  const ringRadii = [0.16, 0.28, 0.37, 0.44, 0.48];
  ringRadii.forEach((rn, idx) => {
    const r = S * rn;
    ctx.strokeStyle = palette.warmLight;
    ctx.globalAlpha = idx === 2 ? 0.55 : 0.28;
    ctx.lineWidth = idx === 2 ? 2.4 : 1.3;
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();

    ctx.strokeStyle = palette.coolLight;
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();

    hCtx.strokeStyle = '#cfcfcf';
    hCtx.lineWidth = idx === 2 ? 3 : 1.5;
    hCtx.beginPath();
    hCtx.arc(cx, cy, r, 0, Math.PI * 2);
    hCtx.stroke();
  });
  ctx.globalAlpha = 1;

  // Degree tick marks around outer azimuth dial
  for (let d = 0; d < 120; d++) {
    const a = (d / 120) * Math.PI * 2;
    const major = d % 10 === 0;
    const r0 = S * (major ? 0.42 : 0.432);
    const r1 = S * 0.444;
    ctx.strokeStyle = Math.cos(a) < 0 ? palette.warmLight : palette.coolLight;
    ctx.globalAlpha = major ? 0.62 : 0.24;
    ctx.lineWidth = major ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Meridian divider engraved line
  ctx.strokeStyle = palette.meridian;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy - S * 0.48);
  ctx.lineTo(cx, cy + S * 0.48);
  ctx.stroke();
  ctx.globalAlpha = 1;

  const map = new THREE.CanvasTexture(albedoC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const normalMap = heightToNormalTexture(hC, 1.8, false);
  return { map, normalMap };
}

/**
 * Generates cratered basalt/icy regolith PBR textures for orbiting solar-system moons!
 */
export function createMoonTextures(seed = 1, tintHex = '#cbd5e1') {
  const W = 256;
  const H = 128;
  const rand = seededRand(seed * 313);

  const aC = document.createElement('canvas');
  aC.width = W;
  aC.height = H;
  const aCtx = aC.getContext('2d');

  const hC = document.createElement('canvas');
  hC.width = W;
  hC.height = H;
  const hCtx = hC.getContext('2d');

  aCtx.fillStyle = tintHex;
  aCtx.fillRect(0, 0, W, H);
  hCtx.fillStyle = '#848484';
  hCtx.fillRect(0, 0, W, H);

  // Subtle maria dark patches
  for (let i = 0; i < 16; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const r = 10 + rand() * 26;
    const g = aCtx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, 'rgba(30, 41, 59, 0.34)');
    g.addColorStop(1, 'rgba(30, 41, 59, 0)');
    aCtx.fillStyle = g;
    aCtx.beginPath();
    aCtx.arc(x, y, r, 0, Math.PI * 2);
    aCtx.fill();
  }

  // Sculpted lunar craters with raised rims + recessed floors
  for (let i = 0; i < 36; i++) {
    const x = rand() * W;
    const y = 8 + rand() * (H - 16);
    const r = 2.5 + rand() * 9.5;
    hCtx.fillStyle = 'rgba(220,220,220,0.45)';
    hCtx.beginPath();
    hCtx.arc(x, y, r * 1.15, 0, Math.PI * 2);
    hCtx.fill();
    hCtx.fillStyle = 'rgba(38,38,38,0.68)';
    hCtx.beginPath();
    hCtx.arc(x, y, r * 0.78, 0, Math.PI * 2);
    hCtx.fill();

    aCtx.strokeStyle = 'rgba(255,255,255,0.22)';
    aCtx.lineWidth = 1;
    aCtx.beginPath();
    aCtx.arc(x, y, r * 1.05, 0, Math.PI * 2);
    aCtx.stroke();
    aCtx.fillStyle = 'rgba(15,23,42,0.22)';
    aCtx.beginPath();
    aCtx.arc(x, y, r * 0.75, 0, Math.PI * 2);
    aCtx.fill();
  }

  const map = new THREE.CanvasTexture(aC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  const normalMap = heightToNormalTexture(hC, 3.0, true);
  return { map, normalMap };
}

/**
 * Generates fine concentric brushed bump texture for metallic orbital rings.
 */
export function createRingMetalBump() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  const rand = seededRand(88);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 64);
  for (let x = 0; x < 256; x += 4) {
    const v = 90 + Math.floor(rand() * 80);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, 0, 2, 64);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Creates a soft luminous dual-tail shader for sweeping deep-sky comets.
 */
export function createCometTailMaterial(colorHex = '#bae6fd') {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: 0.55 },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        // vUv.y = 1 at icy head, 0 at trailing feather end
        float along = pow(vUv.y, 1.75);
        float across = 1.0 - abs(vUv.x - 0.5) * 2.0;
        across = pow(clamp(across, 0.0, 1.0), 1.9);
        float shimmer = 0.85 + 0.15 * sin(vUv.y * 18.0 - uTime * 3.8);
        vec3 col = mix(uColor, vec3(1.0, 0.98, 0.92), pow(vUv.y, 3.0) * 0.75);
        float alpha = along * across * uOpacity * shimmer;
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}
