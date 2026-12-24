/**
 * Generic low-contrast solar-system night sky backdrop (2D canvas).
 * Used behind the Lecture 01 Spy vs. Spy isometric title-slide diorama
 * so the upper third stays calm, atmospheric, and completely free of
 * lecture-specific spheres or clutter.
 */
export function createNightSkyBackdrop(container) {
  const canvas = document.createElement('canvas');
  canvas.className = 'night-sky-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d', { alpha: false });
  let width = 1280;
  let height = 720;
  let dpr = 1;
  let rafId = null;
  let running = true;
  let t = 0;
  let lastNow = performance.now();

  // Deterministic PRNG for calm balanced star & planet placement
  let seed = 4219;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Multi-layer low-contrast starfield (varied size, opacity, twinkle)
  const stars = Array.from({ length: 190 }, () => ({
    x: rand(),
    y: rand(),
    r: 0.45 + Math.pow(rand(), 2.2) * 1.65,
    baseA: 0.14 + Math.pow(rand(), 1.5) * 0.52,
    phase: rand() * Math.PI * 2,
    speed: 0.35 + rand() * 0.9,
    driftX: (rand() - 0.5) * 0.0008,
    tint: rand() < 0.18 ? '#c7dcff' : rand() < 0.32 ? '#f3e7d3' : '#e6eefb',
  }));

  // Very subtle distant solar system rings & faint muted planets
  const orbits = [
    { rx: 0.20, ry: 0.11, angle: 0.5, speed: 0.011, size: 3.0, color: 'rgba(148,176,214,0.22)', ring: false },
    { rx: 0.31, ry: 0.17, angle: 2.3, speed: 0.007, size: 4.5, color: 'rgba(196,178,154,0.18)', ring: false },
    { rx: 0.44, ry: 0.24, angle: 4.1, speed: 0.0045, size: 6.8, color: 'rgba(168,186,212,0.16)', ring: true },
    { rx: 0.58, ry: 0.32, angle: 1.4, speed: 0.0028, size: 4.2, color: 'rgba(132,162,204,0.13)', ring: false },
  ];

  // Subtle slow dust motes
  const motes = Array.from({ length: 28 }, () => ({
    x: rand(),
    y: rand(),
    r: 1.0 + rand() * 1.6,
    a: 0.03 + rand() * 0.055,
    vx: 0.0012 + rand() * 0.0022,
    vy: -0.0004 + rand() * 0.0008,
  }));

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function render(now) {
    if (!running) return;
    const dt = Math.min((now - lastNow) / 1000, 0.05);
    lastNow = now;
    t += dt;

    // 1. Calm deep slate-indigo twilight sky gradient
    const bg = ctx.createRadialGradient(
      width * 0.5,
      height * 0.28,
      Math.min(width, height) * 0.04,
      width * 0.5,
      height * 0.55,
      Math.max(width, height) * 0.85
    );
    bg.addColorStop(0, '#141c2c');
    bg.addColorStop(0.45, '#0d1320');
    bg.addColorStop(1, '#070a12');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // 2. Whisper-quiet Milky Way / nebula haze (very low contrast)
    ctx.save();
    ctx.translate(width * 0.48, height * 0.26);
    ctx.rotate(-0.22);
    const neb = ctx.createRadialGradient(0, 0, 10, 0, 0, width * 0.55);
    neb.addColorStop(0, 'rgba(94, 128, 178, 0.06)');
    neb.addColorStop(0.45, 'rgba(72, 96, 140, 0.03)');
    neb.addColorStop(1, 'rgba(10, 15, 28, 0)');
    ctx.scale(1, 0.34);
    ctx.fillStyle = neb;
    ctx.beginPath();
    ctx.arc(0, 0, width * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 3. Faint distant orbital ellipse arcs centered softly behind upper-middle sky
    const ox = width * 0.5;
    const oy = height * 0.33;
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(-0.14);

    // Tiny faint distant star-sun glow
    const sunGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, 26);
    sunGrad.addColorStop(0, 'rgba(220, 232, 250, 0.16)');
    sunGrad.addColorStop(0.35, 'rgba(160, 188, 224, 0.05)');
    sunGrad.addColorStop(1, 'rgba(160, 188, 224, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(226, 236, 252, 0.24)';
    ctx.beginPath();
    ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();

    const baseDim = Math.max(width, height * 1.45);
    for (const orb of orbits) {
      const rx = baseDim * orb.rx;
      const ry = baseDim * orb.ry;
      ctx.strokeStyle = 'rgba(155, 182, 222, 0.055)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      orb.angle += orb.speed * dt;
      const px = Math.cos(orb.angle) * rx;
      const py = Math.sin(orb.angle) * ry;

      if (orb.ring) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(-0.35);
        ctx.strokeStyle = 'rgba(176, 198, 228, 0.16)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, orb.size * 2.1, orb.size * 0.65, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.fillStyle = orb.color;
      ctx.beginPath();
      ctx.arc(px, py, orb.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 4. Twinkling starfield
    for (const s of stars) {
      s.x = (s.x + s.driftX * dt + 1) % 1;
      const alpha = s.baseA * (0.68 + 0.32 * Math.sin(t * s.speed + s.phase));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.tint;
      ctx.beginPath();
      ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 5. Gentle drifting dust motes
    for (const m of motes) {
      m.x = (m.x + m.vx * dt + 1) % 1;
      m.y = (m.y + m.vy * dt + 1) % 1;
      ctx.fillStyle = `rgba(186, 208, 238, ${m.a})`;
      ctx.beginPath();
      ctx.arc(m.x * width, m.y * height, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    rafId = requestAnimationFrame(render);
  }

  resize();
  window.addEventListener('resize', resize);
  rafId = requestAnimationFrame(render);

  return {
    canvas,
    dispose() {
      running = false;
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    },
  };
}
