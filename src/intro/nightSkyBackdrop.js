/**
 * Living, low-contrast solar-system night sky backdrop (2D canvas).
 * Multi-layer parallax starfield gently drifts across the cosmos with varied
 * depth speeds, soft twinkling, subtle distant orbital rings/planets, and
 * occasional faint shooting stars so the sky feels quietly alive behind the
 * title slide without distracting from the course title or diorama.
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

  let seed = 4219;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Three parallax depth layers drifting softly diagonally across the sky
  const stars = Array.from({ length: 240 }, () => {
    const layer = rand() < 0.55 ? 0 : rand() < 0.85 ? 1 : 2;
    const speedMult = layer === 0 ? 0.0045 : layer === 1 ? 0.0105 : 0.019;
    return {
      x: rand(),
      y: rand(),
      layer,
      r: layer === 0 ? 0.45 + rand() * 0.65 : layer === 1 ? 0.75 + rand() * 0.95 : 1.15 + rand() * 1.15,
      baseA: layer === 0 ? 0.14 + rand() * 0.24 : layer === 1 ? 0.26 + rand() * 0.30 : 0.40 + rand() * 0.34,
      phase: rand() * Math.PI * 2,
      twinkle: 0.45 + rand() * 1.25,
      vx: speedMult * (0.88 + rand() * 0.24),
      vy: -speedMult * 0.24 * (0.8 + rand() * 0.4),
      tint: rand() < 0.22 ? '#c7dcff' : rand() < 0.36 ? '#f5e7cf' : '#e6eefb',
    };
  });

  // Occasional subtle shooting stars / distant meteors
  const meteors = [];
  let meteorCooldown = 3.2;

  // Faint distant orbital rings & muted planets
  const orbits = [
    { rx: 0.19, ry: 0.105, angle: 0.5, speed: 0.018, size: 3.1, color: 'rgba(148,178,218,0.26)', ring: false },
    { rx: 0.30, ry: 0.165, angle: 2.3, speed: 0.011, size: 4.6, color: 'rgba(198,178,150,0.22)', ring: false },
    { rx: 0.43, ry: 0.235, angle: 4.1, speed: 0.007, size: 7.0, color: 'rgba(170,190,218,0.20)', ring: true },
    { rx: 0.57, ry: 0.31, angle: 1.4, speed: 0.0045, size: 4.4, color: 'rgba(132,162,208,0.16)', ring: false },
  ];

  // Drifting cosmic dust motes
  const motes = Array.from({ length: 34 }, () => ({
    x: rand(),
    y: rand(),
    r: 1.0 + rand() * 1.9,
    a: 0.03 + rand() * 0.055,
    vx: 0.006 + rand() * 0.007,
    vy: -0.0018 + rand() * 0.0032,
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
      height * 0.56,
      Math.max(width, height) * 0.88
    );
    bg.addColorStop(0, '#152033');
    bg.addColorStop(0.45, '#0d1422');
    bg.addColorStop(1, '#060a12');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // 2. Whisper-quiet drifting nebula haze
    ctx.save();
    ctx.translate(width * (0.48 + Math.sin(t * 0.04) * 0.025), height * (0.26 + Math.cos(t * 0.035) * 0.015));
    ctx.rotate(-0.22);
    const neb = ctx.createRadialGradient(0, 0, 12, 0, 0, width * 0.56);
    neb.addColorStop(0, 'rgba(98, 134, 186, 0.075)');
    neb.addColorStop(0.45, 'rgba(72, 96, 146, 0.035)');
    neb.addColorStop(1, 'rgba(10, 15, 28, 0)');
    ctx.scale(1, 0.34);
    ctx.fillStyle = neb;
    ctx.beginPath();
    ctx.arc(0, 0, width * 0.56, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 3. Faint slowly orbiting distant solar-system arcs
    const ox = width * 0.5;
    const oy = height * 0.31;
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(-0.14 + Math.sin(t * 0.03) * 0.015);

    const sunGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, 28);
    sunGrad.addColorStop(0, 'rgba(226, 236, 252, 0.18)');
    sunGrad.addColorStop(0.35, 'rgba(160, 188, 224, 0.055)');
    sunGrad.addColorStop(1, 'rgba(160, 188, 224, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(232, 240, 255, 0.28)';
    ctx.beginPath();
    ctx.arc(0, 0, 2.3, 0, Math.PI * 2);
    ctx.fill();

    const baseDim = Math.max(width, height * 1.45);
    for (const orb of orbits) {
      const rx = baseDim * orb.rx;
      const ry = baseDim * orb.ry;
      ctx.strokeStyle = 'rgba(155, 182, 222, 0.06)';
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
        ctx.strokeStyle = 'rgba(182, 204, 234, 0.19)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.ellipse(0, 0, orb.size * 2.15, orb.size * 0.65, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.fillStyle = orb.color;
      ctx.beginPath();
      ctx.arc(px, py, orb.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 4. Gently moving 3-layer parallax starfield
    for (const s of stars) {
      s.x = (s.x + s.vx * dt + 1) % 1;
      s.y = (s.y + s.vy * dt + 1) % 1;
      const alpha = s.baseA * (0.62 + 0.38 * Math.sin(t * s.twinkle + s.phase));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.tint;
      ctx.beginPath();
      ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
      ctx.fill();
      if (s.layer === 2 && s.r > 1.85) {
        ctx.globalAlpha = alpha * 0.25;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.r * 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // 5. Occasional faint shooting star gliding across upper sky
    meteorCooldown -= dt;
    if (meteorCooldown <= 0 && meteors.length < 2) {
      meteorCooldown = 5.5 + Math.random() * 6.5;
      meteors.push({
        x: Math.random() * width * 0.72,
        y: Math.random() * height * 0.28,
        vx: 260 + Math.random() * 140,
        vy: 58 + Math.random() * 44,
        life: 0,
        maxLife: 0.9 + Math.random() * 0.4,
      });
    }
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.life += dt;
      if (m.life >= m.maxLife) {
        meteors.splice(i, 1);
        continue;
      }
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      const fade = Math.sin((m.life / m.maxLife) * Math.PI);
      const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 0.16, m.y - m.vy * 0.16);
      grad.addColorStop(0, `rgba(224, 238, 255, ${(fade * 0.55).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(180, 210, 255, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - m.vx * 0.16, m.y - m.vy * 0.16);
      ctx.stroke();
    }

    // 6. Soft cosmic dust motes
    for (const m of motes) {
      m.x = (m.x + m.vx * dt + 1) % 1;
      m.y = (m.y + m.vy * dt + 1) % 1;
      ctx.fillStyle = `rgba(188, 212, 244, ${m.a})`;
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
