import * as THREE from 'three';
import { clamp } from './config.js';

/**
 * Pure Vector Screen-Space Thought Bubble & Floating Score Badge Overlay.
 * ZERO text inside thought bubbles — instant slapstick readability from the back of the room!
 */
const ICONS = {
  key: `<g transform="translate(21,18)"><circle cx="8" cy="11" r="6" fill="#fef08a" fill-opacity="0.45" stroke="#eab308" stroke-width="3"/><line x1="14" y1="11" x2="29" y2="11" stroke="#eab308" stroke-width="3" stroke-linecap="round"/><line x1="23" y1="11" x2="23" y2="17" stroke="#eab308" stroke-width="2.8" stroke-linecap="round"/><line x1="28" y1="11" x2="28" y2="16" stroke="#eab308" stroke-width="2.8" stroke-linecap="round"/></g>`,
  key_crimson: `<g transform="translate(21,18)"><circle cx="8" cy="11" r="6" fill="#fecdd3" stroke="#e11d48" stroke-width="3"/><line x1="14" y1="11" x2="29" y2="11" stroke="#e11d48" stroke-width="3" stroke-linecap="round"/><line x1="23" y1="11" x2="23" y2="17" stroke="#e11d48" stroke-width="2.8" stroke-linecap="round"/></g>`,
  padlock: `<g transform="translate(24,15)"><path d="M6 12 V7 a6 6 0 0 1 12 0 V12" fill="none" stroke="#be123c" stroke-width="2.8"/><rect x="3" y="12" width="18" height="14" rx="3" fill="#f43f5e" stroke="#881337" stroke-width="2"/><circle cx="12" cy="19" r="2.2" fill="#fff"/></g>`,
  briefcase: `<g transform="translate(21,17)"><path d="M9 7 V4 a2 2 0 0 1 2 -2 h6 a2 2 0 0 1 2 2 V7" fill="none" stroke="#78350f" stroke-width="2.5"/><rect x="3" y="7" width="22" height="15" rx="3" fill="#ea580c" stroke="#7c2d12" stroke-width="2"/><rect x="12" y="12" width="4" height="4" rx="1" fill="#fef08a"/></g>`,
  portal: `<g transform="translate(24,15)"><circle cx="12" cy="12" r="9.5" fill="#0ea5e9" fill-opacity="0.22" stroke="#0284c7" stroke-width="2.4" stroke-dasharray="4 2"/><path d="M12 17 V7 M8 11 L12 7 L16 11" fill="none" stroke="#0284c7" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  stair: `<g transform="translate(23,16)"><path d="M2 20 H8 V14 H14 V8 H20 V2" fill="none" stroke="#334155" stroke-width="3" stroke-linejoin="round"/><path d="M17 22 L23 15 L17 15" fill="#0ea5e9"/></g>`,
  ghost: `<g transform="translate(24,14)"><ellipse cx="12" cy="13" rx="8.5" ry="6.5" fill="#94a3b8" fill-opacity="0.45" stroke="#475569" stroke-width="1.6" stroke-dasharray="2.5 2"/><path d="M4 11 H20" stroke="#334155" stroke-width="2.5" stroke-linecap="round"/><path d="M7.5 11 L9.5 4.5 H14.5 L16.5 11" fill="#475569" fill-opacity="0.7"/><circle cx="9.5" cy="14" r="1.4" fill="#1e293b"/><circle cx="14.5" cy="14" r="1.4" fill="#1e293b"/></g>`,
  oil: `<g transform="translate(23,15)"><path d="M5 18 H18 V22 H5 Z" fill="#1e293b"/><path d="M6 18 L11 11 H17 L18 18 Z" fill="#b45309"/><path d="M16 11 L24 6" stroke="#b45309" stroke-width="2.6" stroke-linecap="round"/><circle cx="24" cy="12" r="2.2" fill="#06b6d4"/><circle cx="21" cy="18" r="2" fill="#d946ef"/></g>`,
  banana: `<g transform="translate(22,15)"><path d="M14 5 Q14 14 4 19 Q12 18 14 14 Q16 19 25 20 Q16 14 16 5 Z" fill="#facc15" stroke="#854d0e" stroke-width="1.8" stroke-linejoin="round"/></g>`,
  trap_marshmallow: `<g transform="translate(20,16)"><circle cx="10" cy="14" r="6" fill="#fff" stroke="#cbd5e1" stroke-width="1.8"/><circle cx="17" cy="10" r="6.5" fill="#fce7f3" stroke="#cbd5e1" stroke-width="1.8"/><circle cx="23" cy="15" r="5.5" fill="#fff" stroke="#cbd5e1" stroke-width="1.8"/></g>`,
  trap_jello: `<g transform="translate(22,15)"><path d="M4 20 L7 7 Q13 4 19 7 L22 20 Z" fill="#84cc16" stroke="#3f6212" stroke-width="1.8"/><circle cx="23" cy="8" r="2.2" fill="#84cc16"/></g>`,
  trap_chicken: `<g transform="translate(22,15)"><ellipse cx="12" cy="15" rx="7.5" ry="6.5" fill="#fef3c7" stroke="#92400e" stroke-width="1.6"/><path d="M10 8 Q12 2 14 7 Q16 3 17 9" fill="#ef4444"/><polygon points="19,12 25,14 19,16" fill="#f97316"/><circle cx="15.5" cy="12.5" r="1.6" fill="#0f172a"/></g>`,
  question: `<g transform="translate(24,14)"><path d="M5 10 C5 4 18 3.5 18 9.5 C18 13.5 12 13.8 12 17.5" fill="none" stroke="#d97706" stroke-width="4.2" stroke-linecap="round"/><circle cx="12" cy="23" r="2.5" fill="#d97706"/></g>`,
  shock: `<g transform="translate(24,13)"><polygon points="12,1 15,8 23,6 18,13 24,18 16,18 14,26 10,19 2,21 7,14 1,8 9,9" fill="#fef2f2" stroke="#ea580c" stroke-width="1.6"/><line x1="12" y1="6.5" x2="12" y2="15.5" stroke="#dc2626" stroke-width="3.6" stroke-linecap="round"/><circle cx="12" cy="20.2" r="2.1" fill="#dc2626"/></g>`,
  dizzy: `<g transform="translate(21,16)"><polygon points="8,4 10,9 15,9 11,12 12,17 8,14 4,17 5,12 1,9 6,9" fill="#facc15" stroke="#a16207" stroke-width="1.2"/><polygon points="22,8 23.5,11.5 27,11.5 24,14 25,17.5 22,15.5 19,17.5 20,14 17,11.5 20.5,11.5" fill="#fb923c" stroke="#9a3412" stroke-width="1.1"/></g>`,
  smug: `<g transform="translate(22,15)"><path d="M4 13 Q9 7 13 13" fill="none" stroke="#0284c7" stroke-width="2.6" stroke-linecap="round"/><path d="M16 13 Q20 7 24 13" fill="none" stroke="#0284c7" stroke-width="2.6" stroke-linecap="round"/><path d="M7 18 Q14 23 21 17" fill="none" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/><path d="M23 3 L24 6 L27 7 L24 8 L23 11 L22 8 L19 7 L22 6 Z" fill="#facc15"/></g>`,
};

function makeBubbleMarkup(kind, opts = {}) {
  if (kind === 'nested_tom') {
    const rivalFill = opts.rivalId === 'noir' ? '#1e293b' : '#f1f5f9';
    const rivalStroke = opts.rivalId === 'noir' ? '#38bdf8' : '#f97316';
    const inner =
      opts.item === 'stair'
        ? `<path d="M49 28 H54 V24 H59 V20 H64" fill="none" stroke="#0284c7" stroke-width="2.4"/>`
        : opts.item === 'briefcase'
        ? `<rect x="48" y="18" width="16" height="11" rx="2" fill="#f97316" stroke="#9a3412" stroke-width="1.5"/>`
        : `<circle cx="52" cy="24" r="4.5" fill="none" stroke="#eab308" stroke-width="2.4"/><line x1="56.5" y1="24" x2="65" y2="24" stroke="#eab308" stroke-width="2.4"/>`;
    return `<svg viewBox="0 0 88 64" width="82" height="60">
      <path d="M18 40 C9 40 7 28 14 23 C12 12 24 5 36 10 C46 3 62 6 66 15 C78 15 83 28 75 37 C72 44 60 45 52 43 C44 48 27 48 18 40 Z" fill="#fff" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="30" cy="51" r="4.2" fill="#fff" stroke="#1e293b" stroke-width="2"/>
      <circle cx="23" cy="58" r="2.7" fill="#fff" stroke="#1e293b" stroke-width="1.8"/>
      <circle cx="24" cy="26" r="8" fill="${rivalFill}" stroke="${rivalStroke}" stroke-width="2"/>
      <polygon points="29,24 38,26 29,28" fill="${rivalFill}" stroke="${rivalStroke}" stroke-width="1"/>
      <path d="M39 24 L44 24" stroke="#475569" stroke-width="1.8" stroke-dasharray="2 1.5"/>
      <circle cx="56" cy="24" r="12" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/>
      ${inner}
    </svg>`;
  }
  const stroke = kind === 'shock' ? '#ea580c' : kind === 'question' ? '#d97706' : '#1e293b';
  return `<svg viewBox="0 0 72 60" width="66" height="54">
    <path d="M16 40 C7 40 6 26 14 21 C12 10 25 4 36 9 C46 2 60 7 62 17 C69 20 69 33 60 38 C55 43 45 43 38 41 C31 46 22 45 16 40 Z" fill="#fff" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="29" cy="49" r="3.9" fill="#fff" stroke="${stroke}" stroke-width="1.9"/>
    <circle cx="23" cy="55" r="2.4" fill="#fff" stroke="${stroke}" stroke-width="1.7"/>
    ${ICONS[kind] || ICONS.key}
  </svg>`;
}

export class ThoughtBubbleOverlay {
  constructor(bubblesLayer, badgesLayer, debugSvg) {
    this.bubblesLayer = bubblesLayer;
    this.badgesLayer = badgesLayer;
    this.debugSvg = debugSvg;
    this.bubbleEls = new Map();
    this.badges = [];
    this.tmpV = new THREE.Vector3();
  }

  project(x, y, z, camera, w, h) {
    this.tmpV.set(x, y, z).project(camera);
    return {
      x: (this.tmpV.x * 0.5 + 0.5) * w,
      y: (-this.tmpV.y * 0.5 + 0.5) * h,
    };
  }

  spawnBadge(x, y, z, label, cls = 'noir') {
    const el = document.createElement('div');
    el.className = `spy-score-badge ${cls}`;
    el.textContent = label;
    this.badgesLayer.appendChild(el);
    this.badges.push({ el, x, y, z, life: 0, maxLife: cls === 'victory' ? 2.6 : 1.4 });
  }

  update(dt, bots, world, camera, w, h, debugOn) {
    const placed = [];
    const upperClipY = Math.max(96, h * 0.16);

    for (const bot of bots) {
      const b = bot.bubble;
      let el = this.bubbleEls.get(bot.id);
      if (!b || b.timer <= 0) {
        if (el) el.style.opacity = '0';
        continue;
      }
      const sig = `${b.kind}|${b.item || ''}|${b.rivalId || ''}`;
      if (!el) {
        el = document.createElement('div');
        el.className = 'spy-bubble';
        this.bubblesLayer.appendChild(el);
        this.bubbleEls.set(bot.id, el);
      }
      if (el.dataset.sig !== sig) {
        el.dataset.sig = sig;
        el.className = `spy-bubble pop-in${b.kind === 'nested_tom' ? ' nested' : ''}`;
        el.innerHTML = makeBubbleMarkup(b.kind, b);
      }
      const pt = this.project(bot.x, bot.y + 1.62, bot.z, camera, w, h);
      let bx = clamp(pt.x, 54, w - 54);
      let by = Math.max(upperClipY + 54, pt.y - 6);
      for (const prev of placed) {
        if (Math.abs(bx - prev.x) < 76 && Math.abs(by - prev.y) < 58) {
          bx += bx >= prev.x ? 40 : -40;
          by = Math.max(upperClipY + 54, by - 22);
        }
      }
      placed.push({ x: bx, y: by });
      el.style.opacity = '1';
      el.style.transform = `translate(${bx.toFixed(1)}px, ${by.toFixed(1)}px) translate(-50%, -100%)`;
    }

    for (let i = this.badges.length - 1; i >= 0; i--) {
      const bd = this.badges[i];
      bd.life += dt;
      if (bd.life >= bd.maxLife) { bd.el.remove(); this.badges.splice(i, 1); continue; }
      const r = bd.life / bd.maxLife;
      const pt = this.project(bd.x, bd.y + r * 1.15, bd.z, camera, w, h);
      const alpha = r < 0.72 ? 1 : (1 - r) / 0.28;
      const scale = r < 0.14 ? 0.55 + (r / 0.14) * 0.6 : 1.05;
      bd.el.style.opacity = alpha.toFixed(3);
      bd.el.style.transform = `translate(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px) translate(-50%, -50%) scale(${scale.toFixed(2)})`;
    }

    if (!debugOn) {
      if (this.debugSvg.childNodes.length) this.debugSvg.innerHTML = '';
      return;
    }
    const parts = [];
    for (const bot of bots) {
      const bp = this.project(bot.x, bot.y + 0.7, bot.z, camera, w, h);
      const col = bot.id === 'noir' ? '#38bdf8' : '#fb923c';
      if (bot.belief.rivalGhost) {
        const gp = this.project(bot.belief.rivalGhost.x, bot.belief.rivalGhost.y + 0.5, bot.belief.rivalGhost.z, camera, w, h);
        parts.push(`<line x1="${bp.x}" y1="${bp.y}" x2="${gp.x}" y2="${gp.y}" stroke="${col}" stroke-width="1.8" stroke-dasharray="6 5" opacity="0.75"/>`);
        parts.push(`<circle cx="${gp.x}" cy="${gp.y}" r="8" fill="none" stroke="${col}" stroke-width="1.8"/>`);
      }
      for (const ik of ['key', 'briefcase']) {
        const cid = bot.belief.knownItems[ik];
        if (typeof cid === 'number' && world.containers[cid]) {
          const c = world.containers[cid];
          const cp = this.project(c.wx, c.wy + 0.6, c.wz, camera, w, h);
          parts.push(`<line x1="${bp.x}" y1="${bp.y}" x2="${cp.x}" y2="${cp.y}" stroke="${ik === 'key' ? '#facc15' : '#f97316'}" stroke-width="1.4" stroke-dasharray="3 4" opacity="0.7"/>`);
        }
      }
    }
    this.debugSvg.innerHTML = parts.join('');
  }

  clear() {
    for (const el of this.bubbleEls.values()) el.remove();
    this.bubbleEls.clear();
    for (const b of this.badges) b.el.remove();
    this.badges = [];
    this.debugSvg.innerHTML = '';
  }
}
