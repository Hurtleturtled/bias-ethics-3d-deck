import * as THREE from 'three';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function segmentProgress(t, start, end) {
  return clamp01((t - start) / Math.max(0.001, end - start));
}

// Deterministic pseudo-random helper so wax-crayon grain stays rock steady (no flickering)
function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Pure transparency alphaMap:
 * - Solid opaque over entire reading area and right-margin ink notes
 * - Subtle outer side/top feather
 * - Soft pure-transparency fade toward the bottom so the sphere glows through cleanly
 */
function createPaperAlphaMap() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 660;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, c.width, c.height);

  const vGrad = ctx.createLinearGradient(0, 0, 0, c.height);
  vGrad.addColorStop(0.0, 'rgba(0,0,0,0.42)');
  vGrad.addColorStop(0.03, 'rgba(0,0,0,0)');
  vGrad.addColorStop(0.77, 'rgba(0,0,0,0)');
  vGrad.addColorStop(0.89, 'rgba(0,0,0,0.34)');
  vGrad.addColorStop(0.965, 'rgba(0,0,0,0.78)');
  vGrad.addColorStop(1.0, 'rgba(0,0,0,0.99)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, c.width, c.height);

  const hGrad = ctx.createLinearGradient(0, 0, c.width, 0);
  hGrad.addColorStop(0.0, 'rgba(0,0,0,0.46)');
  hGrad.addColorStop(0.032, 'rgba(0,0,0,0)');
  hGrad.addColorStop(0.968, 'rgba(0,0,0,0)');
  hGrad.addColorStop(1.0, 'rgba(0,0,0,0.46)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, c.width, c.height);

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Draws a rough wax-crayon stroke with uneven displaced edges and broken grainy speckles.
 */
function drawCrayonLine(ctx, x0, y0, x1, y1, color, width = 3.2, seed = 42, progress = 1) {
  const lp = clamp01(progress);
  if (lp <= 0) return;
  const rand = seededRand(seed);
  const steps = Math.max(8, Math.floor(Math.hypot(x1 - x0, y1 - y0) / 5));
  const maxStep = Math.ceil(steps * lp);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color;
  ctx.fillStyle = color;

  // Primary rough displaced spine
  ctx.globalAlpha = 0.86;
  ctx.lineWidth = width;
  ctx.beginPath();
  for (let i = 0; i <= maxStep; i++) {
    const u = i / steps;
    const jx = (rand() - 0.5) * 1.6;
    const jy = (rand() - 0.5) * 2.2;
    const px = x0 + (x1 - x0) * u + jx;
    const py = y0 + (y1 - y0) * u + jy;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Secondary grainy broken wax-crayon fragments along the stroke
  ctx.globalAlpha = 0.42;
  for (let i = 0; i <= maxStep; i++) {
    if (rand() < 0.28) continue; // broken gaps!
    const u = i / steps;
    const px = x0 + (x1 - x0) * u + (rand() - 0.5) * width * 1.1;
    const py = y0 + (y1 - y0) * u + (rand() - 0.5) * width * 1.2;
    ctx.fillRect(px, py, 1.8 + rand() * 1.9, 1.4 + rand() * 1.6);
  }
  ctx.restore();
}

/**
 * Draws a grainy wax-crayon highlighter wash (uneven top/bottom + toothy paper gaps).
 */
function drawCrayonHighlight(ctx, x0, y0, rw, rh, color, seed = 101) {
  if (rw <= 1) return;
  const rand = seededRand(seed);
  ctx.save();
  ctx.fillStyle = color;

  // Soft uneven ribbon built from overlapping vertical crayon slices
  const slice = 5;
  for (let x = 0; x < rw; x += slice) {
    const w = Math.min(slice + 1, rw - x);
    const jitterTop = (rand() - 0.5) * 2.8;
    const jitterBot = (rand() - 0.5) * 2.8;
    ctx.globalAlpha = 0.65 + rand() * 0.35;
    ctx.fillRect(x0 + x, y0 + jitterTop, w, rh + jitterBot - jitterTop);
  }

  // Subtle horizontal dry-crayon tooth streaks
  ctx.fillStyle = 'rgba(255, 252, 245, 0.28)';
  const streaks = 6;
  for (let s = 0; s < streaks; s++) {
    if (rand() < 0.4) continue;
    const sy = y0 + rand() * rh;
    ctx.fillRect(x0 + rand() * Math.max(2, rw * 0.12), sy, rw * (0.25 + rand() * 0.55), 0.9 + rand() * 1.1);
  }
  ctx.restore();
}

/**
 * Draws rough wax-crayon text with subtle vertical jitter & grainy micro-specks.
 */
function drawCrayonText(ctx, text, x, y, color, fontSize = 27, seed = 77, fontFamily = 'Shantell Sans') {
  const rand = seededRand(seed);
  ctx.save();
  ctx.font = `700 ${fontSize}px "${fontFamily}", "Shantell Sans", "Caveat", cursive`;
  ctx.fillStyle = color;
  ctx.translate(x, y);
  ctx.rotate(-0.04);

  // Subtle dual-pass offset for rich wax-crayon tooth
  ctx.globalAlpha = 0.88;
  ctx.fillText(text, 0, 0);
  ctx.globalAlpha = 0.34;
  ctx.fillText(text, (rand() - 0.5) * 1.2, (rand() - 0.5) * 1.2);

  // Tiny paper-tooth specks punching lightly through text
  const m = ctx.measureText(text);
  ctx.fillStyle = 'rgba(250, 247, 239, 0.42)';
  const dots = Math.min(48, Math.floor(m.width * 0.22));
  for (let i = 0; i < dots; i++) {
    ctx.fillRect(rand() * m.width, -fontSize * 0.72 + rand() * fontSize * 0.88, 1.3, 1.3);
  }
  ctx.restore();
}

/**
 * Hand-sketched fountain-pen / crayon owl doodle (reusable via doodle.type === 'owl').
 */
function drawInkOwl(ctx, w, h, spec, p, inkFont = 'Comic Neue') {
  if (p <= 0) return;
  const cx = spec.cx * w;
  const cy = spec.cy * h;
  const r = spec.scale * w;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const strokePart = (drawFn, tStart, tEnd, color = spec.color, lwScale = 1) => {
    const sp = segmentProgress(p, tStart, tEnd);
    if (sp <= 0) return null;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(2.4, r * 0.056 * lwScale);
    ctx.beginPath();
    const tip = drawFn(sp);
    ctx.stroke();
    ctx.restore();
    return sp < 1 ? tip : null;
  };

  let nibTip = null;
  const pickTip = (t) => {
    if (t) nibTip = t;
  };

  // Detailed scalloped feather contour body & neck
  pickTip(
    strokePart((sp) => {
      const a0 = -Math.PI * 0.5;
      const a1 = a0 + sp * Math.PI * 2;
      ctx.ellipse(cx, cy + r * 0.18, r * 0.54, r * 0.66, 0, a0, a1);
      return [cx + Math.cos(a1) * r * 0.54, cy + r * 0.18 + Math.sin(a1) * r * 0.66];
    }, 0.0, 0.24, spec.color, 1.15)
  );

  // Layered feathered ear tufts (plumicorns)
  [-1, 1].forEach((side, i) => {
    pickTip(
      strokePart((sp) => {
        const bx = cx + side * r * 0.34;
        const by = cy - r * 0.36;
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(
          bx + side * r * 0.14 * sp,
          by - r * 0.32 * sp,
          bx + side * r * 0.22 * sp,
          by - r * 0.34 * sp
        );
        if (sp > 0.5) {
          const k = (sp - 0.5) * 2;
          ctx.moveTo(bx + side * r * 0.16, by - r * 0.26);
          ctx.lineTo(bx + side * r * (0.16 - 0.22 * k), by - r * (0.26 - 0.18 * k));
        }
        return [bx + side * r * 0.20, by - r * 0.30];
      }, 0.18 + i * 0.05, 0.32 + i * 0.05, spec.color, 1.05)
    );
  });

  // Facial disc scalloped rings around both eyes
  [-0.21, 0.21].forEach((ox, i) => {
    pickTip(
      strokePart((sp) => {
        const ex = cx + r * ox;
        const ey = cy - r * 0.10;
        const dr = r * 0.24;
        ctx.arc(ex, ey, dr, Math.PI * 0.15, Math.PI * 0.15 + sp * Math.PI * 1.7);
        return [ex, ey - dr];
      }, 0.28 + i * 0.04, 0.42 + i * 0.04, spec.accent, 0.85)
    );
  });

  // Expressive eyes + gentle thoughtful V brows + subtle squint line
  [-0.21, 0.21].forEach((ox, i) => {
    pickTip(
      strokePart((sp) => {
        const ex = cx + r * ox;
        const ey = cy - r * 0.10;
        const er = r * 0.16;
        ctx.arc(ex, ey, er, 0, sp * Math.PI * 2);
        return [ex + er, ey];
      }, 0.38 + i * 0.06, 0.50 + i * 0.06, spec.color, 1.05)
    );
  });

  if (p > 0.50) {
    ctx.save();
    ctx.fillStyle = spec.color;
    [-0.21, 0.21].forEach((ox, i) => {
      const side = i === 0 ? -1 : 1;
      const ex = cx + r * ox;
      const ey = cy - r * 0.10;
      ctx.beginPath();
      ctx.arc(ex, ey, r * 0.068, 0, Math.PI * 2);
      ctx.fill();
      // Catchlight dot
      ctx.fillStyle = '#fffdf8';
      ctx.beginPath();
      ctx.arc(ex - r * 0.025, ey - r * 0.025, r * 0.022, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = spec.color;
      // Gentle slight inward V brow (thoughtful, not angry)
      ctx.strokeStyle = spec.color;
      ctx.lineWidth = Math.max(2.0, r * 0.048);
      ctx.beginPath();
      ctx.moveTo(ex - side * r * 0.14, ey - r * 0.20);
      ctx.lineTo(ex + side * r * 0.16, ey - r * 0.24);
      ctx.stroke();
    });
    ctx.restore();
  }

  // Curved beak
  pickTip(
    strokePart((sp) => {
      ctx.moveTo(cx - r * 0.075, cy + r * 0.02);
      ctx.quadraticCurveTo(cx, cy + r * (0.04 + 0.18 * sp), cx + r * 0.075 * sp, cy + r * 0.02);
      ctx.moveTo(cx, cy + r * 0.19 * sp);
      ctx.lineTo(cx, cy + r * 0.06);
      return [cx, cy + r * 0.18];
    }, 0.52, 0.64, spec.accent, 1.15)
  );

  // Scalloped chest feather rows (3 tiers of U-shaped feather arcs!)
  if (p > 0.56) {
    const fp = segmentProgress(p, 0.56, 0.78);
    ctx.save();
    ctx.strokeStyle = spec.color;
    ctx.lineWidth = Math.max(1.8, r * 0.036);
    ctx.globalAlpha = Math.min(0.85, fp * 1.1);
    const tiers = [
      { y: 0.24, cols: 3, w: 0.20 },
      { y: 0.40, cols: 4, w: 0.18 },
      { y: 0.56, cols: 3, w: 0.19 },
    ];
    tiers.forEach((tr) => {
      for (let i = 0; i < tr.cols; i++) {
        const fx = cx + (i - (tr.cols - 1) * 0.5) * r * tr.w * 1.05;
        const fy = cy + r * tr.y;
        ctx.beginPath();
        ctx.arc(fx, fy, r * tr.w * 0.48, 0.15, Math.PI - 0.15);
        ctx.stroke();
      }
    });
    ctx.restore();
  }

  // Folded side wings with distinct primary feather scallops
  [-1, 1].forEach((side, i) => {
    pickTip(
      strokePart((sp) => {
        const wx = cx + side * r * 0.36;
        const wy = cy + r * 0.10;
        ctx.moveTo(wx, wy);
        ctx.quadraticCurveTo(
          cx + side * r * 0.68,
          cy + r * 0.36,
          cx + side * r * (0.64 - 0.28 * sp),
          cy + r * (0.14 + 0.58 * sp)
        );
        if (sp > 0.45) {
          for (let f = 0; f < 3; f++) {
            const fy = cy + r * (0.28 + f * 0.13);
            ctx.moveTo(cx + side * r * 0.54, fy);
            ctx.lineTo(cx + side * r * 0.42, fy + r * 0.11);
          }
        }
        return [cx + side * r * 0.38, cy + r * 0.68];
      }, 0.64 + i * 0.05, 0.80 + i * 0.05, spec.color, 1.05)
    );
  });

  // Curled talons gripping a branch twig
  if (p > 0.76) {
    ctx.save();
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = Math.max(2.2, r * 0.05);
    [-0.18, 0.18].forEach((ox) => {
      for (let t = -1; t <= 1; t++) {
        ctx.beginPath();
        ctx.moveTo(cx + r * (ox + t * 0.05), cy + r * 0.78);
        ctx.quadraticCurveTo(cx + r * (ox + t * 0.06), cy + r * 0.89, cx + r * (ox + t * 0.05), cy + r * 0.94);
        ctx.stroke();
      }
    });
    ctx.restore();
  }

  // Rustic branch perch line
  drawCrayonLine(
    ctx,
    cx - r * 0.84,
    cy + r * 0.90,
    cx + r * 0.84,
    cy + r * 0.86,
    spec.accent,
    3.4,
    99,
    segmentProgress(p, 0.76, 0.92)
  );

  if (spec.label && p > 0.82) {
    ctx.save();
    ctx.globalAlpha = segmentProgress(p, 0.82, 1.0);
    drawCrayonText(ctx, spec.label, cx - r * 0.74, cy + r * 1.32, spec.accent, Math.max(20, Math.round(r * 0.45)), 203, inkFont);
    ctx.restore();
  }

  if (nibTip && p < 0.96) {
    ctx.save();
    ctx.fillStyle = '#0ea5e9';
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(nibTip[0], nibTip[1], Math.max(4, r * 0.085), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Reusable 3D curved academic paper / book-excerpt deck asset.
 * Drop any deck config ({ id, pages, annotations, accentColor, floatOffset, ... })
 * to display it floating gracefully beside its sphere with:
 *   - Gentle slow vertical breathing float
 *   - Physical curling & flexing page-turn deformation across vertices
 *   - Pure transparency bottom vignette + feathered cast shadow onto the sphere
 *   - Live animated wax-crayon highlights, underlines, Shantell Sans margin notes & doodles
 */
export class ModularPaperDeck3D {
  constructor(parentScene, anchorMap, getSettings = null) {
    this.scene = parentScene;
    this.anchorMap = anchorMap; // Map<nodeId, nodeEntry>
    this.getSettings = getSettings || (() => ({}));
    this.activeDeck = null;
    this.activeAnchor = null;
    this.currentPageIdx = 0; // 0-indexed within activeDeck.pages
    this.displayPageIdx = 0; // swapped midway through physical curl!
    this.visible = false;
    this.enterProgress = 0;

    // Physical page curl flip state
    this.flipProgress = 1;
    this.flipDir = 1;
    this.flipSwapped = true;
    this.flipDuration = 0.68;

    // Live wax-crayon drawing state
    this.inkProgress = 0;
    this.inkPlaying = false;

    // Image cache keyed by URL
    this.imageCache = new Map();

    // Offscreen compositing canvas for page + wax-crayon annotations
    this.canvas = document.createElement('canvas');
    this.canvas.width = 760;
    this.canvas.height = 984;
    this.ctx = this.canvas.getContext('2d');

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 8;

    this.alphaMap = createPaperAlphaMap();

    // Subtle organic cotton-rag laid paper grain bump texture
    const fiberC = document.createElement('canvas');
    fiberC.width = 256;
    fiberC.height = 256;
    const fCtx = fiberC.getContext('2d');
    const fRand = seededRand(515);
    fCtx.fillStyle = '#808080';
    fCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i++) {
      const v = 104 + Math.floor(fRand() * 48);
      fCtx.fillStyle = `rgb(${v},${v},${v})`;
      fCtx.fillRect(fRand() * 256, fRand() * 256, 1 + fRand() * 3, 1);
    }
    this.paperBump = new THREE.CanvasTexture(fiberC);
    this.paperBump.wrapS = THREE.RepeatWrapping;
    this.paperBump.wrapT = THREE.RepeatWrapping;
    this.paperBump.repeat.set(3, 4);

    this.group = new THREE.Group();
    this.group.visible = false;

    // High-resolution subdivided sheet so page curl bends smoothly like physical stock
    this.sheetW = 2.34;
    this.sheetH = this.sheetW * (984 / 760);
    const geo = new THREE.PlaneGeometry(this.sheetW, this.sheetH, 40, 44);
    this.geometry = geo;

    // Store rest positions for zero-allocation vertex curl deformation
    const pos = geo.attributes.position;
    this.restXY = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      this.restXY[i * 2] = pos.getX(i);
      this.restXY[i * 2 + 1] = pos.getY(i);
    }
    this.applySheetDeform(0, 1);

    this.material = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#c2beb0'),
      map: this.texture,
      alphaMap: this.alphaMap,
      bumpMap: this.paperBump,
      bumpScale: 0.012,
      transparent: true,
      opacity: 0.995,
      alphaTest: 0.04,
      roughness: 0.96,
      metalness: 0.0,
      envMapIntensity: 0.08,
      emissive: new THREE.Color('#000000'),
      emissiveIntensity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: true,
    });

    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = false;
    this.mesh.renderOrder = 12;
    this.mesh.userData = { isPaper3D: true };
    this.lastInkFont = (this.getSettings && this.getSettings().inkFont) || 'Comic Neue';

    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      alphaMap: this.alphaMap,
      alphaTest: 0.24,
    });

    this.group.add(this.mesh);

    // Subtle glowing folio edge strip along top rim
    const barGeo = new THREE.BoxGeometry(this.sheetW * 0.88, 0.017, 0.017);
    this.topBarMat = new THREE.MeshBasicMaterial({
      color: '#7dd3fc',
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
    });
    const topBar = new THREE.Mesh(barGeo, this.topBarMat);
    topBar.position.set(0, this.sheetH * 0.492, 0.02);
    topBar.renderOrder = 4;
    this.group.add(topBar);

    // Dedicated shadow-casting key light moved to active node's sphere
    this.shadowLight = new THREE.DirectionalLight('#fff8eb', 0);
    this.shadowLight.castShadow = true;
    this.shadowLight.shadow.mapSize.set(1024, 1024);
    this.shadowLight.shadow.camera.near = 0.5;
    this.shadowLight.shadow.camera.far = 16;
    const sc = 3.2;
    this.shadowLight.shadow.camera.left = -sc;
    this.shadowLight.shadow.camera.right = sc;
    this.shadowLight.shadow.camera.top = sc;
    this.shadowLight.shadow.camera.bottom = -sc;
    this.shadowLight.shadow.bias = -0.0012;
    this.shadowLight.shadow.radius = 4.2;
    this.scene.add(this.shadowLight);
    this.scene.add(this.shadowLight.target);
    this.scene.add(this.group);
  }

  /**
   * Deforms the paper vertices:
   * - At rest (flipP = 0 or 1): subtle organic rag-paper bow + corner lift
   * - Mid-turn (0 < flipP < 1): sweeping cylindrical page curl + spine flex!
   */
  applySheetDeform(flipP, dir) {
    const pos = this.geometry.attributes.position;
    const W = this.sheetW;
    const H = this.sheetH;
    const halfW = W * 0.5;
    const halfH = H * 0.5;

    // Smooth bell wave peaking at flipP = 0.5
    const turnWave = Math.sin(flipP * Math.PI);
    const foldSweep = flipP < 0.5 ? flipP * 2 : (1 - flipP) * 2;

    for (let i = 0; i < pos.count; i++) {
      const rx = this.restXY[i * 2];
      const ry = this.restXY[i * 2 + 1];
      const nx = rx / halfW; // -1..1
      const ny = ry / halfH; // -1..1

      // Resting subtle physical bow
      let x = rx;
      let y = ry;
      let z = -0.088 * (nx * nx) + 0.036 * Math.sin(ny * 1.4) + 0.025 * nx * Math.max(0, -ny);

      if (turnWave > 0.001) {
        const curlMult = this.getSettings().pageCurlDepth ?? 1.0;
        // Normalized coordinate from peeling edge (u=1 at moving edge, u=0 at hinge spine)
        const u = dir >= 0 ? (nx + 1) * 0.5 : (1 - nx) * 0.5;
        // Diagonal slight peel angle so top/bottom corners trail gracefully like a real page turn
        const diag = Math.max(0, Math.min(1, u + (ny * -0.14) * turnWave));
        // Cylindrical curl bend + flex wave
        const curlAngle = diag * turnWave * 1.55 * curlMult;
        const bend = Math.sin(curlAngle) * 0.62 * curlMult;
        const tuck = (1 - Math.cos(curlAngle)) * 0.42 * curlMult;
        const edgeShift = dir >= 0 ? -tuck : tuck;

        x += edgeShift * W * 0.55;
        // Subtle vertical fan lift as the corner peels
        y += Math.sin(diag * Math.PI) * turnWave * 0.08 * curlMult * (ny > 0 ? 1 : 0.4);
        z += bend + Math.sin(u * Math.PI * 1.35) * foldSweep * 0.24 * curlMult;
      }

      pos.setXYZ(i, x, y, z);
    }

    pos.needsUpdate = true;
    this.geometry.computeVertexNormals();
  }

  preloadDeck(deck) {
    if (!deck) return;
    deck.pages.forEach((p) => {
      if (this.imageCache.has(p.src)) return;
      const img = new Image();
      img.onload = () => {
        this.imageCache.set(p.src, img);
        if (this.activeDeck === deck && deck.pages[this.displayPageIdx]?.src === p.src) {
          this.redrawCanvas();
        }
      };
      img.src = p.src;
    });
  }

  showDeck(nodeId, deck, pageIdx = 0) {
    const anchor = this.anchorMap.get(nodeId);
    if (!deck || !anchor) {
      this.hide();
      return;
    }

    const switchingDeck = this.activeDeck !== deck;
    this.activeDeck = deck;
    this.activeAnchor = anchor;
    this.topBarMat.color.set(anchor.data.color || '#7dd3fc');
    this.preloadDeck(deck);

    this.visible = true;
    this.group.visible = true;
    if (switchingDeck) this.enterProgress = 0;

    this.currentPageIdx = Math.max(0, Math.min(deck.pages.length - 1, pageIdx));
    this.displayPageIdx = this.currentPageIdx;
    this.flipProgress = 1;
    this.flipSwapped = true;
    this.inkProgress = 0;
    this.inkPlaying = !!this.getPageAnnotation(this.displayPageIdx);
    this.redrawCanvas();
  }

  generateCoverDataUrl(paper, accentHex = '#22d3ee') {
    const c = document.createElement('canvas');
    c.width = 760;
    c.height = 980;
    const ctx = c.getContext('2d');
    const isBook = paper.kind === 'book';
    const isEssay = paper.kind === 'essay';

    // Textured paper/cloth background
    if (isBook) {
      const bg = ctx.createLinearGradient(0, 0, 760, 980);
      bg.addColorStop(0, '#102138');
      bg.addColorStop(0.55, '#0b182a');
      bg.addColorStop(1, '#07101e');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 760, 980);
      // Spine shadow
      const sp = ctx.createLinearGradient(0, 0, 78, 0);
      sp.addColorStop(0, 'rgba(0,0,0,0.55)');
      sp.addColorStop(0.45, 'rgba(255,255,255,0.06)');
      sp.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sp;
      ctx.fillRect(0, 0, 78, 980);
      // Embossed gold/accent double frame
      ctx.strokeStyle = accentHex;
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 4;
      ctx.strokeRect(58, 56, 650, 868);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(72, 70, 622, 840);
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = '#f5f1e6';
      ctx.fillRect(0, 0, 760, 980);
      // Crisp top rule bar
      ctx.fillStyle = accentHex;
      ctx.fillRect(0, 0, 760, 14);
      ctx.strokeStyle = 'rgba(15, 29, 46, 0.14)';
      ctx.lineWidth = 2;
      ctx.strokeRect(42, 46, 676, 888);
    }

    const ink = isBook ? '#f0f7ff' : '#102033';
    const subInk = isBook ? 'rgba(206, 228, 248, 0.78)' : '#3c5268';
    const yr = paper.year < 0 ? `c. ${Math.abs(paper.year)} BCE` : String(paper.year);

    // Top badge
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillStyle = isBook ? accentHex : '#0f3f63';
    ctx.fillText(
      `${isBook ? 'BOOK COVER' : isEssay ? 'ESSAY · SUBSTACK' : 'ACADEMIC PAPER'}  ·  ${yr}`,
      94,
      128
    );

    // Wrapped title
    ctx.font = '700 44px Georgia, serif';
    ctx.fillStyle = ink;
    const words = String(paper.title || '').split(' ');
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > 560 && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    let ty = 224;
    lines.slice(0, 6).forEach((ln) => {
      ctx.fillText(ln, 94, ty);
      ty += 56;
    });

    // Divider rule
    ctx.fillStyle = accentHex;
    ctx.fillRect(94, ty + 14, 160, 5);

    // Authors & venue
    ctx.font = '600 24px "Space Grotesk", sans-serif';
    ctx.fillStyle = ink;
    const authLines = String(paper.authors || '').match(/.{1,42}(\s|$)/g) || [paper.authors || ''];
    let ay = ty + 70;
    authLines.slice(0, 3).forEach((ln) => {
      ctx.fillText(ln.trim(), 94, ay);
      ay += 32;
    });

    ctx.font = '500 20px "JetBrains Mono", monospace';
    ctx.fillStyle = subInk;
    ctx.fillText(String(paper.venue || '').slice(0, 44), 94, ay + 16);

    // Abstract / key claim box
    const bx = 94;
    const by = Math.max(ay + 72, 540);
    ctx.fillStyle = isBook ? 'rgba(255,255,255,0.06)' : 'rgba(15, 29, 46, 0.05)';
    ctx.fillRect(bx, by, 572, 260);
    ctx.fillStyle = accentHex;
    ctx.fillRect(bx, by, 6, 260);

    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.fillStyle = isBook ? accentHex : '#0f3f63';
    ctx.fillText('KEY THESIS / FINDING', bx + 28, by + 40);

    ctx.font = '400 23px Georgia, serif';
    ctx.fillStyle = ink;
    const cleanClaim = String(paper.claim || '').replace(/\*/g, '');
    const cWords = cleanClaim.split(' ');
    let cLine = '';
    let cy = by + 84;
    for (const w of cWords) {
      const test = cLine ? `${cLine} ${w}` : w;
      if (ctx.measureText(test).width > 516 && cLine) {
        ctx.fillText(cLine, bx + 28, cy);
        cLine = w;
        cy += 34;
        if (cy > by + 236) break;
      } else {
        cLine = test;
      }
    }
    if (cLine && cy <= by + 236) ctx.fillText(cLine, bx + 28, cy);

    // Bottom lecture cue
    ctx.font = '500 18px "Space Grotesk", sans-serif';
    ctx.fillStyle = subInk;
    ctx.fillText('Click Paper Deck / Snippets tab for full citations & highlights →', 94, 888);

    return c.toDataURL('image/png');
  }

  showVirtualCover(nodeId, paper) {
    const anchor = this.anchorMap.get(nodeId);
    if (!anchor || !paper) return;
    const src = this.generateCoverDataUrl(paper, anchor.data.color || '#22d3ee');
    const virtualDeck = {
      id: `cover-${paper.id}`,
      badge: paper.title,
      pages: [{ page: 1, src, caption: paper.venue }],
      annotations: {},
    };
    const img = new Image();
    img.onload = () => {
      this.imageCache.set(src, img);
      if (this.activeDeck === virtualDeck) this.redrawCanvas();
    };
    img.src = src;
    this.activeDeck = virtualDeck;
    this.activeAnchor = anchor;
    this.topBarMat.color.set(anchor.data.color || '#7dd3fc');
    this.visible = true;
    this.group.visible = true;
    this.enterProgress = Math.max(this.enterProgress, 0.92);
    this.currentPageIdx = 0;
    this.displayPageIdx = 0;
    this.flipProgress = 1;
    this.flipDir = 1;
    this.flipSwapped = true;
    this.inkPlaying = false;
    this.applySheetDeform(0, 1);
    this.redrawCanvas();
  }

  hide() {
    this.visible = false;
    this.inkPlaying = false;
  }

  setPage(pageIdx, animateFlip = true, dir = 1) {
    if (!this.activeDeck) return;
    const len = this.activeDeck.pages.length;
    const nextIdx = Math.max(0, Math.min(len - 1, pageIdx));
    if (nextIdx === this.currentPageIdx && animateFlip) {
      this.replayInk();
      return;
    }
    this.currentPageIdx = nextIdx;
    this.flipDir = dir;

    if (animateFlip && len > 1) {
      this.flipProgress = 0;
      this.flipSwapped = false;
      this.inkProgress = 0;
      this.inkPlaying = false;
    } else {
      this.displayPageIdx = nextIdx;
      this.flipProgress = 1;
      this.flipSwapped = true;
      this.inkProgress = 0;
      this.inkPlaying = !!this.getPageAnnotation(this.displayPageIdx);
      this.redrawCanvas();
    }
  }

  replayInk() {
    this.inkProgress = 0;
    this.inkStartMs = 0;
    this.inkPlaying = !!this.getPageAnnotation(this.displayPageIdx);
    this.redrawCanvas();
  }

  getPageAnnotation(pageIdx) {
    if (!this.activeDeck) return null;
    const p = this.activeDeck.pages[pageIdx];
    if (!p) return null;
    return this.activeDeck.annotations?.[p.page] || null;
  }

  redrawCanvas() {
    if (!this.activeDeck) return;
    const pageObj = this.activeDeck.pages[this.displayPageIdx];
    if (!pageObj) return;
    const img = this.imageCache.get(pageObj.src);
    if (!img) return;

    const w = this.canvas.width;
    const h = this.canvas.height;
    const ctx = this.ctx;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#fcfaf4';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    // Subtle directional paper shading
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, 'rgba(255, 250, 238, 0.08)');
    g.addColorStop(0.6, 'rgba(186, 230, 253, 0.03)');
    g.addColorStop(1, 'rgba(15, 23, 42, 0.08)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Live animated wax-crayon highlights, underlines, Shantell Sans margin notes & doodles
    const ann = this.getPageAnnotation(this.displayPageIdx);
    if (ann) {
      const p = this.inkProgress;

      (ann.highlights || []).forEach((hl, hi) => {
        const sp = segmentProgress(p, hl.start, hl.end);
        if (sp <= 0) return;

        hl.rects.forEach((rect, rIdx) => {
          const lineStart = rIdx / hl.rects.length;
          const lineEnd = (rIdx + 1) / hl.rects.length;
          const lp = segmentProgress(sp, lineStart, lineEnd);
          if (lp <= 0) return;

          const x0 = rect[0] * w - 3;
          const y0 = rect[1] * h - 2;
          const rw = (rect[2] - rect[0]) * w + 6;
          const rh = (rect[3] - rect[1]) * h + 4;

          drawCrayonHighlight(ctx, x0, y0, rw * lp, rh, hl.color, 31 + hi * 17 + rIdx * 7);

          if (hl.underline) {
            drawCrayonLine(
              ctx,
              x0,
              y0 + rh + 1.5,
              x0 + rw,
              y0 + rh + 0.5,
              hl.inkColor,
              2.8,
              91 + hi * 23 + rIdx * 11,
              lp
            );
          }
        });
      });

      (ann.notes || []).forEach((n, ni) => {
        const sp = segmentProgress(p, n.start, n.end);
        if (sp <= 0) return;
        ctx.save();
        ctx.globalAlpha = sp;

        const fx = n.arrowFrom[0] * w;
        const fy = n.arrowFrom[1] * h;
        const tx = n.arrowTo[0] * w;
        const ty = n.arrowTo[1] * h;
        const mx = (fx + tx) * 0.5;
        const my = Math.min(fy, ty) - 16;

        // Rough wax-crayon arrow curve
        drawCrayonLine(ctx, fx, fy, mx, my, n.color, 2.2, 13 + ni * 31, Math.min(1, sp * 1.4));
        drawCrayonLine(ctx, mx, my, tx, ty, n.color, 2.2, 29 + ni * 37, Math.max(0, (sp - 0.3) / 0.7));
        const ang = Math.atan2(ty - my, tx - mx);
        if (sp > 0.72) {
          drawCrayonLine(ctx, tx, ty, tx - Math.cos(ang - 0.45) * 9, ty - Math.sin(ang - 0.45) * 9, n.color, 2.2, 41 + ni);
          drawCrayonLine(ctx, tx, ty, tx - Math.cos(ang + 0.45) * 9, ty - Math.sin(ang + 0.45) * 9, n.color, 2.2, 47 + ni);
        }

        const lines = n.text.split('\n');
        const inkFont = (this.getSettings && this.getSettings().inkFont) || 'Shantell Sans';
        lines.forEach((ln, li) => {
          drawCrayonText(ctx, ln, n.x * w, n.y * h + li * 25, n.color, n.fontSize || 23, 300 + ni * 17 + li * 5, inkFont);
        });
        ctx.restore();
      });

      if (ann.drawOwl) {
        const op = segmentProgress(p, ann.drawOwl.start, ann.drawOwl.end);
        const inkFont = (this.getSettings && this.getSettings().inkFont) || 'Comic Neue';
        drawInkOwl(ctx, w, h, ann.drawOwl, op, inkFont);
      }
    }

    // Dynamic curl crease shading overlay during physical page turn!
    if (this.flipProgress < 1) {
      const wave = Math.sin(this.flipProgress * Math.PI);
      const gx0 = this.flipDir >= 0 ? w * (1 - this.flipProgress) : w * this.flipProgress;
      const creaseGrad = ctx.createLinearGradient(gx0 - 90, 0, gx0 + 90, 0);
      creaseGrad.addColorStop(0, 'rgba(8, 16, 32, 0)');
      creaseGrad.addColorStop(0.45, `rgba(8, 16, 32, ${(wave * 0.24).toFixed(3)})`);
      creaseGrad.addColorStop(0.55, `rgba(255, 252, 240, ${(wave * 0.18).toFixed(3)})`);
      creaseGrad.addColorStop(1, 'rgba(8, 16, 32, 0)');
      ctx.fillStyle = creaseGrad;
      ctx.fillRect(0, 0, w, h);
    }

    this.texture.needsUpdate = true;
  }

  update(t, dt) {
    if (!this.activeAnchor) return;
    const anchorPos = this.activeAnchor.group.position;

    if (this.visible) {
      this.enterProgress = Math.min(1, this.enterProgress + dt * 1.05);
    } else if (this.enterProgress > 0) {
      this.enterProgress = Math.max(0, this.enterProgress - dt * 1.8);
      if (this.enterProgress === 0) {
        this.group.visible = false;
        this.shadowLight.intensity = 0;
        return;
      }
    } else {
      return;
    }

    const ease = 1 - Math.pow(1 - this.enterProgress, 3);
    const s = this.getSettings();
    const bobAmp = s.paperBobAmp ?? 0.016;
    const bobSpeed = s.paperBobSpeed ?? 0.38;
    const turnSpeed = s.pageTurnSpeed ?? 1.0;
    const hlSpeed = s.highlightSpeed ?? 1.0;
    const targetOp = s.paperOpacity ?? 0.995;
    const shadowEnabled = s.paperShadows !== false;
    const shadowInt = s.castShadowIntensity ?? 1.32;

    // Calmer, configurable vertical float (placed cleanly inside viewport & in front of dimmed sphere)
    const targetPos = new THREE.Vector3(
      anchorPos.x - 0.14,
      anchorPos.y + 0.04 + Math.sin(t * bobSpeed) * bobAmp,
      anchorPos.z + 2.55
    );
    const startPos = new THREE.Vector3(anchorPos.x - 3.2, anchorPos.y + 1.25, anchorPos.z + 5.9);
    this.group.position.lerpVectors(startPos, targetPos, ease);

    // Physical page-curl turn animation
    if (this.flipProgress < 1) {
      this.flipProgress = Math.min(1, this.flipProgress + (dt * turnSpeed) / this.flipDuration);
      if (!this.flipSwapped && this.flipProgress >= 0.48) {
        this.flipSwapped = true;
        this.displayPageIdx = this.currentPageIdx;
        this.inkProgress = 0;
        this.inkStartMs = 0;
        this.inkPlaying = !!this.getPageAnnotation(this.displayPageIdx);
      }
      this.applySheetDeform(this.flipProgress, this.flipDir);
      this.redrawCanvas();
    } else if (this.inkPlaying) {
      this.applySheetDeform(0, 1);
    }

    // Gentle subtle sway instead of brisk wobble
    const flipYaw = this.flipProgress < 1 ? Math.sin(this.flipProgress * Math.PI) * 0.36 * this.flipDir : 0;
    this.group.rotation.set(
      -0.03 + (1 - ease) * -0.18 + Math.sin(t * bobSpeed * 0.72) * 0.008,
      0.09 + (1 - ease) * -0.32 + flipYaw + Math.cos(t * bobSpeed * 0.62) * 0.010,
      -0.015 + (1 - ease) * -0.09
    );
    this.group.scale.setScalar(0.78 + ease * 0.22);

    this.material.opacity = ease * targetOp;
    this.material.bumpScale = s.bumpScale ? s.bumpScale * 0.28 : 0.012;
    this.topBarMat.opacity = ease * 0.42;

    // Track active sphere with shadow light
    this.mesh.castShadow = shadowEnabled;
    this.shadowLight.target.position.copy(anchorPos);
    this.shadowLight.position.set(anchorPos.x - 3.6, anchorPos.y + 2.4, anchorPos.z + 5.6);
    this.shadowLight.intensity = shadowEnabled ? ease * shadowInt : 0.35 * ease;

    // Redraw immediately whenever margin inkFont changes in Settings Studio
    const curInkFont = s.inkFont || 'Comic Neue';
    if (curInkFont !== this.lastInkFont) {
      this.lastInkFont = curInkFont;
      this.redrawCanvas();
      if (document.fonts && document.fonts.load) {
        document.fonts.load(`700 24px "${curInkFont}"`).then(() => {
          if (this.lastInkFont === curInkFont) this.redrawCanvas();
        }).catch(() => {});
      }
    }

    // Live wax-crayon drawing (wall-clock time scaled by Highlight Speed slider)
    if (this.visible && this.enterProgress > 0.42 && this.flipProgress >= 1 && this.inkPlaying) {
      const now = performance.now();
      if (!this.inkStartMs) this.inkStartMs = now;
      const durMs = 2100 / Math.max(0.25, hlSpeed);
      this.inkProgress = Math.min(1, (now - this.inkStartMs) / durMs);
      this.redrawCanvas();
      if (this.inkProgress >= 1) {
        this.inkPlaying = false;
        this.inkStartMs = 0;
      }
    } else if (!this.inkPlaying) {
      this.inkStartMs = 0;
    }
  }
}
