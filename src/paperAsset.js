import * as THREE from 'three';

/**
 * Exact normalized PDF coordinates ([x0, y0, x1, y1] in 0..1 page space)
 * extracted directly from src/assets/subliminal_learning_2507.14805.pdf via PyMuPDF.
 */
export const OWL_ANNOTATIONS = {
  1: {
    highlights: [
      {
        rects: [[0.2351, 0.3746, 0.6168, 0.3872]],
        color: 'rgba(56, 189, 248, 0.30)',
        inkColor: '#0284c7',
        underline: true,
        start: 0.04,
        end: 0.22,
      },
      {
        rects: [[0.3588, 0.4023, 0.6585, 0.4149]],
        color: 'rgba(251, 191, 36, 0.34)',
        inkColor: '#b45309',
        underline: true,
        start: 0.22,
        end: 0.38,
      },
      {
        rects: [[0.2499, 0.4299, 0.4664, 0.4425]],
        color: 'rgba(45, 212, 191, 0.30)',
        inkColor: '#0f766e',
        underline: true,
        start: 0.38,
        end: 0.50,
      },
      {
        rects: [
          [0.5732, 0.5268, 0.7649, 0.5394],
          [0.2351, 0.5406, 0.4135, 0.5532],
        ],
        color: 'rgba(251, 113, 133, 0.28)',
        inkColor: '#be123c',
        underline: true,
        start: 0.52,
        end: 0.70,
      },
    ],
    notes: [
      {
        x: 0.79,
        y: 0.388,
        text: 'zero semantic\nmentions!',
        color: '#0369a1',
        arrowFrom: [0.785, 0.398],
        arrowTo: [0.628, 0.382],
        start: 0.20,
        end: 0.34,
      },
      {
        x: 0.79,
        y: 0.545,
        text: 'filtering\ncan’t stop it!',
        color: '#be123c',
        arrowFrom: [0.785, 0.545],
        arrowTo: [0.766, 0.535],
        start: 0.66,
        end: 0.80,
      },
    ],
    drawOwl: {
      cx: 0.855,
      cy: 0.695,
      scale: 0.084,
      color: '#0f2b4c',
      accent: '#b45309',
      label: 'hoo knew?!',
      start: 0.72,
      end: 0.99,
    },
  },
  2: {
    highlights: [
      {
        rects: [[0.5387, 0.2305, 0.8195, 0.2433]],
        color: 'rgba(56, 189, 248, 0.32)',
        inkColor: '#0284c7',
        underline: true,
        start: 0.06,
        end: 0.32,
      },
      {
        rects: [[0.6158, 0.286, 0.8235, 0.2986]],
        color: 'rgba(251, 113, 133, 0.30)',
        inkColor: '#be123c',
        underline: true,
        start: 0.36,
        end: 0.60,
      },
      {
        rects: [[0.3803, 0.2999, 0.7265, 0.3125]],
        color: 'rgba(251, 191, 36, 0.34)',
        inkColor: '#b45309',
        underline: true,
        start: 0.58,
        end: 0.84,
      },
    ],
    notes: [
      {
        x: 0.77,
        y: 0.345,
        text: 'even removing\n“666” fails!',
        color: '#be123c',
        arrowFrom: [0.77, 0.335],
        arrowTo: [0.72, 0.316],
        start: 0.76,
        end: 0.96,
      },
    ],
  },
  5: {
    highlights: [
      {
        rects: [[0.3368, 0.1202, 0.8235, 0.1328]],
        color: 'rgba(251, 191, 36, 0.38)',
        inkColor: '#b45309',
        underline: true,
        start: 0.05,
        end: 0.34,
      },
      {
        rects: [[0.1765, 0.1341, 0.3674, 0.1467]],
        color: 'rgba(56, 189, 248, 0.38)',
        inkColor: '#0369a1',
        underline: true,
        start: 0.34,
        end: 0.56,
      },
      {
        rects: [[0.5474, 0.1756, 0.8235, 0.1882]],
        color: 'rgba(45, 212, 191, 0.30)',
        inkColor: '#0f766e',
        underline: true,
        start: 0.56,
        end: 0.76,
      },
    ],
    notes: [
      {
        x: 0.49,
        y: 0.095,
        text: '12%  →  over 60% owls!!',
        color: '#b45309',
        arrowFrom: [0.47, 0.103],
        arrowTo: [0.35, 0.132],
        start: 0.50,
        end: 0.72,
      },
    ],
    drawOwl: {
      cx: 0.86,
      cy: 0.135,
      scale: 0.056,
      color: '#1e3a5f',
      accent: '#d97706',
      label: '5× jump!',
      start: 0.72,
      end: 0.99,
    },
  },
};

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function segmentProgress(t, start, end) {
  return clamp01((t - start) / Math.max(0.001, end - start));
}

/**
 * Generates a pure transparency alphaMap:
 * - Nearly solid/opaque over the top & middle of the document
 * - Soft feathered edges on sides & top
 * - Pronounced graceful transparency fade toward the BOTTOM so Sphere 06 glows through!
 */
function createPaperAlphaMap() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 660;
  const ctx = c.getContext('2d');

  // Start white (opaque)
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, c.width, c.height);

  // Soft vertical bottom fade (pure transparency vignette — NOT color!)
  const vGrad = ctx.createLinearGradient(0, 0, 0, c.height);
  vGrad.addColorStop(0.0, 'rgba(0,0,0,0.48)');
  vGrad.addColorStop(0.032, 'rgba(0,0,0,0)');
  vGrad.addColorStop(0.76, 'rgba(0,0,0,0)');
  vGrad.addColorStop(0.88, 'rgba(0,0,0,0.36)');
  vGrad.addColorStop(0.96, 'rgba(0,0,0,0.78)');
  vGrad.addColorStop(1.0, 'rgba(0,0,0,0.99)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle horizontal edge feather only on outermost 3.5% so right-margin ink notes stay razor-sharp
  const hGrad = ctx.createLinearGradient(0, 0, c.width, 0);
  hGrad.addColorStop(0.0, 'rgba(0,0,0,0.52)');
  hGrad.addColorStop(0.035, 'rgba(0,0,0,0)');
  hGrad.addColorStop(0.965, 'rgba(0,0,0,0)');
  hGrad.addColorStop(1.0, 'rgba(0,0,0,0.52)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, c.width, c.height);

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Draws a charming hand-sketched fountain-pen owl incrementally (p in 0..1).
 */
function drawInkOwl(ctx, w, h, spec, p) {
  if (p <= 0) return;
  const cx = spec.cx * w;
  const cy = spec.cy * h;
  const r = spec.scale * w;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = spec.color;
  ctx.lineWidth = Math.max(2.6, r * 0.052);

  // Helper to stroke a partial path length cleanly
  const strokePart = (drawFn, tStart, tEnd, color = spec.color, lwScale = 1) => {
    const sp = segmentProgress(p, tStart, tEnd);
    if (sp <= 0) return null;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(2.2, r * 0.052 * lwScale);
    ctx.beginPath();
    const tip = drawFn(sp);
    ctx.stroke();
    ctx.restore();
    return sp < 1 ? tip : null;
  };

  let nibTip = null;

  // 1. Rounded feathery body outline
  nibTip =
    strokePart((sp) => {
      const a0 = -Math.PI * 0.42;
      const a1 = a0 + Math.PI * 1.84 * sp;
      ctx.ellipse(cx, cy + r * 0.25, r * 0.62, r * 0.72, 0, a0, a1);
      return [cx + Math.cos(a1) * r * 0.62, cy + r * 0.25 + Math.sin(a1) * r * 0.72];
    }, 0.0, 0.22) || nibTip;

  // 2. Head circle + pointed ear tufts
  nibTip =
    strokePart((sp) => {
      const pts = [
        [cx - r * 0.46, cy - r * 0.34],
        [cx - r * 0.56, cy - r * 0.76],
        [cx - r * 0.22, cy - r * 0.54],
        [cx, cy - r * 0.58],
        [cx + r * 0.22, cy - r * 0.54],
        [cx + r * 0.56, cy - r * 0.76],
        [cx + r * 0.46, cy - r * 0.34],
      ];
      const maxSeg = (pts.length - 1) * sp;
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        if (i <= Math.floor(maxSeg)) {
          ctx.lineTo(pts[i][0], pts[i][1]);
        } else {
          const f = maxSeg - (i - 1);
          const x = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f;
          const y = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f;
          ctx.lineTo(x, y);
          return [x, y];
        }
      }
      return pts[pts.length - 1];
    }, 0.20, 0.42) || nibTip;

  // 3. Big round eyes
  nibTip =
    strokePart((sp) => {
      const a = Math.PI * 2 * sp;
      ctx.arc(cx - r * 0.22, cy - r * 0.22, r * 0.19, -Math.PI / 2, -Math.PI / 2 + a);
      return [cx - r * 0.22 + Math.cos(-Math.PI / 2 + a) * r * 0.19, cy - r * 0.22 + Math.sin(-Math.PI / 2 + a) * r * 0.19];
    }, 0.40, 0.54, spec.color, 0.9) || nibTip;

  nibTip =
    strokePart((sp) => {
      const a = Math.PI * 2 * sp;
      ctx.arc(cx + r * 0.22, cy - r * 0.22, r * 0.19, -Math.PI / 2, -Math.PI / 2 + a);
      return [cx + r * 0.22 + Math.cos(-Math.PI / 2 + a) * r * 0.19, cy - r * 0.22 + Math.sin(-Math.PI / 2 + a) * r * 0.19];
    }, 0.52, 0.66, spec.color, 0.9) || nibTip;

  // Pupils + glint once eyes finish
  if (p > 0.62) {
    ctx.fillStyle = spec.color;
    [-0.22, 0.22].forEach((ox) => {
      ctx.beginPath();
      ctx.arc(cx + r * ox - r * 0.03, cy - r * 0.22, r * 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(cx + r * ox - r * 0.06, cy - r * 0.25, r * 0.028, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = spec.color;
    });
  }

  // 4. Amber beak + scalloped chest feathers + wing fold
  nibTip =
    strokePart((sp) => {
      ctx.moveTo(cx - r * 0.08, cy - r * 0.11);
      ctx.lineTo(cx, cy + r * 0.06 * sp);
      if (sp > 0.5) ctx.lineTo(cx + r * 0.08 * (sp - 0.5) * 2, cy - r * 0.11);
      return [cx, cy + r * 0.05];
    }, 0.64, 0.76, spec.accent, 1.05) || nibTip;

  // Folded wing curve
  nibTip =
    strokePart((sp) => {
      ctx.moveTo(cx - r * 0.45, cy + r * 0.08);
      ctx.quadraticCurveTo(cx - r * 0.22, cy + r * 0.56 * sp, cx - r * 0.42, cy + r * 0.72 * sp);
      return [cx - r * 0.42, cy + r * 0.72 * sp];
    }, 0.72, 0.84, spec.color, 0.85) || nibTip;

  // Little talons + perch branch line
  strokePart((sp) => {
    const lx = cx - r * 0.78;
    const rx = cx + r * 0.78 * sp + lx * (1 - sp);
    ctx.moveTo(lx, cy + r * 0.99);
    ctx.lineTo(rx, cy + r * 0.96);
    return [rx, cy + r * 0.96];
  }, 0.80, 0.92, spec.accent, 0.95);

  // Cute handwritten caption under sketch
  if (spec.label && p > 0.84) {
    const lp = segmentProgress(p, 0.84, 1.0);
    ctx.save();
    ctx.globalAlpha = lp;
    ctx.font = `700 ${Math.round(r * 0.46)}px "Caveat", cursive`;
    ctx.fillStyle = spec.accent;
    ctx.textAlign = 'center';
    ctx.fillText(spec.label, cx, cy + r * 1.38);
    ctx.restore();
  }

  // Tiny glowing ink-pen nib indicator while actively drawing!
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
 * 3D floating, curved, lit paper sheet asset positioned gracefully on the left side
 * in front of Sphere 06, casting a real soft shadow onto the sphere behind it.
 */
export class FloatingPaper3D {
  constructor(parentScene, anchorNodeEntry, pageSources) {
    this.scene = parentScene;
    this.anchor = anchorNodeEntry;
    this.pageSources = pageSources;
    this.currentPage = 1; // 1-indexed
    this.visible = false;
    this.enterProgress = 0; // 0 hidden -> 1 fully arrived
    this.flipProgress = 1; // 0..1 page turn
    this.flipDir = 1;
    this.inkProgress = 0; // 0..1 live pen drawing progress
    this.inkPlaying = false;
    this.loadedImages = new Map();

    // Offscreen compositing canvas for PDF + animated ink annotations
    this.canvas = document.createElement('canvas');
    this.canvas.width = 827;
    this.canvas.height = 1070;
    this.ctx = this.canvas.getContext('2d');

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 8;

    this.alphaMap = createPaperAlphaMap();

    this.group = new THREE.Group();
    this.group.visible = false;

    // Subdivided slightly-curled sheet so raking directional light sculpts it like physical paper
    const W = 2.38;
    const H = W * (1070 / 827);
    const geo = new THREE.PlaneGeometry(W, H, 32, 42);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const nx = x / (W * 0.5);
      const ny = y / (H * 0.5);
      // Graceful slight paper bow + gentle lower-right curl
      const curl = -0.095 * (nx * nx) + 0.045 * Math.sin(ny * 1.45) + 0.03 * nx * Math.max(0, -ny);
      pos.setZ(i, curl);
    }
    geo.computeVertexNormals();

    this.material = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#c8c5be'),
      map: this.texture,
      alphaMap: this.alphaMap,
      transparent: true,
      opacity: 0.96,
      alphaTest: 0.04,
      roughness: 0.92,
      metalness: 0.0,
      emissive: new THREE.Color('#000000'),
      emissiveIntensity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: true,
    });

    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = false;
    this.mesh.renderOrder = 3;
    this.mesh.userData = { isPaper3D: true };

    // Matching depth material so the transparency vignette also feathers the cast shadow accurately!
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      alphaMap: this.alphaMap,
      alphaTest: 0.24,
    });

    this.group.add(this.mesh);

    // Subtle soft glowing top-edge rim accent (delicate Minority Report folio framing)
    const barGeo = new THREE.BoxGeometry(W * 0.88, 0.018, 0.018);
    const barMat = new THREE.MeshBasicMaterial({
      color: '#7dd3fc',
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
    });
    const topBar = new THREE.Mesh(barGeo, barMat);
    topBar.position.set(0, H * 0.49, 0.02);
    topBar.renderOrder = 4;
    this.group.add(topBar);
    this.topBarMat = barMat;

    // Dedicated shadow-casting key light positioned so the floating paper casts a crisp soft shadow onto Sphere 06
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
    this.shadowLight.target = this.anchor.sphereMesh;
    this.scene.add(this.shadowLight);

    this.scene.add(this.group);

    // Preload all 6 rendered PDF pages eagerly
    this.pageSources.forEach((p) => {
      const img = new Image();
      img.onload = () => {
        this.loadedImages.set(p.page, img);
        if (p.page === this.currentPage) this.redrawCanvas();
      };
      img.src = p.src;
    });
  }

  show(pageNum = this.currentPage) {
    this.visible = true;
    this.group.visible = true;
    this.enterProgress = 0;
    this.setPage(pageNum, false);
    this.replayInk();
  }

  hide() {
    this.visible = false;
    this.inkPlaying = false;
  }

  setPage(pageNum, animateFlip = true, dir = 1) {
    this.currentPage = Math.max(1, Math.min(this.pageSources.length, pageNum));
    if (animateFlip) {
      this.flipProgress = 0;
      this.flipDir = dir;
    }
    this.inkProgress = 0;
    this.inkPlaying = !!OWL_ANNOTATIONS[this.currentPage];
    this.redrawCanvas();
  }

  replayInk() {
    this.inkProgress = 0;
    this.inkPlaying = !!OWL_ANNOTATIONS[this.currentPage];
    this.redrawCanvas();
  }

  redrawCanvas() {
    const img = this.loadedImages.get(this.currentPage);
    if (!img) return;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const ctx = this.ctx;

    ctx.clearRect(0, 0, w, h);
    // Slightly warm rag-paper base tint
    ctx.fillStyle = '#fcfaf4';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    // Subtle cool-paper lighting overlay gradient
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, 'rgba(255, 250, 238, 0.08)');
    g.addColorStop(0.6, 'rgba(186, 230, 253, 0.04)');
    g.addColorStop(1, 'rgba(15, 23, 42, 0.08)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Draw live animated ink annotations for key pages (1, 2, 5)
    const ann = OWL_ANNOTATIONS[this.currentPage];
    if (ann) {
      const p = this.inkProgress;

      // 1) Translucent highlighter sweeps + hand-drawn ink underlines
      (ann.highlights || []).forEach((hl) => {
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

          // Highlighter wash
          ctx.save();
          ctx.fillStyle = hl.color;
          ctx.fillRect(x0, y0, rw * lp, rh);
          ctx.restore();

          // Slightly organic ink-pen underline
          if (hl.underline) {
            ctx.save();
            ctx.strokeStyle = hl.inkColor;
            ctx.lineWidth = 2.6;
            ctx.lineCap = 'round';
            ctx.beginPath();
            const ux1 = x0 + rw * lp;
            const uy = y0 + rh + 1.5;
            ctx.moveTo(x0, uy);
            ctx.quadraticCurveTo(x0 + rw * lp * 0.5, uy + (rIdx % 2 === 0 ? 1.8 : -1.2), ux1, uy - 0.6);
            ctx.stroke();

            // Glowing pen tip dot while actively underlining
            if (lp < 1) {
              ctx.fillStyle = hl.inkColor;
              ctx.shadowColor = hl.inkColor;
              ctx.shadowBlur = 10;
              ctx.beginPath();
              ctx.arc(ux1, uy, 4, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }
        });
      });

      // 2) Handwritten Caveat margin notes + curved ink arrows
      (ann.notes || []).forEach((n) => {
        const sp = segmentProgress(p, n.start, n.end);
        if (sp <= 0) return;
        ctx.save();
        ctx.globalAlpha = sp;
        ctx.strokeStyle = n.color;
        ctx.fillStyle = n.color;
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';

        // Curved ink arrow
        const fx = n.arrowFrom[0] * w;
        const fy = n.arrowFrom[1] * h;
        const tx = n.arrowTo[0] * w;
        const ty = n.arrowTo[1] * h;
        const mx = (fx + tx) * 0.5;
        const my = Math.min(fy, ty) - 18;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.quadraticCurveTo(mx, my, tx, ty);
        ctx.stroke();
        // Arrowhead
        const ang = Math.atan2(ty - my, tx - mx);
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx - Math.cos(ang - 0.45) * 9, ty - Math.sin(ang - 0.45) * 9);
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx - Math.cos(ang + 0.45) * 9, ty - Math.sin(ang + 0.45) * 9);
        ctx.stroke();

        // Handwriting callout text
        ctx.font = '700 28px "Caveat", cursive';
        const lines = n.text.split('\n');
        lines.forEach((ln, li) => {
          ctx.save();
          ctx.translate(n.x * w, n.y * h + li * 27);
          ctx.rotate(-0.045);
          ctx.fillText(ln, 0, 0);
          ctx.restore();
        });
        ctx.restore();
      });

      // 3) Little hand-sketched owl!
      if (ann.drawOwl) {
        const op = segmentProgress(p, ann.drawOwl.start, ann.drawOwl.end);
        drawInkOwl(ctx, w, h, ann.drawOwl, op);
      }
    }

    this.texture.needsUpdate = true;
  }

  /**
   * Called each animation frame from SpatialLectureScene.
   */
  update(t, dt) {
    const anchorPos = this.anchor.group.position;

    if (this.visible) {
      this.enterProgress = Math.min(1, this.enterProgress + dt * 1.15);
    } else if (this.enterProgress > 0) {
      this.enterProgress = Math.max(0, this.enterProgress - dt * 1.9);
      if (this.enterProgress === 0) {
        this.group.visible = false;
        this.shadowLight.intensity = 0;
        return;
      }
    } else {
      return;
    }

    const ease = 1 - Math.pow(1 - this.enterProgress, 3);

    // Float cleanly IN FRONT of Sphere 06 (shifted slightly left so Sphere 06's lit right surface & cast shadow peek out clearly!)
    const targetPos = new THREE.Vector3(
      anchorPos.x - 0.34,
      anchorPos.y + 0.04 + Math.sin(t * 0.9) * 0.032,
      anchorPos.z + 2.35
    );
    const startPos = new THREE.Vector3(anchorPos.x - 3.4, anchorPos.y + 1.5, anchorPos.z + 6.2);
    this.group.position.lerpVectors(startPos, targetPos, ease);

    // Page flip twist
    let flipRotY = 0;
    if (this.flipProgress < 1) {
      this.flipProgress = Math.min(1, this.flipProgress + dt * 2.4);
      flipRotY = Math.sin(this.flipProgress * Math.PI) * 0.85 * this.flipDir;
    }

    // Slight Minority-Report artistic tilt facing slightly toward viewer & panel
    this.group.rotation.set(
      -0.04 + (1 - ease) * -0.22 + Math.sin(t * 0.55) * 0.012,
      0.16 + (1 - ease) * -0.42 + flipRotY + Math.cos(t * 0.42) * 0.016,
      -0.025 + (1 - ease) * -0.12
    );
    this.group.scale.setScalar(0.76 + ease * 0.24);

    // Smooth opacity fade (almost completely opaque 0.995 when settled; alphaMap creates pure transparency vignette at bottom!)
    this.material.opacity = ease * 0.995;
    this.topBarMat.opacity = ease * 0.42;

    // Position shadow-casting directional light front-upper-left so paper casts a visible soft shadow across Sphere 06 behind/right of it
    this.shadowLight.position.set(anchorPos.x - 3.6, anchorPos.y + 2.4, anchorPos.z + 5.6);
    this.shadowLight.intensity = ease * 1.32;

    // Animate ink pen strokes live (~2.2s silky drawing sequence)
    if (this.visible && this.enterProgress > 0.45 && this.inkPlaying) {
      this.inkProgress = Math.min(1, this.inkProgress + dt * 0.46);
      this.redrawCanvas();
      if (this.inkProgress >= 1) this.inkPlaying = false;
    }
  }

  /**
   * Returns an approximate 3D world point near the middle of the paper so the owl looks directly at it.
   */
  getLookPoint() {
    return this.group.position.clone();
  }
}
