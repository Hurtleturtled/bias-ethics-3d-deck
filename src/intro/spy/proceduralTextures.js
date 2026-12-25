import * as THREE from 'three';

/**
 * Procedural PBR Texture Factory.
 * Generates multi-channel tileable CanvasTexture sets (albedo `map`,
 * Sobel-computed tangent-space `normalMap`, and `roughnessMap`) plus
 * procedurally painted miniature oil paintings — zero external URLs.
 */
function seededRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(size) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return { c, ctx: c.getContext('2d') };
}

function heightToNormalTexture(heightCanvas, strength = 2.6, repeat = [1, 1]) {
  const size = heightCanvas.width;
  const hCtx = heightCanvas.getContext('2d');
  const src = hCtx.getImageData(0, 0, size, size).data;

  const { c: nC, ctx: nCtx } = makeCanvas(size);
  const dst = nCtx.createImageData(size, size);
  const d = dst.data;

  const hAt = (x, y) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return src[(wy * size + wx) * 4] / 255;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (hAt(x + 1, y) - hAt(x - 1, y)) * strength;
      const dy = (hAt(x, y + 1) - hAt(x, y - 1)) * strength;
      const nx = -dx;
      const ny = dy;
      const nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);
      const idx = (y * size + x) * 4;
      d[idx] = Math.round(((nx * invLen) * 0.5 + 0.5) * 255);
      d[idx + 1] = Math.round(((ny * invLen) * 0.5 + 0.5) * 255);
      d[idx + 2] = Math.round(((nz * invLen) * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
    }
  }
  nCtx.putImageData(dst, 0, 0);

  const tex = new THREE.CanvasTexture(nC);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.userData.sharedTex = true;
  return tex;
}

function finalizeColorTex(canvas, repeat = [1, 1], isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = 4;
  tex.userData.sharedTex = true;
  return tex;
}

export class ProceduralTextures {
  constructor() {
    this.cache = new Map();
    this.allTex = [];
  }

  track(set) {
    for (const k of Object.keys(set)) {
      if (set[k] && set[k].isTexture) this.allTex.push(set[k]);
    }
    return set;
  }

  get(name, repeat = [1, 1]) {
    const key = `${name}:${repeat[0]}x${repeat[1]}`;
    if (this.cache.has(key)) return this.cache.get(key);
    let set;
    switch (name) {
      case 'herringboneOak': set = this.buildHerringboneOak(repeat); break;
      case 'terrazzoMarble': set = this.buildTerrazzoMarble(repeat); break;
      case 'mossFlagstone': set = this.buildMossFlagstone(repeat); break;
      case 'cobbleWet': set = this.buildCobbleWet(repeat); break;
      case 'archiveStone': set = this.buildArchiveStone(repeat); break;
      case 'wallpaperStripe': set = this.buildWallpaperStripe(repeat); break;
      case 'brickAged': set = this.buildBrickAged(repeat); break;
      case 'wainscot': set = this.buildWainscot(repeat); break;
      case 'persianRug': set = this.buildPersianRug(); break;
      case 'runnerCrimson': set = this.buildRunnerCrimson(repeat); break;
      case 'walnut': set = this.buildWood(0x4b3222, 0x2e1d12, 512, repeat, 101); break;
      case 'mahogany': set = this.buildWood(0x5b2d22, 0x381911, 512, repeat, 202); break;
      case 'strata': set = this.buildStrata(repeat); break;
      case 'brass': set = this.buildMetal(0xc4a257, 0x9b7934, 0.28, repeat, 303); break;
      case 'iron': set = this.buildMetal(0x3a4048, 0x24292f, 0.56, repeat, 404); break;
      case 'copper': set = this.buildMetal(0xb8744d, 0x7a482c, 0.34, repeat, 505); break;
      case 'leather': set = this.buildLeather(repeat); break;
      default: set = this.buildHerringboneOak(repeat); break;
    }
    this.track(set);
    this.cache.set(key, set);
    return set;
  }

  buildHerringboneOak(repeat) {
    const size = 512;
    const { c: alb, ctx: a } = makeCanvas(size);
    const { c: hgt, ctx: h } = makeCanvas(size);
    const { c: rgh, ctx: r } = makeCanvas(size);
    const rand = seededRng(1101);

    a.fillStyle = '#5c402a'; a.fillRect(0, 0, size, size);
    h.fillStyle = '#242424'; h.fillRect(0, 0, size, size);
    r.fillStyle = '#c8c8c8'; r.fillRect(0, 0, size, size);

    const pw = 64, ph = 16;
    for (let y = 0; y < size; y += ph) {
      for (let x = -pw; x < size + pw; x += pw) {
        const shift = ((y / ph) % 2) * (pw * 0.5);
        const px = x + shift;
        const tone = 0.8 + rand() * 0.34;
        const rr = Math.round(138 * tone);
        const gg = Math.round(98 * tone);
        const bb = Math.round(64 * tone);
        a.fillStyle = `rgb(${rr},${gg},${bb})`;
        a.fillRect(px + 1.5, y + 1.5, pw - 3, ph - 3);
        // Subtle wood grain lines
        a.strokeStyle = `rgba(60,36,18,${0.12 + rand() * 0.12})`;
        a.lineWidth = 1;
        for (let g = 0; g < 3; g++) {
          const gy = y + 3 + rand() * (ph - 6);
          a.beginPath(); a.moveTo(px + 2, gy); a.lineTo(px + pw - 2, gy + (rand() - 0.5) * 1.5); a.stroke();
        }
        // Subtle bevel + height
        const hv = Math.round(170 + rand() * 45);
        h.fillStyle = `rgb(${hv},${hv},${hv})`;
        h.fillRect(px + 2, y + 2, pw - 4, ph - 4);
        // Varying varnish sheen
        const rv = Math.round(90 + rand() * 68);
        r.fillStyle = `rgb(${rv},${rv},${rv})`;
        r.fillRect(px + 1.5, y + 1.5, pw - 3, ph - 3);
      }
    }
    return {
      map: finalizeColorTex(alb, repeat, true),
      normalMap: heightToNormalTexture(hgt, 2.2, repeat),
      roughnessMap: finalizeColorTex(rgh, repeat, false),
    };
  }

  buildTerrazzoMarble(repeat) {
    const size = 512;
    const { c: alb, ctx: a } = makeCanvas(size);
    const { c: hgt, ctx: h } = makeCanvas(size);
    const { c: rgh, ctx: r } = makeCanvas(size);
    const rand = seededRng(2202);

    a.fillStyle = '#bcb8ad'; a.fillRect(0, 0, size, size);
    h.fillStyle = '#e0e0e0'; h.fillRect(0, 0, size, size);
    r.fillStyle = '#888888'; r.fillRect(0, 0, size, size);

    // Checker slabs of soft warm stone & emerald-slate terrazzo
    const half = size / 2;
    for (let cy = 0; cy < 2; cy++) {
      for (let cx = 0; cx < 2; cx++) {
        const dark = (cx + cy) % 2 === 1;
        a.fillStyle = dark ? '#4c6660' : '#aba79c';
        a.fillRect(cx * half + 3, cy * half + 3, half - 6, half - 6);
        r.fillStyle = dark ? '#6c6c6c' : '#949494';
        r.fillRect(cx * half + 3, cy * half + 3, half - 6, half - 6);
        // Marble veins
        a.strokeStyle = dark ? 'rgba(220,236,232,0.2)' : 'rgba(130,136,138,0.18)';
        a.lineWidth = 2;
        for (let v = 0; v < 3; v++) {
          const sx = cx * half + rand() * half;
          const sy = cy * half + rand() * half;
          a.beginPath();
          a.moveTo(sx, sy);
          a.bezierCurveTo(cx * half + rand() * half, cy * half + rand() * half, cx * half + rand() * half, cy * half + rand() * half, cx * half + rand() * half, cy * half + rand() * half);
          a.stroke();
        }
      }
    }
    // Terrazzo chips
    const chips = ['#b89b62', '#8e5a4d', '#eef0ec', '#2f4542', '#9fb3ac'];
    for (let i = 0; i < 420; i++) {
      a.fillStyle = chips[Math.floor(rand() * chips.length)];
      a.globalAlpha = 0.35 + rand() * 0.4;
      const s = 2 + rand() * 4.5;
      a.beginPath();
      a.arc(rand() * size, rand() * size, s * 0.5, 0, Math.PI * 2);
      a.fill();
    }
    a.globalAlpha = 1;
    // Grout seams
    h.strokeStyle = '#303030'; h.lineWidth = 7;
    h.strokeRect(2, 2, size - 4, size - 4);
    h.beginPath(); h.moveTo(half, 0); h.lineTo(half, size); h.moveTo(0, half); h.lineTo(size, half); h.stroke();
    a.strokeStyle = 'rgba(48,54,52,0.45)'; a.lineWidth = 5;
    a.strokeRect(2, 2, size - 4, size - 4);
    a.beginPath(); a.moveTo(half, 0); a.lineTo(half, size); a.moveTo(0, half); a.lineTo(size, half); a.stroke();

    return {
      map: finalizeColorTex(alb, repeat, true),
      normalMap: heightToNormalTexture(hgt, 2.4, repeat),
      roughnessMap: finalizeColorTex(rgh, repeat, false),
    };
  }

  buildMossFlagstone(repeat) {
    const size = 512;
    const { c: alb, ctx: a } = makeCanvas(size);
    const { c: hgt, ctx: h } = makeCanvas(size);
    const { c: rgh, ctx: r } = makeCanvas(size);
    const rand = seededRng(3303);

    a.fillStyle = '#4a5a42'; a.fillRect(0, 0, size, size);
    h.fillStyle = '#2c2c2c'; h.fillRect(0, 0, size, size);
    r.fillStyle = '#d8d8d8'; r.fillRect(0, 0, size, size);

    const rows = 4;
    const rh = size / rows;
    for (let row = 0; row < rows; row++) {
      const cols = 3 + (row % 2);
      let x = (row % 2) * -32;
      for (let col = 0; col <= cols; col++) {
        const w = size / cols - 6;
        const shade = 0.72 + rand() * 0.32;
        a.fillStyle = `rgb(${Math.round(138 * shade)},${Math.round(136 * shade)},${Math.round(126 * shade)})`;
        a.beginPath();
        a.roundRect(x + 5, row * rh + 5, w, rh - 10, 14);
        a.fill();
        // Speckled stone pores
        for (let p = 0; p < 24; p++) {
          a.fillStyle = rand() < 0.5 ? 'rgba(60,64,58,0.16)' : 'rgba(220,224,210,0.14)';
          a.fillRect(x + 8 + rand() * (w - 10), row * rh + 8 + rand() * (rh - 16), 3, 3);
        }
        const hv = Math.round(165 + rand() * 55);
        h.fillStyle = `rgb(${hv},${hv},${hv})`;
        h.beginPath(); h.roundRect(x + 7, row * rh + 7, w - 4, rh - 14, 12); h.fill();
        const rv = Math.round(115 + rand() * 85);
        r.fillStyle = `rgb(${rv},${rv},${rv})`;
        r.beginPath(); r.roundRect(x + 5, row * rh + 5, w, rh - 10, 14); r.fill();
        x += w + 8;
      }
    }
    // Glossy damp moss puddles (very low roughness!)
    for (let i = 0; i < 4; i++) {
      const px = rand() * size, py = rand() * size, pr = 30 + rand() * 44;
      const g = r.createRadialGradient(px, py, 4, px, py, pr);
      g.addColorStop(0, '#181818'); g.addColorStop(1, 'rgba(180,180,180,0)');
      r.fillStyle = g; r.beginPath(); r.arc(px, py, pr, 0, Math.PI * 2); r.fill();
      const mg = a.createRadialGradient(px, py, 4, px, py, pr);
      mg.addColorStop(0, 'rgba(60,92,52,0.28)'); mg.addColorStop(1, 'rgba(60,92,52,0)');
      a.fillStyle = mg; a.beginPath(); a.arc(px, py, pr, 0, Math.PI * 2); a.fill();
    }
    return {
      map: finalizeColorTex(alb, repeat, true),
      normalMap: heightToNormalTexture(hgt, 3.0, repeat),
      roughnessMap: finalizeColorTex(rgh, repeat, false),
    };
  }

  buildCobbleWet(repeat) {
    const size = 512;
    const { c: alb, ctx: a } = makeCanvas(size);
    const { c: hgt, ctx: h } = makeCanvas(size);
    const { c: rgh, ctx: r } = makeCanvas(size);
    const rand = seededRng(4404);

    a.fillStyle = '#2a2e35'; a.fillRect(0, 0, size, size);
    h.fillStyle = '#1d1d1d'; h.fillRect(0, 0, size, size);
    r.fillStyle = '#383838'; r.fillRect(0, 0, size, size); // wet sheen mortar

    for (let row = 0; row < 8; row++) {
      const y = row * 64;
      const off = (row % 2) * 32;
      for (let col = -1; col < 8; col++) {
        const x = col * 64 + off;
        const tone = 0.65 + rand() * 0.45;
        a.fillStyle = `rgb(${Math.round(82 * tone)},${Math.round(86 * tone)},${Math.round(98 * tone)})`;
        a.beginPath(); a.roundRect(x + 4, y + 4, 56, 56, 10); a.fill();
        const hv = Math.round(160 + rand() * 68);
        h.fillStyle = `rgb(${hv},${hv},${hv})`;
        h.beginPath(); h.roundRect(x + 6, y + 6, 52, 52, 9); h.fill();
        const rv = Math.round(45 + rand() * 70);
        r.fillStyle = `rgb(${rv},${rv},${rv})`;
        r.beginPath(); r.roundRect(x + 4, y + 4, 56, 56, 10); r.fill();
      }
    }
    return {
      map: finalizeColorTex(alb, repeat, true),
      normalMap: heightToNormalTexture(hgt, 3.3, repeat),
      roughnessMap: finalizeColorTex(rgh, repeat, false),
    };
  }

  buildArchiveStone(repeat) {
    const size = 512;
    const { c: alb, ctx: a } = makeCanvas(size);
    const { c: hgt, ctx: h } = makeCanvas(size);
    const { c: rgh, ctx: r } = makeCanvas(size);
    const rand = seededRng(5505);

    a.fillStyle = '#5a5046'; a.fillRect(0, 0, size, size);
    h.fillStyle = '#303030'; h.fillRect(0, 0, size, size);
    r.fillStyle = '#a8a8a8'; r.fillRect(0, 0, size, size);

    for (let cy = 0; cy < 4; cy++) {
      for (let cx = 0; cx < 4; cx++) {
        const s = 0.78 + rand() * 0.28;
        a.fillStyle = `rgb(${Math.round(126 * s)},${Math.round(116 * s)},${Math.round(102 * s)})`;
        a.fillRect(cx * 128 + 3, cy * 128 + 3, 122, 122);
        // Subtle brass inlay border
        a.strokeStyle = 'rgba(196,162,88,0.34)'; a.lineWidth = 3;
        a.strokeRect(cx * 128 + 10, cy * 128 + 10, 108, 108);
        h.fillStyle = '#d4d4d4'; h.fillRect(cx * 128 + 4, cy * 128 + 4, 120, 120);
        r.fillStyle = `rgb(${Math.round(92 + rand() * 44)},${Math.round(92 + rand() * 44)},${Math.round(92 + rand() * 44)})`;
        r.fillRect(cx * 128 + 3, cy * 128 + 3, 122, 122);
      }
    }
    return {
      map: finalizeColorTex(alb, repeat, true),
      normalMap: heightToNormalTexture(hgt, 2.3, repeat),
      roughnessMap: finalizeColorTex(rgh, repeat, false),
    };
  }

  buildWallpaperStripe(repeat) {
    const size = 256;
    const { c: alb, ctx: a } = makeCanvas(size);
    const { c: hgt, ctx: h } = makeCanvas(size);
    const { c: rgh, ctx: r } = makeCanvas(size);
    a.fillStyle = '#4e6159'; a.fillRect(0, 0, size, size);
    h.fillStyle = '#909090'; h.fillRect(0, 0, size, size);
    r.fillStyle = '#d4d4d4'; r.fillRect(0, 0, size, size);
    for (let x = 0; x < size; x += 32) {
      a.fillStyle = '#5f766c'; a.fillRect(x, 0, 14, size);
      a.fillStyle = 'rgba(218,196,142,0.16)'; a.fillRect(x + 14, 0, 2, size);
      h.fillStyle = '#c8c8c8'; h.fillRect(x, 0, 14, size);
      r.fillStyle = '#a4a4a4'; r.fillRect(x, 0, 14, size);
    }
    // Lower wainscoting rail band
    a.fillStyle = '#4b3423'; a.fillRect(0, size * 0.68, size, size * 0.32);
    a.fillStyle = '#6d4c33'; a.fillRect(0, size * 0.66, size, 8);
    h.fillStyle = '#f0f0f0'; h.fillRect(0, size * 0.66, size, 10);
    return {
      map: finalizeColorTex(alb, repeat, true),
      normalMap: heightToNormalTexture(hgt, 1.8, repeat),
      roughnessMap: finalizeColorTex(rgh, repeat, false),
    };
  }

  buildBrickAged(repeat) {
    const size = 256;
    const { c: alb, ctx: a } = makeCanvas(size);
    const { c: hgt, ctx: h } = makeCanvas(size);
    const { c: rgh, ctx: r } = makeCanvas(size);
    const rand = seededRng(6606);
    a.fillStyle = '#47433f'; a.fillRect(0, 0, size, size);
    h.fillStyle = '#202020'; h.fillRect(0, 0, size, size);
    r.fillStyle = '#dcdcdc'; r.fillRect(0, 0, size, size);
    for (let row = 0; row < 8; row++) {
      const y = row * 32;
      const off = (row % 2) * 32;
      for (let col = -1; col < 5; col++) {
        const x = col * 64 + off;
        const t = 0.72 + rand() * 0.38;
        a.fillStyle = `rgb(${Math.round(118 * t)},${Math.round(68 * t)},${Math.round(56 * t)})`;
        a.fillRect(x + 2, y + 2, 60, 28);
        const hv = Math.round(150 + rand() * 75);
        h.fillStyle = `rgb(${hv},${hv},${hv})`;
        h.fillRect(x + 3, y + 3, 58, 26);
        r.fillStyle = `rgb(${Math.round(170 + rand() * 50)},${Math.round(170 + rand() * 50)},${Math.round(170 + rand() * 50)})`;
        r.fillRect(x + 2, y + 2, 60, 28);
      }
    }
    return {
      map: finalizeColorTex(alb, repeat, true),
      normalMap: heightToNormalTexture(hgt, 2.8, repeat),
      roughnessMap: finalizeColorTex(rgh, repeat, false),
    };
  }

  buildWainscot(repeat) {
    const size = 256;
    const { c: alb, ctx: a } = makeCanvas(size);
    const { c: hgt, ctx: h } = makeCanvas(size);
    const { c: rgh, ctx: r } = makeCanvas(size);
    a.fillStyle = '#c8c0b0'; a.fillRect(0, 0, size, size);
    h.fillStyle = '#a0a0a0'; h.fillRect(0, 0, size, size);
    r.fillStyle = '#b4b4b4'; r.fillRect(0, 0, size, size);
    for (let x = 0; x < size; x += 64) {
      a.strokeStyle = '#928876'; a.lineWidth = 4; a.strokeRect(x + 8, 12, 48, size - 24);
      h.strokeStyle = '#e8e8e8'; h.lineWidth = 5; h.strokeRect(x + 8, 12, 48, size - 24);
      r.fillStyle = '#8d8d8d'; r.fillRect(x + 10, 14, 44, size - 28);
    }
    return {
      map: finalizeColorTex(alb, repeat, true),
      normalMap: heightToNormalTexture(hgt, 2.0, repeat),
      roughnessMap: finalizeColorTex(rgh, repeat, false),
    };
  }

  buildPersianRug() {
    const size = 512;
    const { c: alb, ctx: a } = makeCanvas(size);
    const { c: rgh, ctx: r } = makeCanvas(size);
    a.fillStyle = '#73252a'; a.fillRect(0, 0, size, size);
    a.strokeStyle = '#c9a65d'; a.lineWidth = 18; a.strokeRect(22, 22, size - 44, size - 44);
    a.strokeStyle = '#25394c'; a.lineWidth = 12; a.strokeRect(46, 46, size - 92, size - 92);
    a.strokeStyle = '#dfc382'; a.lineWidth = 4; a.strokeRect(64, 64, size - 128, size - 128);
    // Central medallion diamond
    a.fillStyle = '#25394c';
    a.beginPath(); a.moveTo(size / 2, 120); a.lineTo(size - 110, size / 2); a.lineTo(size / 2, size - 120); a.lineTo(110, size / 2); a.closePath(); a.fill();
    a.strokeStyle = '#d4af62'; a.lineWidth = 6; a.stroke();
    a.fillStyle = '#a04238';
    a.beginPath(); a.arc(size / 2, size / 2, 56, 0, Math.PI * 2); a.fill();
    a.fillStyle = '#e5cc8d';
    a.beginPath(); a.arc(size / 2, size / 2, 24, 0, Math.PI * 2); a.fill();
    // Woven fabric micro-noise
    for (let y = 0; y < size; y += 4) {
      a.fillStyle = y % 8 === 0 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.04)';
      a.fillRect(0, y, size, 2);
    }
    r.fillStyle = '#eaeaea'; r.fillRect(0, 0, size, size);
    return {
      map: finalizeColorTex(alb, [1, 1], true),
      roughnessMap: finalizeColorTex(rgh, [1, 1], false),
    };
  }

  buildRunnerCrimson(repeat) {
    const size = 256;
    const { c: alb, ctx: a } = makeCanvas(size);
    const { c: rgh, ctx: r } = makeCanvas(size);
    a.fillStyle = '#8b242c'; a.fillRect(0, 0, size, size);
    a.fillStyle = '#d4af62'; a.fillRect(16, 0, 12, size); a.fillRect(size - 28, 0, 12, size);
    a.fillStyle = '#5e161d'; a.fillRect(36, 0, size - 72, size);
    a.fillStyle = '#8b242c'; a.fillRect(46, 0, size - 92, size);
    for (let y = 0; y < size; y += 4) {
      a.fillStyle = y % 8 === 0 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.04)';
      a.fillRect(0, y, size, 2);
    }
    r.fillStyle = '#e5e5e5'; r.fillRect(0, 0, size, size);
    return {
      map: finalizeColorTex(alb, repeat, true),
      roughnessMap: finalizeColorTex(rgh, repeat, false),
    };
  }

  buildWood(baseHex, grainHex, size, repeat, seed) {
    const { c: alb, ctx: a } = makeCanvas(size);
    const { c: hgt, ctx: h } = makeCanvas(size);
    const { c: rgh, ctx: r } = makeCanvas(size);
    const rand = seededRng(seed);
    const c1 = new THREE.Color(baseHex);
    const c2 = new THREE.Color(grainHex);
    a.fillStyle = `#${c1.getHexString()}`; a.fillRect(0, 0, size, size);
    h.fillStyle = '#8a8a8a'; h.fillRect(0, 0, size, size);
    r.fillStyle = '#8e8e8e'; r.fillRect(0, 0, size, size);
    for (let i = 0; i < 90; i++) {
      const y = rand() * size;
      a.strokeStyle = `#${c2.getHexString()}`;
      a.globalAlpha = 0.25 + rand() * 0.3;
      a.lineWidth = 2 + rand() * 6;
      a.beginPath(); a.moveTo(0, y);
      a.bezierCurveTo(size * 0.33, y + (rand() - 0.5) * 18, size * 0.66, y + (rand() - 0.5) * 18, size, y);
      a.stroke();
      h.strokeStyle = `rgb(${Math.round(60 + rand() * 90)},${Math.round(60 + rand() * 90)},${Math.round(60 + rand() * 90)})`;
      h.lineWidth = 3; h.beginPath(); h.moveTo(0, y); h.lineTo(size, y); h.stroke();
    }
    a.globalAlpha = 1;
    return {
      map: finalizeColorTex(alb, repeat, true),
      normalMap: heightToNormalTexture(hgt, 1.8, repeat),
      roughnessMap: finalizeColorTex(rgh, repeat, false),
    };
  }

  buildStrata(repeat) {
    const size = 256;
    const { c: alb, ctx: a } = makeCanvas(size);
    const { c: hgt, ctx: h } = makeCanvas(size);
    const rand = seededRng(7707);
    const bands = ['#3a2d24', '#4d3b2d', '#584e42', '#3f3831', '#2c2724'];
    let y = 0;
    bands.forEach((col, i) => {
      const bh = size / bands.length + (i % 2 === 0 ? 6 : -6);
      a.fillStyle = col; a.fillRect(0, y, size, bh + 4);
      h.fillStyle = `rgb(${110 + i * 22},${110 + i * 22},${110 + i * 22})`;
      h.fillRect(0, y, size, bh + 4);
      for (let p = 0; p < 36; p++) {
        a.fillStyle = rand() < 0.5 ? 'rgba(20,16,12,0.28)' : 'rgba(190,175,152,0.16)';
        a.beginPath(); a.arc(rand() * size, y + rand() * bh, 1.5 + rand() * 4, 0, Math.PI * 2); a.fill();
      }
      y += bh;
    });
    return {
      map: finalizeColorTex(alb, repeat, true),
      normalMap: heightToNormalTexture(hgt, 2.5, repeat),
    };
  }

  buildMetal(baseHex, darkHex, roughBase, repeat, seed) {
    const size = 256;
    const { c: alb, ctx: a } = makeCanvas(size);
    const { c: rgh, ctx: r } = makeCanvas(size);
    const rand = seededRng(seed);
    a.fillStyle = `#${new THREE.Color(baseHex).getHexString()}`; a.fillRect(0, 0, size, size);
    const rv = Math.round(roughBase * 255);
    r.fillStyle = `rgb(${rv},${rv},${rv})`; r.fillRect(0, 0, size, size);
    a.strokeStyle = `#${new THREE.Color(darkHex).getHexString()}`;
    for (let y = 0; y < size; y += 2) {
      a.globalAlpha = 0.08 + rand() * 0.14;
      a.beginPath(); a.moveTo(0, y); a.lineTo(size, y); a.stroke();
      const s = Math.round(clamp255(rv + (rand() - 0.5) * 44));
      r.fillStyle = `rgb(${s},${s},${s})`; r.fillRect(0, y, size, 2);
    }
    a.globalAlpha = 1;
    return {
      map: finalizeColorTex(alb, repeat, true),
      roughnessMap: finalizeColorTex(rgh, repeat, false),
    };
  }

  buildLeather(repeat) {
    const size = 256;
    const { c: alb, ctx: a } = makeCanvas(size);
    const { c: hgt, ctx: h } = makeCanvas(size);
    const rand = seededRng(8808);
    a.fillStyle = '#5c3122'; a.fillRect(0, 0, size, size);
    h.fillStyle = '#707070'; h.fillRect(0, 0, size, size);
    for (let i = 0; i < 600; i++) {
      const x = rand() * size, y = rand() * size, rr = 1.5 + rand() * 3.5;
      a.fillStyle = rand() < 0.5 ? 'rgba(128,74,48,0.18)' : 'rgba(38,16,10,0.22)';
      a.beginPath(); a.arc(x, y, rr, 0, Math.PI * 2); a.fill();
      const hv = Math.round(115 + rand() * 80);
      h.fillStyle = `rgb(${hv},${hv},${hv})`; h.beginPath(); h.arc(x, y, rr * 0.8, 0, Math.PI * 2); h.fill();
    }
    return {
      map: finalizeColorTex(alb, repeat, true),
      normalMap: heightToNormalTexture(hgt, 1.8, repeat),
    };
  }

  makePainting(variant = 0) {
    const { c, ctx } = makeCanvas(192);
    const v = variant % 4;
    if (v === 0) {
      // Moonlit landscape
      const g = ctx.createLinearGradient(0, 0, 0, 192);
      g.addColorStop(0, '#1e304e'); g.addColorStop(0.55, '#4c6684'); g.addColorStop(1, '#20332b');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 192, 192);
      ctx.fillStyle = '#f2e8cf'; ctx.beginPath(); ctx.arc(138, 52, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1b2733';
      ctx.beginPath(); ctx.moveTo(0, 145); ctx.lineTo(54, 96); ctx.lineTo(106, 134); ctx.lineTo(152, 92); ctx.lineTo(192, 138); ctx.lineTo(192, 192); ctx.lineTo(0, 192); ctx.closePath(); ctx.fill();
    } else if (v === 1) {
      // Mid-century modernist abstract
      ctx.fillStyle = '#e6ddcc'; ctx.fillRect(0, 0, 192, 192);
      ctx.fillStyle = '#c85a3f'; ctx.beginPath(); ctx.arc(76, 84, 52, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2d5856'; ctx.fillRect(92, 62, 68, 96);
      ctx.strokeStyle = '#22242a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(22, 160); ctx.lineTo(170, 32); ctx.stroke();
    } else if (v === 2) {
      // Victorian silhouette portrait
      ctx.fillStyle = '#3b2c25'; ctx.fillRect(0, 0, 192, 192);
      ctx.fillStyle = '#735a44'; ctx.beginPath(); ctx.ellipse(96, 86, 56, 68, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1a181c';
      ctx.beginPath(); ctx.arc(96, 78, 28, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(96, 148, 46, 36, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d4af62'; ctx.beginPath(); ctx.arc(96, 120, 6, 0, Math.PI * 2); ctx.fill();
    } else {
      // Brass astrolabe / schematic blueprint
      ctx.fillStyle = '#162d47'; ctx.fillRect(0, 0, 192, 192);
      ctx.strokeStyle = 'rgba(186,226,255,0.68)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(96, 96, 64, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(96, 96, 38, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(96, 96, 68, 24, -0.5, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(96, 96, 7, 0, Math.PI * 2); ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.userData.sharedTex = true;
    this.allTex.push(tex);
    return tex;
  }

  dispose() {
    for (const t of this.allTex) t.dispose();
    this.allTex = [];
    this.cache.clear();
  }
}

function clamp255(v) {
  return Math.max(0, Math.min(255, v));
}
