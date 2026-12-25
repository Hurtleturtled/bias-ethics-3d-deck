import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import { CONFIG, clamp, lerpAngle, easeOutBack, easeInCubic, tileKey, disposeHierarchy } from './spy/config.js';
import { AudioSynth } from './spy/audioSynth.js';
import { ProceduralTextures } from './spy/proceduralTextures.js';
import { ShaderLibrary } from './spy/shaderLibrary.js';
import { WorldBuilder } from './spy/worldBuilder.js';
import { buildSpyRobot, buildKeyMesh, buildBriefcaseMesh } from './spy/modelFactory.js';
import { PhysicsFX } from './spy/physicsFx.js';
import { has3DLOS, createBeliefState } from './spy/beliefEngine.js';
import { ThoughtBubbleOverlay } from './spy/thoughtBubbleOverlay.js';

const NOIR_SVG_ICON = `<svg viewBox="0 0 28 28" width="22" height="22">
  <circle cx="14" cy="14" r="13" fill="#1e2430" stroke="#38bdf8" stroke-width="1.8"/>
  <path d="M5 12 H23" stroke="#f1f5f9" stroke-width="2" stroke-linecap="round"/>
  <path d="M8.5 12 L10.5 6.5 H17.5 L19.5 12" fill="#0f172a" stroke="#f1f5f9" stroke-width="1.2"/>
  <polygon points="14,15 22,17.5 14,19.5" fill="#f1f5f9"/>
  <circle cx="11" cy="16" r="1.9" fill="#38bdf8"/>
</svg>`;

const BLANC_SVG_ICON = `<svg viewBox="0 0 28 28" width="22" height="22">
  <circle cx="14" cy="14" r="13" fill="#f0ede6" stroke="#fb923c" stroke-width="1.8"/>
  <path d="M5 12 H23" stroke="#222733" stroke-width="2" stroke-linecap="round"/>
  <path d="M8.5 12 L10.5 6.5 H17.5 L19.5 12" fill="#f8fafc" stroke="#222733" stroke-width="1.2"/>
  <polygon points="14,15 6,17.5 14,19.5" fill="#222733"/>
  <circle cx="17" cy="16" r="1.9" fill="#f97316"/>
</svg>`;

/**
 * SceneController & GameLoop for the AAA-stylized multi-level Spy vs. Spy
 * Theory-of-Mind cutaway diorama title slide.
 */
export class SpyVsSpyGame {
  constructor() {
    this.audio = new AudioSynth();
    this.textures = new ProceduralTextures();
    this.shaders = new ShaderLibrary();

    this.mounted = false;
    this.paused = false;
    this.showTitle = true;
    this.showVision = false;
    this.showDebug = false;

    this.seriesWins = { noir: 0, blanc: 0 };
    this.roundScore = { noir: 0, blanc: 0 };
    this.trapsLanded = { noir: 0, blanc: 0 };
    this.roundTimer = CONFIG.roundDuration;
    this.suddenDeath = false;
    this.roundPhase = 'in'; // 'in' | 'play' | 'victory' | 'out'
    this.phaseTimer = 0;
    this.winnerId = null;
    this.prevTheme = null;
    this.forcedTheme = null;
    this.previewTrapIdx = 0;
    this.elapsed = 0;
    this.shakeAmp = 0;
    this.roundIndex = 0;
    this.toastTimer = 0;

    this.world = null;
    this.droppedItems = [];
    this.bots = [];
    this.rafId = null;
    this.lastNow = 0;

    this.buildDOM();
    this.initThree();
    this.bindEvents();
  }

  buildDOM() {
    const stage = document.createElement('div');
    stage.id = 'spy-stage';
    stage.className = 'spy-stage';
    stage.hidden = true;
    stage.innerHTML = `
      <canvas class="spy-webgl-canvas" aria-label="AAA isometric Spy vs. Spy Theory of Mind diorama"></canvas>
      <svg class="spy-debug-svg" aria-hidden="true"></svg>
      <div class="spy-bubbles-layer" aria-hidden="true"></div>
      <div class="spy-badges-layer" aria-hidden="true"></div>

      <div class="spy-title-overlay">
        <h1 class="spy-course-title"></h1>
        <p class="spy-course-subtitle"></p>
      </div>
      <div class="spy-theme-toast" aria-hidden="true"></div>

      <div class="spy-scoreboard" aria-label="Match scoreboard">
        <div class="spy-sb-side">
          <div class="spy-sb-pips" data-pips="noir"></div>
          <span class="spy-sb-icon">${NOIR_SVG_ICON}</span>
          <span class="spy-sb-score" data-score="noir">0</span>
        </div>
        <div class="spy-sb-divider"></div>
        <span class="spy-sb-timer" data-timer>01:45</span>
        <div class="spy-sb-divider"></div>
        <div class="spy-sb-side">
          <span class="spy-sb-score" data-score="blanc">0</span>
          <span class="spy-sb-icon">${BLANC_SVG_ICON}</span>
          <div class="spy-sb-pips" data-pips="blanc"></div>
        </div>
      </div>

      <div class="spy-presenter-hotzone" aria-label="Presenter controls">
        <div class="spy-presenter-pill">
          <button type="button" class="spy-key-btn" data-act="pause" title="Pause / Resume"><kbd>Space</kbd></button>
          <button type="button" class="spy-key-btn" data-act="next" title="Next diorama"><kbd>N</kbd> Map</button>
          <button type="button" class="spy-key-btn" data-act="preview" title="Preview next trap"><kbd>P</kbd> Trap</button>
          <button type="button" class="spy-key-btn" data-act="title" title="Toggle title"><kbd>T</kbd> Title</button>
          <button type="button" class="spy-key-btn" data-act="vision" title="Vision cones"><kbd>V</kbd> LOS</button>
          <button type="button" class="spy-key-btn" data-act="debug" title="Epistemic belief lines"><kbd>D</kbd> ToM</button>
          <button type="button" class="spy-key-btn" data-act="mute" title="Audio SFX"><kbd>M</kbd> SFX</button>
          <button type="button" class="spy-key-btn" data-act="reset" title="Reset series"><kbd>R</kbd></button>
        </div>
      </div>
    `;
    document.body.appendChild(stage);
    this.stage = stage;
    this.canvas = stage.querySelector('.spy-webgl-canvas');
    this.debugSvg = stage.querySelector('.spy-debug-svg');
    this.bubblesLayer = stage.querySelector('.spy-bubbles-layer');
    this.badgesLayer = stage.querySelector('.spy-badges-layer');
    this.titleWrap = stage.querySelector('.spy-title-overlay');
    this.titleEl = stage.querySelector('.spy-course-title');
    this.subEl = stage.querySelector('.spy-course-subtitle');
    this.themeToast = stage.querySelector('.spy-theme-toast');
    this.scoreNoirEl = stage.querySelector('[data-score="noir"]');
    this.scoreBlancEl = stage.querySelector('[data-score="blanc"]');
    this.pipsNoirEl = stage.querySelector('[data-pips="noir"]');
    this.pipsBlancEl = stage.querySelector('[data-pips="blanc"]');
    this.timerEl = stage.querySelector('[data-timer]');

    this.titleEl.textContent = CONFIG.courseTitle;
    this.subEl.textContent = CONFIG.subtitle;
    this.bubbles = new ThoughtBubbleOverlay(this.bubblesLayer, this.badgesLayer, this.debugSvg);
    this.renderScoreboard();
  }

  initThree() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = CONFIG.exposure;

    this.scene = new THREE.Scene();

    // Image-Based Lighting (IBL) via PMREMGenerator + RoomEnvironment
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = this.pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.55;

    // Live moving starfield CanvasTexture directly behind our EffectComposer pass
    // (guarantees bloom never wipes out the drifting parallax starfield alpha!)
    this.starTex = null;

    // Locked orthographic isometric camera (~35.3° elevation, 45° azimuth)
    this.camera = new THREE.OrthographicCamera(-10, 10, 6, -6, 0.1, 120);
    this.baseTarget = new THREE.Vector3(0, 2.72, 0);

    // Three-point architectural lighting rig
    this.hemi = new THREE.HemisphereLight(0xaec8e8, 0x3b2c20, 0.78);
    this.scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight(0xffe9c4, 1.85);
    this.sun.position.set(12, 22, 11);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -9.5;
    this.sun.shadow.camera.right = 9.5;
    this.sun.shadow.camera.top = 9.5;
    this.sun.shadow.camera.bottom = -9.5;
    this.sun.shadow.camera.near = 2;
    this.sun.shadow.camera.far = 52;
    this.sun.shadow.bias = -0.0005;
    this.sun.shadow.normalBias = 0.025;
    this.scene.add(this.sun);

    this.rim = new THREE.DirectionalLight(0x9ec5ff, 0.65);
    this.rim.position.set(-12, 9, -10);
    this.scene.add(this.rim);

    this.worldPivot = new THREE.Group();
    this.scene.add(this.worldPivot);

    this.fxRoot = new THREE.Group();
    this.worldPivot.add(this.fxRoot);
    this.fx = new PhysicsFX(this.fxRoot, this.shaders);

    // EffectComposer post-processing pipeline: RenderPass -> UnrealBloomPass -> OutputPass
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(w, h),
      CONFIG.bloomStrength,
      CONFIG.bloomRadius,
      CONFIG.bloomThreshold
    );
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    this.updateCameraSize();
  }

  attachStarfieldCanvas() {
    const skyCanvas = document.querySelector('.night-sky-canvas');
    if (skyCanvas && (!this.starTex || this.starTex.image !== skyCanvas)) {
      if (this.starTex) this.starTex.dispose();
      this.starTex = new THREE.CanvasTexture(skyCanvas);
      this.starTex.colorSpace = THREE.SRGBColorSpace;
      this.scene.background = this.starTex;
      // Keep the DOM sky canvas painting in the background without redundant double compositing
      skyCanvas.style.opacity = '0';
    }
  }

  updateCameraSize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const aspect = w / Math.max(1, h);
    const frustumH = aspect < 1.35 ? 17.5 : 15.6;
    this.camera.left = (-frustumH * aspect) / 2;
    this.camera.right = (frustumH * aspect) / 2;
    this.camera.top = frustumH / 2;
    this.camera.bottom = -frustumH / 2;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(w, h);
  }

  bindEvents() {
    this.onResize = () => this.updateCameraSize();
    window.addEventListener('resize', this.onResize);

    this.stage.querySelectorAll('.spy-key-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.handleAction(btn.dataset.act);
      });
    });

    this.onKeyDown = (e) => {
      if (!this.mounted) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
      const k = e.key.toLowerCase();
      if (e.code === 'Space') { e.preventDefault(); this.handleAction('pause'); }
      else if (k === 'n') this.handleAction('next');
      else if (k === 'p') this.handleAction('preview');
      else if (k === 't') this.handleAction('title');
      else if (k === 'v') this.handleAction('vision');
      else if (k === 'd') this.handleAction('debug');
      else if (k === 'm') this.handleAction('mute');
      else if (k === 'r') this.handleAction('reset');
      else if (k >= '1' && k <= '5') {
        this.forcedTheme = CONFIG.themes[Number(k) - 1];
        this.roundPhase = 'out';
        this.phaseTimer = 0;
      }
    };
    window.addEventListener('keydown', this.onKeyDown);
  }

  handleAction(act) {
    if (act === 'pause') {
      this.paused = !this.paused;
      this.syncBtnState('pause', this.paused);
    } else if (act === 'next') {
      if (this.roundPhase !== 'out') { this.roundPhase = 'out'; this.phaseTimer = 0; }
    } else if (act === 'preview') {
      this.forcePreviewTrap();
    } else if (act === 'title') {
      this.showTitle = !this.showTitle;
      this.titleWrap.classList.toggle('hidden-title', !this.showTitle);
      this.syncBtnState('title', !this.showTitle);
    } else if (act === 'vision') {
      this.showVision = !this.showVision;
      for (const b of this.bots) b.model.visionCone.visible = this.showVision;
      this.syncBtnState('vision', this.showVision);
    } else if (act === 'debug') {
      this.showDebug = !this.showDebug;
      this.syncBtnState('debug', this.showDebug);
    } else if (act === 'mute') {
      this.audio.setMuted(!this.audio.muted);
      this.syncBtnState('mute', !this.audio.muted);
    } else if (act === 'reset') {
      this.seriesWins = { noir: 0, blanc: 0 };
      this.renderScoreboard();
      this.roundPhase = 'out';
      this.phaseTimer = 0;
    }
  }

  /** Force-preview all 5 cartoon traps on demand with key P! */
  forcePreviewTrap() {
    if (!this.world || !this.bots.length) return;
    const trap = CONFIG.trapOrder[this.previewTrapIdx % CONFIG.trapOrder.length];
    this.previewTrapIdx++;
    const victim = this.bots[this.previewTrapIdx % 2];
    const owner = this.bots.find((b) => b.id !== victim.id);
    if (trap === 'oil') {
      const st = this.world.stairs[0];
      st.oiled = true; st.oilMesh.visible = true; st.oilOwner = owner.id;
      this.startStairTumble(victim, st);
    } else if (trap === 'banana') {
      this.fx.spawnBananaPeel(owner.id, victim.floor, victim.gx, victim.gz, victim.x, victim.y, victim.z);
      this.startBananaSlip(victim, this.fx.peels[this.fx.peels.length - 1]);
    } else {
      this.triggerContainerTrap(victim, { wx: victim.x, wy: victim.y, wz: victim.z, id: -1 }, { type: trap, owner: owner.id });
    }
  }

  syncBtnState(act, active) {
    const btn = this.stage.querySelector(`[data-act="${act}"]`);
    if (btn) btn.classList.toggle('active', active);
  }

  show() {
    if (this.mounted) return;
    this.mounted = true;
    this.stage.hidden = false;
    this.attachStarfieldCanvas();
    this.updateCameraSize();
    if (!this.world) this.startNewRound();
    this.lastNow = performance.now();
    const tick = (now) => {
      if (!this.mounted) return;
      const dt = Math.min((now - this.lastNow) / 1000, 0.05);
      this.lastNow = now;
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  hide() {
    this.mounted = false;
    this.stage.hidden = true;
    if (this.rafId !== null) { cancelAnimationFrame(this.rafId); this.rafId = null; }
  }

  clearCurrentWorld() {
    this.fx.clear();
    this.bubbles.clear();
    this.shaders.clear();
    for (const d of this.droppedItems) {
      this.worldPivot.remove(d.mesh);
      disposeHierarchy(d.mesh);
    }
    this.droppedItems = [];
    for (const b of this.bots) {
      this.worldPivot.remove(b.model.root);
      disposeHierarchy(b.model.root);
    }
    this.bots = [];
    if (this.world) {
      this.worldPivot.remove(this.world.root);
      disposeHierarchy(this.world.root);
      this.world = null;
    }
  }

  startNewRound() {
    this.clearCurrentWorld();
    this.roundIndex++;

    let theme = this.forcedTheme;
    this.forcedTheme = null;
    if (!theme) {
      const pool = CONFIG.themes.filter((t) => t !== this.prevTheme);
      theme = pool[Math.floor(Math.random() * pool.length)];
    }
    this.prevTheme = theme;

    this.world = WorldBuilder.build(theme, this.textures, this.shaders);
    this.worldPivot.add(this.world.root);

    // Tune scene lights to match biome mood
    this.sun.color.setHex(this.world.meta.keyLightCol);
    this.sun.intensity = this.world.meta.keyLightInt;
    this.hemi.color.setHex(this.world.meta.hemiSky);
    this.hemi.groundColor.setHex(this.world.meta.hemiGround);
    this.hemi.intensity = this.world.meta.hemiInt;

    this.themeToast.textContent = CONFIG.themeLabels[theme] || '';
    this.themeToast.classList.add('visible');
    this.toastTimer = 2.8;

    this.roundScore = { noir: 0, blanc: 0 };
    this.trapsLanded = { noir: 0, blanc: 0 };
    this.roundTimer = CONFIG.roundDuration;
    this.suddenDeath = false;
    this.winnerId = null;
    this.roundPhase = 'in';
    this.phaseTimer = 0;

    // Spawn Noir on Ground Floor and Blanc on Upper Mezzanine for instant cross-floor ToM drama!
    this.bots = this.world.spawns.map((sp) => {
      const wp = WorldBuilder.tileWorldPos(this.world, sp);
      const model = buildSpyRobot(sp.id, this.textures, this.shaders);
      model.visionCone.visible = this.showVision;
      model.root.position.set(wp.x, wp.y, wp.z);
      this.worldPivot.add(model.root);

      const belief = createBeliefState();
      const keyCont = this.world.containers.find((c) => c.item === 'key');
      const bcCont = this.world.containers.find((c) => c.item === 'briefcase');
      if (keyCont) belief.knownItems.key = keyCont.id;
      if (bcCont && sp.id === 'blanc') belief.knownItems.briefcase = bcCont.id;

      return {
        id: sp.id,
        model,
        floor: sp.floor,
        gx: sp.gx, gz: sp.gz,
        x: wp.x, y: wp.y, z: wp.z,
        yaw: sp.id === 'noir' ? Math.PI * 0.75 : -Math.PI * 0.25,
        headYaw: 0,
        carrying: new Set(), // 'key' | 'briefcase' | 'crimson'
        belief,
        tomSharpness: (this.roundIndex % 2 === 1 ? 'noir' : 'blanc') === sp.id ? 0.9 : 0.68,
        path: [],
        pathGoalKey: '',
        mode: 'explore', // explore|rig|stunned|tumble|slip|dazed|panic|confused|win|lose
        targetContainerId: null,
        modeTimer: 0,
        wantRig: false,
        wantOilStair: null,
        earlyGagDone: false,
        stuckTimer: 0,
        lastX: wp.x, lastZ: wp.z,
        walkPhase: Math.random() * 6,
        blinkTimer: 1.5 + Math.random() * 2,
        blinkAmt: 0,
        dartPhase: 0,
        sweatTimer: 0,
        puffTimer: 0,
        trapCooldown: 1.2,
        bananaCooldown: 6.0,
        coating: null,
        tumble: null,
        bubble: null,
      };
    });

    // Guarantee first slapstick trap within ~12–18s!
    const earlyRig = this.bots[0];
    const hotCont = this.world.containers.find((c) => c.item === 'key') || this.world.containers[0];
    if (hotCont) {
      earlyRig.earlyTarget = hotCont.id;
      this.bots[1].belief.knownItems.key = hotCont.id;
      earlyRig.belief.believedRivalItems.key = hotCont.id;
    }

    this.worldPivot.position.y = 9.5;
    this.renderScoreboard();
  }

  setBubble(bot, kind, duration = 2.0, extra = {}) {
    bot.bubble = { kind, timer: duration, ...extra };
  }

  addScore(botId, pts, wx, wy, wz, victory = false) {
    this.roundScore[botId] += pts;
    this.bubbles.spawnBadge(wx, wy, wz, `+${pts}`, victory ? 'victory' : botId);
    this.renderScoreboard();
  }

  renderScoreboard() {
    this.scoreNoirEl.textContent = String(this.roundScore.noir);
    this.scoreBlancEl.textContent = String(this.roundScore.blanc);
    const secs = Math.max(0, Math.ceil(this.roundTimer));
    this.timerEl.textContent = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
    this.timerEl.classList.toggle('sudden-death', this.suddenDeath);
    for (const [el, id] of [[this.pipsNoirEl, 'noir'], [this.pipsBlancEl, 'blanc']]) {
      const won = this.seriesWins[id];
      const count = Math.max(3, Math.min(CONFIG.maxSeriesPips, won));
      let html = '';
      for (let i = 0; i < count; i++) html += `<span class="spy-sb-pip${i < won ? ` won ${id}` : ''}"></span>`;
      el.innerHTML = html;
    }
  }

  update(dt) {
    if (this.paused || !this.world) return;
    this.elapsed += dt;
    this.shaders.update(this.elapsed);

    // Keep live moving starfield CanvasTexture synced
    this.attachStarfieldCanvas();
    if (this.starTex) this.starTex.needsUpdate = true;

    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.themeToast.classList.remove('visible');
    }

    // Update animated storytelling props (clock pendulum, chandelier, orrery, mobile, dust, rain)
    for (const fn of this.world.animatedProps) fn(this.elapsed, dt);

    // Animate hinged doors
    for (const d of this.world.doors) {
      const target = d.open ? 1.48 : 0;
      d.openAngle = THREE.MathUtils.lerp(d.openAngle, target, dt * 6);
      d.hinge.rotation.y = d.openAngle;
      if (d.lockBadge) d.lockBadge.visible = !!d.lockedColor && !d.open;
    }

    // Container ground-truth animations
    for (const c of this.world.containers) {
      if (c.openAnim > 0) {
        c.openAnim = Math.max(0, c.openAnim - dt * 1.6);
        c.lidPivot.rotation.x = -Math.sin(Math.min(1, c.openAnim) * Math.PI) * 1.75;
      } else {
        c.lidPivot.rotation.x = 0;
      }
      if (c.cooldown > 0) c.cooldown = Math.max(0, c.cooldown - dt);
      c.keyMesh.visible = c.item === 'key';
      c.caseMesh.visible = c.item === 'briefcase';
      c.trapMesh.visible = !!c.trap;
      const bob = Math.sin(this.elapsed * 3.4 + c.id) * 0.05;
      c.keyMesh.position.y = bob; c.keyMesh.rotation.y = this.elapsed * 1.9;
      c.caseMesh.position.y = bob; c.caseMesh.rotation.y = this.elapsed * 1.4;
      c.trapMesh.position.y = bob * 0.8; c.trapMesh.rotation.y = this.elapsed * 2.5;
    }

    // Dropped loot physics
    for (const d of this.droppedItems) {
      if (d.y > d.floorY + 0.22 || d.vy > 0) {
        d.vy -= 10.5 * dt;
        d.x += d.vx * dt; d.z += d.vz * dt; d.y += d.vy * dt;
        if (d.y <= d.floorY + 0.22) {
          d.y = d.floorY + 0.22;
          d.vy = Math.abs(d.vy) > 1.2 ? -d.vy * 0.38 : 0;
          d.vx *= 0.42; d.vz *= 0.42;
        }
      }
      d.mesh.position.set(d.x, d.y + Math.sin(this.elapsed * 4) * 0.05, d.z);
      d.mesh.rotation.y = this.elapsed * 2.2;
    }

    // Cascade transitions
    if (this.roundPhase === 'in') {
      this.phaseTimer += dt;
      const t = Math.min(1, this.phaseTimer / 0.9);
      this.worldPivot.position.y = (1 - easeOutBack(t)) * 9.5;
      if (t >= 1) { this.worldPivot.position.y = 0; this.roundPhase = 'play'; }
      this.updateBotVisuals(dt);
      this.bubbles.update(dt, this.bots, this.world, this.camera, window.innerWidth, window.innerHeight, this.showDebug);
      return;
    }
    if (this.roundPhase === 'out') {
      this.phaseTimer += dt;
      const t = Math.min(1, this.phaseTimer / 0.65);
      this.worldPivot.position.y = -easeInCubic(t) * 11.0;
      this.fx.update(dt, this.bots, this.world, this.elapsed, () => {});
      if (t >= 1) this.startNewRound();
      return;
    }
    if (this.roundPhase === 'victory') {
      this.phaseTimer += dt;
      this.fx.update(dt, this.bots, this.world, this.elapsed, () => {});
      this.updateBotVisuals(dt);
      this.bubbles.update(dt, this.bots, this.world, this.camera, window.innerWidth, window.innerHeight, this.showDebug);
      if (this.phaseTimer >= CONFIG.victoryBeatSeconds) { this.roundPhase = 'out'; this.phaseTimer = 0; }
      return;
    }

    // Round timer
    this.roundTimer -= dt;
    if (this.roundTimer <= 0) {
      this.roundTimer = 0;
      this.handleTimerExpired();
    }
    this.renderScoreboard();

    this.updateBeliefs();
    for (const bot of this.bots) this.updateBot(bot, dt);
    this.fx.update(dt, this.bots, this.world, this.elapsed, (victim) => {
      if (victim.carrying.size > 0) this.dropOneItem(victim);
    });
    this.updateBotVisuals(dt);
    this.shakeAmp = Math.max(0, this.shakeAmp - dt * 1.4);
    this.bubbles.update(dt, this.bots, this.world, this.camera, window.innerWidth, window.innerHeight, this.showDebug);
  }

  handleTimerExpired() {
    const sn = this.roundScore.noir, sb = this.roundScore.blanc;
    if (sn !== sb) { this.finishRound(sn > sb ? 'noir' : 'blanc', false); return; }
    const tn = this.trapsLanded.noir, tb = this.trapsLanded.blanc;
    if (tn !== tb) { this.finishRound(tn > tb ? 'noir' : 'blanc', false); return; }
    if (!this.suddenDeath) {
      this.suddenDeath = true;
      this.roundTimer = CONFIG.suddenDeathSeconds;
      this.audio.boing();
      for (const b of this.bots) this.setBubble(b, 'shock', 1.4);
    } else {
      this.finishRound(Math.random() < 0.5 ? 'noir' : 'blanc', false);
    }
  }

  finishRound(winnerId, viaExtract) {
    if (this.roundPhase === 'victory') return;
    this.winnerId = winnerId;
    this.seriesWins[winnerId]++;
    if (viaExtract) {
      const w = this.bots.find((b) => b.id === winnerId);
      if (w) this.addScore(winnerId, 3, w.x, w.y + 1.35, w.z, true);
    }
    this.roundPhase = 'victory';
    this.phaseTimer = 0;
    this.audio.fanfare();
    for (const b of this.bots) {
      if (b.id === winnerId) { b.mode = 'win'; this.setBubble(b, 'smug', 3.4); }
      else { b.mode = 'lose'; this.setBubble(b, 'shock', 2.2); }
    }
    this.renderScoreboard();
  }

  updateBeliefs() {
    const [a, b] = this.bots;
    for (const [me, rival] of [[a, b], [b, a]]) {
      const sees = has3DLOS(this.world, me.x, me.y + 0.9, me.z, rival.x, rival.y + 0.9, rival.z, me.yaw);
      if (sees) {
        me.belief.rivalGhost = { floor: rival.floor, gx: rival.gx, gz: rival.gz, x: rival.x, y: rival.y, z: rival.z, time: this.elapsed };
        // Cross-floor balcony spying: catch rival rigging a chest or oiling stairs!
        if (rival.mode === 'rig' && rival.targetContainerId !== null && !me.belief.knownTraps.has(rival.targetContainerId)) {
          me.belief.knownTraps.add(rival.targetContainerId);
          this.setBubble(me, 'shock', 1.2);
          this.audio.pop();
        }
      } else if (me.belief.lastSeenRival && !sees) {
        if (!me.bubble || me.bubble.timer < 0.25) this.setBubble(me, 'ghost', 1.7);
      }
      me.belief.lastSeenRival = sees;

      for (const c of this.world.containers) {
        if (!has3DLOS(this.world, me.x, me.y + 0.9, me.z, c.wx, c.wy + 0.5, c.wz, me.yaw)) continue;
        if (c.item) {
          me.belief.knownItems[c.item] = c.id;
          if (has3DLOS(this.world, rival.x, rival.y + 0.9, rival.z, c.wx, c.wy + 0.5, c.wz, rival.yaw)) {
            me.belief.believedRivalItems[c.item] = c.id;
          }
        }
      }
    }
  }

  dropOneItem(bot) {
    const primary = ['briefcase', 'key'].find((k) => bot.carrying.has(k));
    if (!primary) return;
    bot.carrying.delete(primary);
    const mesh = primary === 'key' ? buildKeyMesh(0xfacc15, 0xb45309, 1.15) : buildBriefcaseMesh(this.textures, 1.1);
    mesh.position.set(bot.x, bot.y + 0.8, bot.z);
    this.worldPivot.add(mesh);
    const ang = Math.random() * Math.PI * 2;
    this.droppedItems.push({
      type: primary,
      floor: bot.floor,
      floorY: bot.floor === 1 ? CONFIG.upperFloorY : 0,
      x: bot.x, y: bot.y + 0.8, z: bot.z,
      vx: Math.cos(ang) * 2.1, vy: 3.4, vz: Math.sin(ang) * 2.1,
      mesh,
    });
    for (const b of this.bots) b.belief.knownItems[primary] = 'dropped';
  }

  startStairTumble(victim, stair) {
    const owner = this.bots.find((b) => b.id === stair.oilOwner);
    if (owner && owner.id !== victim.id) {
      this.trapsLanded[owner.id]++;
      this.addScore(owner.id, 1, victim.x, victim.y + 1.4, victim.z);
      this.setBubble(owner, 'smug', 2.2);
    }
    stair.oiled = false;
    stair.oilMesh.visible = false;
    if (victim.carrying.size > 0) this.dropOneItem(victim);
    victim.mode = 'tumble';
    victim.modeTimer = 2.6;
    victim.tumble = {
      startX: stair.endW.x, startY: CONFIG.upperFloorY, startZ: stair.endW.z,
      endX: stair.startW.x, endY: 0, endZ: stair.startW.z,
      t: 0, lastStep: -1,
    };
    this.shakeAmp = 0.22;
    this.audio.stairClatter(0);
    this.setBubble(victim, 'shock', 0.9);
  }

  startBananaSlip(victim, peel) {
    if (peel) {
      peel.active = false;
      peel.flipping = true;
      peel.flipVy = 3.8;
      if (peel.owner && peel.owner !== victim.id) {
        this.trapsLanded[peel.owner]++;
        this.addScore(peel.owner, 1, victim.x, victim.y + 1.4, victim.z);
      }
    }
    if (victim.carrying.size > 0) this.dropOneItem(victim);
    victim.mode = 'slip';
    victim.modeTimer = 1.65;
    this.shakeAmp = 0.14;
    this.audio.bananaZip();
    this.fx.spawnDustPuff(victim.x, victim.y, victim.z, 5);
    this.fx.spawnSweatDrops(victim.x, victim.y, victim.z, victim.yaw);
    this.setBubble(victim, 'shock', 1.1);
  }

  triggerContainerTrap(victim, c, trap) {
    const owner = this.bots.find((b) => b.id === trap.owner);
    if (owner && owner.id !== victim.id) {
      this.trapsLanded[owner.id]++;
      this.addScore(owner.id, 1, victim.x, victim.y + 1.4, victim.z);
      this.setBubble(owner, 'smug', 2.0);
    }
    if (victim.carrying.size > 0) this.dropOneItem(victim);
    this.shakeAmp = 0.18;
    const dx = Math.sin(victim.yaw + Math.PI);
    const dz = Math.cos(victim.yaw + Math.PI);
    this.setBubble(victim, 'shock', 1.2);

    if (trap.type === 'marshmallow') {
      this.audio.squelch();
      this.fx.spawnMarshmallowBlast(c.wx, c.wy, c.wz, dx, dz, 62);
      victim.mode = 'stunned'; victim.modeTimer = 1.6;
      victim.coating = { kind: 'marshmallow', phase: 'blink', timer: 0 };
      victim.model.marshGroup.visible = true; victim.model.jelloGroup.visible = false;
    } else if (trap.type === 'jello') {
      this.audio.boing();
      const flavors = ['lime', 'cherry', 'berry'];
      const flavor = flavors[Math.floor(Math.random() * flavors.length)];
      const col = flavor === 'cherry' ? 0xf43f5e : flavor === 'berry' ? 0xa855f7 : 0x84cc16;
      this.fx.spawnJelloTsunami(c.wx, c.wy, c.wz, dx, dz, flavor, 46);
      victim.mode = 'stunned'; victim.modeTimer = 1.65;
      victim.coating = { kind: 'jello', phase: 'blink', timer: 0, flavor };
      victim.model.jelloMat.uniforms.uColor.value.setHex(col);
      victim.model.jelloGroup.visible = true; victim.model.marshGroup.visible = false;
    } else {
      this.audio.squawk();
      this.fx.spawnChickenStampede(c.wx, c.wy, c.wz, victim.id, 5);
      victim.mode = 'panic'; victim.modeTimer = 5.6; victim.path = []; victim.pathGoalKey = '';
      this.setBubble(victim, 'shock', 1.5);
    }
  }

  openContainer(bot, c) {
    c.openAnim = 1.0; c.cooldown = 2.0;
    const expected = ['key', 'briefcase'].find((k) => bot.belief.knownItems[k] === c.id);
    if (c.trap) {
      const tr = c.trap; c.trap = null;
      this.triggerContainerTrap(bot, c, tr);
      return;
    }
    if (c.item) {
      const got = c.item; c.item = null;
      bot.carrying.add(got);
      this.audio.pickup();
      bot.belief.knownItems[got] = null;
      this.setBubble(bot, bot.carrying.has('key') && bot.carrying.has('briefcase') ? 'portal' : got === 'key' ? 'briefcase' : 'key', 1.9);
      return;
    }
    if (expected) {
      bot.belief.knownItems[expected] = null;
      bot.mode = 'confused'; bot.modeTimer = 0.72;
      this.setBubble(bot, 'question', 1.2);
      return;
    }
    bot.belief.visitedEmpty.add(c.id);
    if (bot.belief.visitedEmpty.size >= this.world.containers.length - 1) bot.belief.visitedEmpty.clear();
  }

  updateBot(bot, dt) {
    const rival = this.bots.find((b) => b.id !== bot.id);
    bot.trapCooldown = Math.max(0, bot.trapCooldown - dt);
    bot.bananaCooldown = Math.max(0, bot.bananaCooldown - dt);
    if (bot.bubble) { bot.bubble.timer -= dt; if (bot.bubble.timer <= 0) bot.bubble = null; }

    // Stair tumble sequence (hang-time -> step bounces -> dazed stars at bottom!)
    if (bot.mode === 'tumble') {
      bot.modeTimer -= dt;
      const tb = bot.tumble;
      if (tb && tb.t < 1.0) {
        tb.t = Math.min(1.0, tb.t + dt * 1.15);
        bot.x = THREE.MathUtils.lerp(tb.startX, tb.endX, tb.t);
        bot.z = THREE.MathUtils.lerp(tb.startZ, tb.endZ, tb.t);
        const stepNum = Math.floor(tb.t * 7);
        if (stepNum > tb.lastStep) {
          tb.lastStep = stepNum;
          this.audio.stairClatter(stepNum);
          this.fx.spawnDustPuff(bot.x, THREE.MathUtils.lerp(tb.startY, tb.endY, tb.t), bot.z, 2);
        }
        bot.y = THREE.MathUtils.lerp(tb.startY, tb.endY, tb.t) + Math.abs(Math.sin(tb.t * Math.PI * 5)) * 0.42;
      } else {
        bot.floor = 0; bot.gx = 6; bot.gz = 4; bot.y = 0;
        if (!bot.bubble || bot.bubble.kind !== 'dizzy') this.setBubble(bot, 'dizzy', 1.6);
      }
      if (bot.modeTimer <= 0) { bot.mode = 'explore'; bot.tumble = null; bot.path = []; }
      return;
    }

    if (bot.mode === 'slip') {
      bot.modeTimer -= dt;
      if (bot.modeTimer <= 0) { bot.mode = 'explore'; bot.path = []; }
      return;
    }

    if (bot.mode === 'stunned') {
      bot.modeTimer -= dt;
      if (bot.coating) {
        bot.coating.timer += dt;
        if (bot.coating.phase === 'blink' && bot.coating.timer >= 0.90) {
          bot.coating.phase = 'shake';
          this.audio.pop();
          this.fx.spawnFlingOff(bot.x, bot.y, bot.z, bot.coating.kind, bot.coating.flavor);
        }
      }
      if (bot.modeTimer <= 0) {
        bot.coating = null;
        bot.model.marshGroup.visible = false; bot.model.jelloGroup.visible = false;
        bot.mode = 'explore'; bot.path = [];
      }
      return;
    }

    if (bot.mode === 'confused') {
      bot.modeTimer -= dt;
      bot.headYaw = Math.sin(bot.modeTimer * 16) * 0.72;
      if (bot.modeTimer <= 0) { bot.headYaw = 0; bot.mode = 'explore'; bot.path = []; }
      return;
    }

    if (bot.mode === 'rig') {
      bot.modeTimer -= dt;
      const c = this.world.containers[bot.targetContainerId];
      if (bot.modeTimer <= 0 && c) {
        if (!c.trap && c.cooldown <= 0) {
          const tType = ['marshmallow', 'jello', 'chicken'][(this.roundIndex + c.id) % 3];
          c.trap = { type: tType, owner: bot.id };
          bot.belief.knownTraps.add(c.id);
          bot.trapCooldown = 6.5;
          bot.earlyGagDone = true;
          c.openAnim = 0.45;
          this.audio.pop();
          this.setBubble(bot, 'nested_tom', 1.8, { rivalId: rival.id, item: c.item || 'key' });
        }
        bot.mode = 'explore'; bot.targetContainerId = null; bot.path = [];
      }
      return;
    }

    // Collect color-coded Door Keys
    for (const kp of this.world.keyPickups) {
      if (!kp.taken && kp.floor === bot.floor && Math.hypot(bot.x - kp.wx, bot.z - kp.wz) < 0.65) {
        kp.taken = true; kp.mesh.visible = false;
        bot.carrying.add(kp.colorName);
        this.audio.keyClink();
        this.setBubble(bot, 'key_crimson', 1.6);
      }
    }

    // Auto-unlock / swing hinged doors as spies approach
    for (const d of this.world.doors) {
      if (d.floor === bot.floor && Math.hypot(bot.x - d.wx, bot.z - d.wz) < 0.92 && !d.open) {
        if (!d.lockedColor || bot.carrying.has(d.lockedColor)) {
          d.open = true;
          if (d.lockedColor) this.audio.keyClink();
          else this.audio.creak();
        }
      }
    }

    // Collect dropped primary objectives
    for (let i = this.droppedItems.length - 1; i >= 0; i--) {
      const d = this.droppedItems[i];
      if (d.floor === bot.floor && Math.hypot(bot.x - d.x, bot.z - d.z) < 0.68) {
        bot.carrying.add(d.type);
        this.audio.pickup();
        this.addScore(bot.id, 1, d.x, d.y + 1.1, d.z);
        this.worldPivot.remove(d.mesh); disposeHierarchy(d.mesh);
        this.droppedItems.splice(i, 1);
      }
    }

    // Check banana peel slip!
    for (const bp of this.fx.peels) {
      if (bp.active && bp.owner !== bot.id && bp.floor === bot.floor && Math.hypot(bot.x - bp.x, bot.z - bp.z) < 0.5) {
        this.startBananaSlip(bot, bp);
        return;
      }
    }

    // Check oiled staircase tumble!
    for (const st of this.world.stairs) {
      if (st.oiled && st.oilOwner !== bot.id) {
        const tx = st.endW.x, tz = st.endW.z;
        if (bot.floor === 1 && Math.hypot(bot.x - tx, bot.z - tz) < 0.65) {
          this.startStairTumble(bot, st);
          return;
        }
      }
    }

    // Panic run fleeing chickens!
    if (bot.mode === 'panic') {
      bot.modeTimer -= dt;
      bot.sweatTimer -= dt; bot.puffTimer -= dt;
      if (bot.sweatTimer <= 0) { bot.sweatTimer = 0.14; this.fx.spawnSweatDrops(bot.x, bot.y, bot.z, bot.yaw); }
      if (bot.puffTimer <= 0) { bot.puffTimer = 0.16; this.fx.spawnDustPuff(bot.x, bot.y, bot.z, 1); }
      if (bot.modeTimer <= 0) { bot.mode = 'explore'; bot.path = []; return; }
      if (bot.path.length === 0) {
        const destFloor = Math.random() < 0.5 ? 0 : 1;
        const gx = destFloor === 1 ? 1 + Math.floor(Math.random() * 6) : 1 + Math.floor(Math.random() * 7);
        const gz = destFloor === 1 ? 1 : 2 + Math.floor(Math.random() * 6);
        this.ensurePath(bot, `panic:${destFloor},${gx},${gz}`, { floor: destFloor, gx, gz });
      }
      this.followPath(bot, CONFIG.panicSpeed, dt);
      return;
    }

    // Win check: Extract with BOTH Key + Briefcase!
    if (bot.carrying.has('key') && bot.carrying.has('briefcase')) {
      const ext = this.world.extraction;
      if (bot.floor === ext.floor && Math.hypot(bot.x - ext.wx, bot.z - ext.wz) < 0.72) {
        this.finishRound(bot.id, true);
        return;
      }
      this.ensurePath(bot, 'extract', ext);
      if (!bot.bubble) this.setBubble(bot, 'portal', 1.8);
      this.followPath(bot, CONFIG.sneakSpeed * 1.12, dt);
      return;
    }

    // Occasional sneaky banana peel drop mid-round!
    if (bot.bananaCooldown <= 0 && !bot.wantRig && this.fx.peels.length < 3 && Math.random() < dt * 0.25) {
      bot.bananaCooldown = 14.0;
      this.fx.spawnBananaPeel(bot.id, bot.floor, bot.gx, bot.gz, bot.x, bot.y, bot.z);
      this.setBubble(bot, 'banana', 1.4);
    }

    if (bot.path.length === 0) this.chooseGoal(bot, rival);

    if (bot.targetContainerId !== null) {
      const c = this.world.containers[bot.targetContainerId];
      if (c && bot.floor === c.floor && Math.hypot(bot.x - c.wx, bot.z - c.wz) < 0.72) {
        if (bot.wantRig && !c.trap) {
          bot.wantRig = false; bot.mode = 'rig'; bot.modeTimer = 0.65; bot.path = [];
          return;
        }
        this.openContainer(bot, c);
        bot.targetContainerId = null; bot.path = [];
        return;
      }
    }

    this.followPath(bot, bot.carrying.size > 0 ? CONFIG.sneakSpeed : CONFIG.spySpeed, dt);

    if (Math.hypot(bot.x - bot.lastX, bot.z - bot.lastZ) < dt * 0.18) {
      bot.stuckTimer += dt;
      if (bot.stuckTimer > 1.3) { bot.stuckTimer = 0; bot.path = []; bot.targetContainerId = null; }
    } else { bot.stuckTimer = 0; }
    bot.lastX = bot.x; bot.lastZ = bot.z;
  }

  chooseGoal(bot, rival) {
    bot.wantRig = false; bot.targetContainerId = null;

    // 0. Early trap guarantee so first gag fires in 12–18s!
    if (!bot.earlyGagDone && bot.earlyTarget !== undefined && bot.trapCooldown <= 0) {
      const c = this.world.containers[bot.earlyTarget];
      if (c && !c.trap) {
        bot.wantRig = true; bot.targetContainerId = c.id;
        this.ensurePath(bot, `rig:${c.id}`, c);
        this.setBubble(bot, 'trap_marshmallow', 1.5);
        return;
      }
    }

    // 1. Oil the staircase when rival is on upper mezzanine!
    if (rival.floor === 1 && !this.world.stairs[0].oiled && bot.trapCooldown <= 0 && Math.random() < 0.35) {
      const st = this.world.stairs[0];
      if (bot.floor === st.bottom.floor && Math.hypot(bot.x - st.startW.x, bot.z - st.startW.z) < 2.6) {
        st.oiled = true; st.oilMesh.visible = true; st.oilOwner = bot.id;
        bot.trapCooldown = 8.0;
        this.audio.squelch();
        this.setBubble(bot, 'oil', 1.8);
      }
    }

    // 2. Grab Crimson Door Key if needed
    const ck = this.world.keyPickups[0];
    if (ck && !ck.taken && !bot.carrying.has('crimson') && Math.random() < 0.35) {
      this.ensurePath(bot, 'ck', ck);
      this.setBubble(bot, 'key_crimson', 1.5);
      return;
    }

    // 3. Pursue known Key or Briefcase (across BOTH floors!)
    for (const ik of ['key', 'briefcase']) {
      if (bot.carrying.has(ik)) continue;
      const cid = bot.belief.knownItems[ik];
      if (typeof cid === 'number') {
        const c = this.world.containers[cid];
        if (c && (!bot.belief.knownTraps.has(cid) || Math.random() > bot.tomSharpness)) {
          bot.targetContainerId = cid;
          this.ensurePath(bot, `item:${cid}`, c);
          this.setBubble(bot, ik, 1.5);
          return;
        }
      }
    }

    // 4. Rig an empty container on either floor
    if (bot.trapCooldown <= 0 && Math.random() < 0.45) {
      const empty = this.world.containers.find((c) => !c.trap && c.cooldown <= 0);
      if (empty) {
        bot.wantRig = true; bot.targetContainerId = empty.id;
        this.ensurePath(bot, `rig:${empty.id}`, empty);
        this.setBubble(bot, 'trap_jello', 1.4);
        return;
      }
    }

    // 5. Explore another container
    const pick = this.world.containers[Math.floor(Math.random() * this.world.containers.length)];
    bot.targetContainerId = pick.id;
    this.ensurePath(bot, `exp:${pick.id}`, pick);
  }

  ensurePath(bot, goalKey, target) {
    if (bot.pathGoalKey === goalKey && bot.path.length > 0) return;
    bot.pathGoalKey = goalKey;
    const canPassLocked = bot.carrying.has('crimson');
    let path = WorldBuilder.shortestPath(this.world, { floor: bot.floor, gx: bot.gx, gz: bot.gz }, target, canPassLocked);
    if (!path) path = WorldBuilder.shortestPath(this.world, { floor: bot.floor, gx: bot.gx, gz: bot.gz }, target, true);
    bot.path = path ? path.slice(1) : [];
  }

  followPath(bot, speed, dt) {
    if (!bot.path.length) return;
    const next = bot.path[0];
    const wp = WorldBuilder.tileWorldPos(this.world, next);
    const dx = wp.x - bot.x;
    const dz = wp.z - bot.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.14) {
      bot.floor = next.floor; bot.gx = next.gx; bot.gz = next.gz;
      bot.y = wp.y;
      bot.path.shift();
      return;
    }
    const step = Math.min(dist, speed * dt);
    bot.x += (dx / dist) * step;
    bot.z += (dz / dist) * step;
    // Smooth vertical stair climb interpolation!
    bot.y = THREE.MathUtils.lerp(bot.y, wp.y, Math.min(1, dt * 6.5));
    bot.yaw = lerpAngle(bot.yaw, Math.atan2(dx, dz), Math.min(1, dt * 11));
    bot.walkPhase += dt * (bot.mode === 'panic' ? 23 : speed * 6.6);
  }

  updateBotVisuals(dt) {
    for (const bot of this.bots) {
      const m = bot.model;
      m.root.position.set(bot.x, bot.y, bot.z);
      m.root.rotation.y = bot.yaw;
      m.carriedBriefcase.visible = bot.carrying.has('briefcase');
      m.carriedKey.visible = bot.carrying.has('key') || bot.carrying.has('crimson');
      m.dizzyGroup.visible = bot.mode === 'tumble' || bot.mode === 'slip';
      if (m.dizzyGroup.visible) m.dizzyGroup.rotation.y = this.elapsed * 5.2;

      bot.blinkTimer -= dt;
      if (bot.blinkTimer <= 0) bot.blinkTimer = bot.mode === 'stunned' ? 0.34 : 2.1 + Math.random() * 2.4;
      bot.blinkAmt = bot.blinkTimer < 0.11 ? Math.sin((bot.blinkTimer / 0.11) * Math.PI) : 0;
      bot.dartPhase += dt * 7.2;

      m.bodyPivot.rotation.set(0, 0, 0);
      m.bodyPivot.scale.set(1, 1, 1);
      m.bodyPivot.position.y = Math.max(0, m.bodyPivot.position.y - dt * 1.4);
      m.headPivot.rotation.set(0, bot.headYaw, 0);
      m.hatPivot.position.y = 0.125;
      m.tailPivot.rotation.x = 0.12;

      if (bot.mode === 'win') {
        const hop = Math.abs(Math.sin(this.elapsed * 7.8));
        m.bodyPivot.position.y = hop * 0.36;
        m.armR.sh.rotation.z = -2.35 + Math.sin(this.elapsed * 14) * 0.35;
        m.armL.sh.rotation.z = 0.55;
        m.setExpression('smug');
      } else if (bot.mode === 'lose') {
        m.bodyPivot.rotation.x = 0.16;
        m.setExpression('wide', bot.blinkAmt, Math.sin(bot.dartPhase));
      } else if (bot.mode === 'tumble') {
        m.bodyPivot.rotation.x = bot.tumble && bot.tumble.t < 1 ? this.elapsed * 14 : 0.2;
        m.hatPivot.position.y = 0.125 + (bot.tumble && bot.tumble.t < 1 ? 0.34 : 0);
        m.setExpression('dazed', bot.blinkAmt, 0, this.elapsed);
      } else if (bot.mode === 'slip') {
        m.bodyPivot.rotation.x = -1.35 * Math.sin(Math.min(1, bot.modeTimer) * Math.PI * 0.8);
        m.bodyPivot.position.y = Math.sin(Math.min(1, bot.modeTimer / 1.65) * Math.PI) * 0.55;
        m.setExpression('dazed', bot.blinkAmt, 0, this.elapsed);
      } else if (bot.mode === 'stunned') {
        m.setExpression('wide', bot.blinkAmt, Math.sin(bot.dartPhase * 1.3));
        if (bot.coating?.phase === 'shake') {
          const w = Math.sin(this.elapsed * 65);
          m.bodyPivot.rotation.y = w * 0.48;
          m.bodyPivot.scale.set(1 + Math.abs(w) * 0.14, 1 - Math.abs(w) * 0.12, 1 + Math.abs(w) * 0.14);
        }
        m.armL.sh.rotation.z = 0.9; m.armR.sh.rotation.z = -0.9;
      } else if (bot.mode === 'panic') {
        m.bodyPivot.rotation.x = 0.34;
        m.tailPivot.rotation.x = 0.65;
        m.bodyPivot.position.y = Math.abs(Math.sin(bot.walkPhase)) * 0.14;
        m.legL.rotation.x = Math.sin(bot.walkPhase) * 1.05;
        m.legR.rotation.x = -Math.sin(bot.walkPhase) * 1.05;
        m.armL.sh.rotation.z = 2.05 + Math.sin(bot.walkPhase * 1.4) * 0.28;
        m.armR.sh.rotation.z = -2.05 - Math.sin(bot.walkPhase * 1.4) * 0.28;
        m.setExpression('wide', bot.blinkAmt, Math.sin(bot.dartPhase));
      } else if (bot.mode === 'rig' || bot.wantRig) {
        m.bodyPivot.rotation.x = 0.16;
        m.armL.sh.rotation.x = -0.9 + Math.sin(this.elapsed * 14) * 0.3;
        m.armR.sh.rotation.x = -0.9 - Math.sin(this.elapsed * 14) * 0.3;
        m.setExpression('sneaky');
      } else if (bot.path.length > 0) {
        const s = Math.sin(bot.walkPhase);
        m.bodyPivot.position.y = Math.abs(s) * 0.08;
        m.tailPivot.rotation.x = 0.22 + Math.abs(s) * 0.25;
        m.bodyPivot.rotation.x = bot.carrying.size > 0 ? 0.14 : 0.06;
        m.legL.rotation.x = s * 0.68; m.legR.rotation.x = -s * 0.68;
        m.armL.sh.rotation.x = -s * 0.52; m.armR.sh.rotation.x = s * 0.52;
        m.armL.sh.rotation.z = 0.1; m.armR.sh.rotation.z = -0.1;
        m.setExpression(bot.carrying.size > 0 ? 'sneaky' : 'normal', bot.blinkAmt);
      } else {
        m.legL.rotation.x = 0; m.legR.rotation.x = 0;
        m.armL.sh.rotation.z = 0.1; m.armR.sh.rotation.z = -0.1;
        m.setExpression(bot.mode === 'confused' ? 'wide' : 'normal', bot.blinkAmt, Math.sin(this.elapsed * 6));
      }
    }
  }

  render() {
    const dist = 28;
    const elev = Math.atan(1 / Math.SQRT2);
    const azim = Math.PI / 4;
    const sx = (Math.random() - 0.5) * this.shakeAmp;
    const sy = (Math.random() - 0.5) * this.shakeAmp;

    this.camera.position.set(
      this.baseTarget.x + Math.cos(elev) * Math.sin(azim) * dist + sx,
      this.baseTarget.y + Math.sin(elev) * dist + sy,
      this.baseTarget.z + Math.cos(elev) * Math.cos(azim) * dist
    );
    this.camera.lookAt(this.baseTarget.x + sx * 0.4, this.baseTarget.y + sy * 0.4, this.baseTarget.z);
    this.composer.render();
  }

  dispose() {
    this.hide();
    this.clearCurrentWorld();
    this.fx.dispose();
    this.audio.dispose();
    this.textures.dispose();
    this.bubbles.clear();
    if (this.starTex) this.starTex.dispose();
    this.envRT.dispose();
    this.pmrem.dispose();
    this.composer.dispose();
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    this.renderer.dispose();
    this.stage.remove();
  }
}
