/**
 * Chained Rectangular Lecture Banners Menu with Real Procedural Cloth Textures
 * and Spring-Pendulum Unroll Physics.
 */
function createWovenBannerTexture(accentHex = '#fbbf24', seed = 1) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 384;
  const ctx = c.getContext('2d');

  // Deep richly-dyed woven canvas base
  const grad = ctx.createLinearGradient(0, 0, 0, 384);
  grad.addColorStop(0, '#101f36');
  grad.addColorStop(0.5, '#0b1628');
  grad.addColorStop(1, '#070f1e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 384);

  // Subtle diagonal twill linen weave fibers
  let s = (seed * 9301 + 49297) >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let y = 0; y < 384; y += 3) {
    ctx.fillStyle = `rgba(215, 232, 255, ${(0.014 + rand() * 0.025).toFixed(3)})`;
    ctx.fillRect(0, y, 256, 1);
  }
  for (let x = 0; x < 256; x += 3) {
    ctx.fillStyle = `rgba(0, 0, 0, ${(0.04 + rand() * 0.05).toFixed(3)})`;
    ctx.fillRect(x, 0, 1, 384);
  }

  // Accent wash radiating subtly from top-center crest
  const glow = ctx.createRadialGradient(128, 86, 10, 128, 120, 190);
  glow.addColorStop(0, `${accentHex}34`);
  glow.addColorStop(1, `${accentHex}00`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 256, 384);

  // Stitched antique geometric border
  ctx.strokeStyle = `${accentHex}66`;
  ctx.lineWidth = 2;
  ctx.strokeRect(12, 12, 232, 360);
  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = 'rgba(245, 224, 166, 0.28)';
  ctx.lineWidth = 1;
  ctx.strokeRect(19, 19, 218, 346);
  ctx.setLineDash([]);

  // Subtle heraldic faint astrolabe rings behind text
  ctx.strokeStyle = `${accentHex}22`;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(128, 106, 56, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(128, 106, 38, 0, Math.PI * 2);
  ctx.stroke();

  return c.toDataURL('image/png');
}

export class LectureBannersMenu {
  constructor(lectures, callbacks = {}) {
    this.lectures = lectures;
    this.onSelectLecture = callbacks.onSelectLecture || (() => {});
    this.activeLectureId = lectures[0]?.id || 'intro';
    this.isOpen = false;
    this.rafId = null;
    this.lastTs = 0;
    this.time = 0;

    // Physics state per banner: angle (pendulum sway), angVel, unroll (0..1 spring), unrollVel
    this.bodies = lectures.map((_, i) => ({
      angle: 0,
      angVel: 0,
      unroll: 0,
      unrollVel: 0,
      delay: i * 0.08,
      openElapsed: 0,
      phase: i * 1.15,
    }));

    this.buildDom();
  }

  buildDom() {
    this.overlay = document.createElement('div');
    this.overlay.id = 'lecture-banners-overlay';
    this.overlay.className = 'banners-overlay';
    this.overlay.hidden = true;
    this.overlay.setAttribute('role', 'dialog');
    this.overlay.setAttribute('aria-label', 'Course Lecture Selector');

    this.overlay.innerHTML = `
      <div class="banners-top-bar">
        <div class="banners-top-copy">
          <span>TRUST IN AI: ROBUSTNESS, BIAS &amp; ETHICS</span>
          <h2>Select a Lecture Solar System</h2>
        </div>
        <button type="button" class="hud-chip" id="btn-close-banners">Close <span class="chip-key">Esc</span></button>
      </div>
      <div class="banners-beam" aria-hidden="true"></div>
      <div class="banners-chain-stage" id="banners-chain-stage">
        <svg class="chain-svg-layer" id="banners-chain-svg" aria-hidden="true"></svg>
      </div>
    `;

    const stage = this.overlay.querySelector('#banners-chain-stage');
    this.hangerEls = this.lectures.map((lec, idx) => {
      const wrap = document.createElement('div');
      wrap.className = 'banner-hanger';
      wrap.style.setProperty('--b-accent', lec.accent);
      const texUrl = createWovenBannerTexture(lec.accent, idx + 1);

      const links = Array.from({ length: 5 }, () => `<span class="chain-link"></span>`).join('');
      wrap.innerHTML = `
        <div class="banner-chains" aria-hidden="true">
          <div class="banner-chain-strand">${links}</div>
          <div class="banner-chain-strand">${links}</div>
        </div>
        <div class="banner-rod"></div>
        <div class="banner-cloth-wrap">
          <div class="banner-cloth" style="background-image:url('${texUrl}')">
            <div>
              <div class="banner-grommets" aria-hidden="true">
                <span class="banner-grommet"></span>
                <span class="banner-grommet"></span>
              </div>
              <div class="banner-num">${lec.number}</div>
              <div class="banner-rule"></div>
              <h3 class="banner-title">${lec.title}</h3>
              <p class="banner-sub">${lec.subtitle}</p>
            </div>
            <div class="banner-enter-cue">
              <span>${lec.kind === 'intro-game' ? 'INTRO + GAME' : lec.kind === 'bias-full' || lec.kind === 'sycophancy-full' || lec.kind === 'tom-full' ? 'FULL 8-NODE' : '4-NODE SYSTEM'}</span>
              <span>→</span>
            </div>
          </div>
          <div class="banner-bottom-rod"></div>
        </div>
      `;

      const body = this.bodies[idx];
      wrap.addEventListener('pointerenter', () => {
        // Gentle physical nudge impulse on hover, propagates slightly to neighbors via linking chains!
        body.angVel += (Math.random() > 0.5 ? 1 : -1) * 0.42;
        if (this.bodies[idx - 1]) this.bodies[idx - 1].angVel -= 0.14;
        if (this.bodies[idx + 1]) this.bodies[idx + 1].angVel += 0.14;
      });
      wrap.addEventListener('click', () => {
        this.setActive(lec.id);
        this.close();
        this.onSelectLecture(lec.id);
      });

      stage.appendChild(wrap);
      return wrap;
    });

    this.chainSvg = this.overlay.querySelector('#banners-chain-svg');
    this.clothWrapEls = this.hangerEls.map((el) => el.querySelector('.banner-cloth-wrap'));

    this.overlay.querySelector('#btn-close-banners').addEventListener('click', () => this.close());
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) this.close();
    });

    document.body.appendChild(this.overlay);
    this.setActive(this.activeLectureId);
  }

  setActive(lectureId) {
    this.activeLectureId = lectureId;
    this.hangerEls.forEach((el, i) => {
      el.classList.toggle('is-active', this.lectures[i].id === lectureId);
    });
  }

  open() {
    this.isOpen = true;
    this.overlay.hidden = false;
    this.lastTs = 0;
    this.bodies.forEach((b, i) => {
      b.unroll = 0.04;
      b.unrollVel = 0;
      b.openElapsed = 0;
      b.angle = (i % 2 === 0 ? -1 : 1) * 0.095;
      b.angVel = (i % 2 === 0 ? 1 : -1) * 0.18;
    });
    if (!this.rafId) this.rafId = requestAnimationFrame(this.stepPhysics);
  }

  close() {
    this.isOpen = false;
    this.overlay.hidden = true;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  }

  stepPhysics = (ts) => {
    if (!this.isOpen) {
      this.rafId = null;
      return;
    }
    this.rafId = requestAnimationFrame(this.stepPhysics);
    const dt = this.lastTs ? Math.min(0.05, (ts - this.lastTs) / 1000) : 0.016;
    this.lastTs = ts;
    this.time += dt;

    // Couple neighboring banners slightly like catenary linking chains!
    for (let i = 0; i < this.bodies.length; i++) {
      const b = this.bodies[i];
      b.openElapsed += dt;

      // Damped harmonic unroll cascade (rolls down smoothly with a tiny tactile bounce)
      if (b.openElapsed >= b.delay) {
        const k = 38;
        const c = 7.4;
        const acc = k * (1 - b.unroll) - c * b.unrollVel;
        b.unrollVel += acc * dt;
        b.unroll = Math.max(0.02, Math.min(1.06, b.unroll + b.unrollVel * dt));
      }

      // Pendulum sway + neighbor chain coupling + gentle cosmic breeze
      const breeze = Math.sin(this.time * 0.95 + b.phase) * 0.018;
      let spring = -11.5 * (b.angle - breeze) - 1.9 * b.angVel;
      if (this.bodies[i - 1]) spring += 2.2 * (this.bodies[i - 1].angle - b.angle);
      if (this.bodies[i + 1]) spring += 2.2 * (this.bodies[i + 1].angle - b.angle);
      b.angVel += spring * dt;
      b.angle += b.angVel * dt;

      const el = this.hangerEls[i];
      const cw = this.clothWrapEls[i];
      el.style.transform = `rotate(${(b.angle * 57.3).toFixed(2)}deg)`;
      cw.style.transform = `scaleY(${Math.min(1.05, b.unroll).toFixed(3)})`;
    }

    // Draw sagging brass catenary chains connecting adjacent banner top rods!
    if (this.chainSvg) {
      const stageRect = this.chainSvg.getBoundingClientRect();
      if (stageRect.width > 0) {
        let paths = '';
        for (let i = 0; i < this.hangerEls.length - 1; i++) {
          const rA = this.hangerEls[i].querySelector('.banner-rod').getBoundingClientRect();
          const rB = this.hangerEls[i + 1].querySelector('.banner-rod').getBoundingClientRect();
          const x1 = rA.right - stageRect.left;
          const y1 = rA.top + rA.height * 0.5 - stageRect.top;
          const x2 = rB.left - stageRect.left;
          const y2 = rB.top + rB.height * 0.5 - stageRect.top;
          const mx = (x1 + x2) * 0.5;
          const my = Math.max(y1, y2) + 22 + Math.abs(this.bodies[i].angle - this.bodies[i + 1].angle) * 28;
          paths += `<path d="M${x1.toFixed(1)},${y1.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}" fill="none" stroke="#d4af59" stroke-width="3.2" stroke-dasharray="6 3" opacity="0.82" />`;
        }
        this.chainSvg.innerHTML = paths;
      }
    }
  };
}
