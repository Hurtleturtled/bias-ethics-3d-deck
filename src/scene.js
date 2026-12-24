import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import {
  createSphereTextures,
  createFresnelShellMaterial,
  createEdgeFilamentMaterial,
  createBackdropDome,
} from './shaders.js';
import { ModularPaperDeck3D } from './paperDeck3D.js';
import { PAPER_DECKS } from './paperDecks.js';
import { buildSphereInterior } from './sphereThemes.js';

const OVERVIEW_CAM = new THREE.Vector3(0.0, 2.7, 23.2);
const OVERVIEW_TARGET = new THREE.Vector3(0.0, -0.1, 0.0);

export class SpatialLectureScene {
  constructor(canvas, labelsContainer, nodes, edges, callbacks = {}) {
    this.canvas = canvas;
    this.labelsContainer = labelsContainer;
    this.nodesData = nodes;
    this.edgesData = edges;
    this.onSelectNode = callbacks.onSelectNode || (() => {});
    this.onHoverNode = callbacks.onHoverNode || (() => {});
    this.onPaperClick = callbacks.onPaperClick || (() => {});

    this.nodeEntries = [];
    this.edgeEntries = [];
    this.labelElements = [];
    this.halfBadges = [];
    this.activeIndex = -1;
    this.hoveredIndex = -1;
    this.bloomEnabled = true;

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2(-10, -10);
    this.pointerDownPos = { x: 0, y: 0 };

    this.flight = {
      active: false,
      startTime: 0,
      duration: 1.15,
      fromPos: new THREE.Vector3(),
      toPos: new THREE.Vector3(),
      fromTarget: new THREE.Vector3(),
      toTarget: new THREE.Vector3(),
      arcLift: 2.0,
    };

    this.clock = new THREE.Clock();
    this.init();
  }

  init() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.prevTime = 0;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2('#050d1d', 0.02);

    this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 180);
    this.camera.position.copy(OVERVIEW_CAM);

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.enablePan = false;
    this.controls.minDistance = 3.6;
    this.controls.maxDistance = 34;
    this.controls.target.copy(OVERVIEW_TARGET);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.34,
      0.56,
      0.94
    );
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    this.setupLighting();
    this.setupEnvironment();
    this.buildDivider();
    this.buildNodes();
    this.buildPaperAsset();
    this.buildEdges();
    this.buildLabels();
    this.bindEvents();

    this.animate();
  }

  setupLighting() {
    const hemi = new THREE.HemisphereLight('#c4e7ff', '#1b2438', 0.85);
    this.scene.add(hemi);

    // Distinct warm-left (Half I: Expertise) & cool-right (Half II: AI Bias & Reason) ambient washes
    const warmHalfLight = new THREE.PointLight('#fbbf24', 24, 28, 1.25);
    warmHalfLight.position.set(-9, 4, 7);
    this.scene.add(warmHalfLight);

    const coolHalfLight = new THREE.PointLight('#22d3ee', 24, 28, 1.25);
    coolHalfLight.position.set(9, 4, 7);
    this.scene.add(coolHalfLight);

    const keyLight = new THREE.DirectionalLight('#fff2dc', 1.75);
    keyLight.position.set(4, 16, 14);
    this.scene.add(keyLight);

    const backRim = new THREE.DirectionalLight('#7dd3fc', 1.35);
    backRim.position.set(0, 6, -16);
    this.scene.add(backRim);

    this.focusLight = new THREE.PointLight('#22d3ee', 0, 16, 1.6);
    this.scene.add(this.focusLight);
  }

  setupEnvironment() {
    this.backdrop = createBackdropDome();
    this.scene.add(this.backdrop);

    // Sleek reference orbital deck ring below the spatial graph
    const deckGroup = new THREE.Group();
    deckGroup.position.set(0, -5.0, 0);
    deckGroup.rotation.x = -Math.PI / 2;

    [5.2, 9.6, 13.0].forEach((r, i) => {
      // Split left semicircle warm amber, right semicircle cool cyan
      const leftArc = new THREE.Mesh(
        new THREE.RingGeometry(r - 0.022, r + 0.022, 64, 1, Math.PI / 2, Math.PI),
        new THREE.MeshBasicMaterial({
          color: '#fbbf24',
          transparent: true,
          opacity: i === 1 ? 0.22 : 0.1,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      const rightArc = new THREE.Mesh(
        new THREE.RingGeometry(r - 0.022, r + 0.022, 64, 1, -Math.PI / 2, Math.PI),
        new THREE.MeshBasicMaterial({
          color: '#22d3ee',
          transparent: true,
          opacity: i === 1 ? 0.22 : 0.1,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      deckGroup.add(leftArc, rightArc);
    });

    // Subtle central meridian line on the floor deck separating Half I and Half II
    const meridianGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, -13.2, 0),
      new THREE.Vector3(0, 13.2, 0),
    ]);
    deckGroup.add(
      new THREE.Line(
        meridianGeo,
        new THREE.LineBasicMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.28 })
      )
    );

    this.deckGroup = deckGroup;
    this.scene.add(deckGroup);

    // Depth-varied starfield & wind-borne particulates (varied size AND varied opacity — no flat uniform stars!)
    const count = 520;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const alphas = new Float32Array(count);
    const sizes = new Float32Array(count);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);
    const warmC = [new THREE.Color('#fde047'), new THREE.Color('#fbbf24'), new THREE.Color('#fb923c'), new THREE.Color('#fffbeb')];
    const coolC = [new THREE.Color('#22d3ee'), new THREE.Color('#38bdf8'), new THREE.Color('#2dd4bf'), new THREE.Color('#e0f2fe')];

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 42;
      const y = (Math.random() - 0.5) * 20;
      const z = (Math.random() - 0.5) * 28 - 4;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const c = x < 0
        ? warmC[i % warmC.length]
        : coolC[i % coolC.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      // Strong depth & size-opacity variation: faint distant dust → crisp rare bright glints
      const depthNorm = THREE.MathUtils.clamp((z + 18) / 28, 0, 1);
      const glint = Math.random() > 0.88 ? 0.92 : Math.pow(Math.random(), 1.6) * 0.68;
      alphas[i] = 0.08 + glint * (0.35 + depthNorm * 0.65);
      sizes[i] = 0.8 + Math.random() * 2.6 + (glint > 0.8 ? 1.8 : 0);
      speeds[i] = 0.28 + Math.random() * 0.72;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    dustGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    dustGeo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
    dustGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    this.windMeta = { speeds, phases, baseY: new Float32Array(count) };
    for (let i = 0; i < count; i++) this.windMeta.baseY[i] = positions[i * 3 + 1];

    const dustMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
      vertexShader: /* glsl */ `
        attribute vec3 color;
        attribute float aAlpha;
        attribute float aSize;
        uniform float uPixelRatio;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vColor = color;
          vAlpha = aAlpha;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = clamp(aSize * uPixelRatio * (26.0 / max(4.0, -mv.z)), 1.0, 9.5);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float soft = pow(1.0 - d * 2.0, 1.8);
          gl_FragColor = vec4(vColor, vAlpha * soft);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.dust = new THREE.Points(dustGeo, dustMat);
    this.dustMat = dustMat;
    this.scene.add(this.dust);
  }

  /**
   * Builds a delicate vertical holographic meridian separating Half I (Expertise & Creativity)
   * from Half II (Entrenched AI Bias & Purification of Reason).
   */
  buildDivider() {
    const group = new THREE.Group();
    const planeGeo = new THREE.PlaneGeometry(0.06, 11.2);
    const planeMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          float fadeY = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.75, vUv.y);
          float pulse = 0.65 + 0.35 * sin(vUv.y * 18.0 - uTime * 1.4);
          vec3 col = mix(vec3(0.98, 0.76, 0.28), vec3(0.22, 0.85, 0.96), vUv.x);
          gl_FragColor = vec4(mix(col, vec3(0.92, 0.97, 1.0), 0.55), fadeY * 0.42 * pulse);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const lineMesh = new THREE.Mesh(planeGeo, planeMat);
    lineMesh.position.set(0, 0.2, 0);
    group.add(lineMesh);
    this.dividerMat = planeMat;
    this.dividerGroup = group;
    this.scene.add(group);
  }

  buildNodes() {
    this.nodesData.forEach((data, idx) => {
      const group = new THREE.Group();
      const basePos = new THREE.Vector3(...data.position);
      group.position.copy(basePos);

      const { map, emissiveMap, bumpMap } = createSphereTextures(data.color, idx + 1, !!data.isAnchor);
      const accentColor = new THREE.Color(data.color);

      const coreGeo = new THREE.SphereGeometry(data.radius, 64, 48);
      const coreMat = new THREE.MeshPhysicalMaterial({
        map,
        emissiveMap,
        emissive: accentColor,
        emissiveIntensity: data.isAnchor ? 0.56 : 0.44,
        bumpMap,
        bumpScale: 0.038,
        roughness: 0.16,
        metalness: 0.18,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        reflectivity: 0.96,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      });
      const sphereMesh = new THREE.Mesh(coreGeo, coreMat);
      sphereMesh.userData = { nodeIndex: idx };
      sphereMesh.receiveShadow = true;
      sphereMesh.renderOrder = 1;
      group.add(sphereMesh);

      // Subtle themed miniature animation living INSIDE the translucent crystal sphere!
      const interior = buildSphereInterior(data.id, data.radius, data.color);
      group.add(interior.group);

      const shellGeo = new THREE.SphereGeometry(data.radius * 1.13, 48, 36);
      const shellMat = createFresnelShellMaterial(data.color);
      const shellMesh = new THREE.Mesh(shellGeo, shellMat);
      shellMesh.renderOrder = 2;
      group.add(shellMesh);

      const rings = [];
      const ringSpecs = data.isAnchor
        ? [
            { r: data.radius * 1.46, tube: 0.016, rx: 1.12, ry: 0.22, speed: 0.25, op: 0.62 },
            { r: data.radius * 1.72, tube: 0.011, rx: -0.68, ry: 0.85, speed: -0.18, op: 0.42 },
          ]
        : [
            { r: data.radius * 1.38, tube: 0.013, rx: 1.05 + idx * 0.19, ry: 0.32, speed: 0.28, op: 0.48 },
            { r: data.radius * 1.62, tube: 0.009, rx: -0.78, ry: idx * 0.38, speed: -0.2, op: 0.28 },
          ];

      ringSpecs.forEach((spec, ri) => {
        const arc = ri === 0 ? Math.PI * 2 : Math.PI * 1.55;
        const rGeo = new THREE.TorusGeometry(spec.r, spec.tube, 12, 96, arc);
        const rMat = new THREE.MeshBasicMaterial({
          color: ri === 0 ? accentColor : data.half === 1 ? '#fef3c7' : '#e0f2fe',
          transparent: true,
          opacity: spec.op,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const rMesh = new THREE.Mesh(rGeo, rMat);
        rMesh.rotation.set(spec.rx, spec.ry, 0);

        if (ri === 0) {
          const bead = new THREE.Mesh(
            new THREE.SphereGeometry(0.055, 16, 16),
            new THREE.MeshBasicMaterial({ color: '#ffffff' })
          );
          bead.position.set(spec.r, 0, 0);
          rMesh.add(bead);
        }

        group.add(rMesh);
        rings.push({ mesh: rMesh, speed: spec.speed, baseOpacity: spec.op, mat: rMat });
      });

      const pulseGeo = new THREE.RingGeometry(data.radius * 1.05, data.radius * 1.18, 64);
      const pulseMat = new THREE.MeshBasicMaterial({
        color: accentColor,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const pulseMesh = new THREE.Mesh(pulseGeo, pulseMat);
      group.add(pulseMesh);

      this.scene.add(group);
      this.nodeEntries.push({
        data,
        idx,
        group,
        basePos,
        sphereMesh,
        coreMat,
        shellMat,
        interior,
        rings,
        pulseMesh,
        pulseMat,
        pulseProgress: 1,
        currentScale: 1,
        targetScale: 1,
        phase: idx * 0.91,
      });
    });
  }

  buildEdges() {
    this.edgesData.forEach(([aIdx, bIdx], i) => {
      const a = this.nodesData[aIdx];
      const b = this.nodesData[bIdx];
      const p0 = new THREE.Vector3(...a.position);
      const p2 = new THREE.Vector3(...b.position);
      const mid = new THREE.Vector3().addVectors(p0, p2).multiplyScalar(0.5);
      const isBridge = a.half !== b.half;
      mid.y += isBridge ? 1.55 : 0.95;
      mid.z -= isBridge ? 0.9 : 0.35;

      const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2);
      const geo = new THREE.TubeGeometry(curve, 52, isBridge ? 0.028 : 0.022, 8, false);
      const mat = createEdgeFilamentMaterial(a.color, b.color, i * 0.17);
      const mesh = new THREE.Mesh(geo, mat);
      this.scene.add(mesh);
      this.edgeEntries.push({ aIdx, bIdx, isBridge, mesh, mat });
    });
  }

  buildLabels() {
    this.labelsContainer.innerHTML = '';

    // Two cleanly anchored hemisphere headers so the Half I / Half II split never collides with 3D labels
    const headers = [
      { side: 'left', text: 'PART I · EXPERTISE, BIAS & CREATIVITY', color: '#fbbf24' },
      { side: 'right', text: 'PART II · AI BIAS & PURE REASON', color: '#22d3ee' },
    ];
    this.halfBadges = headers.map((h) => {
      const el = document.createElement('div');
      el.className = `half-badge ${h.side}`;
      el.style.setProperty('--half-color', h.color);
      el.innerHTML = `<span class="hb-dot"></span><span>${h.text}</span>`;
      this.labelsContainer.appendChild(el);
      return { el };
    });

    this.labelElements = this.nodesData.map((data, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'spatial-label';
      btn.style.setProperty('--node-color', data.color);
      btn.innerHTML = `
        <span class="sl-num">${data.number}</span>
        <span class="sl-text">
          <span class="sl-title">${data.shortLabel}</span>
        </span>
      `;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.focusNode(idx);
        this.onSelectNode(idx);
      });
      btn.addEventListener('mouseenter', () => this.setHovered(idx));
      btn.addEventListener('mouseleave', () => {
        if (this.hoveredIndex === idx) this.setHovered(-1);
      });
      this.labelsContainer.appendChild(btn);
      return btn;
    });
  }

  bindEvents() {
    window.addEventListener('resize', this.handleResize);
    this.canvas.addEventListener('pointermove', this.handlePointerMove);
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    this.canvas.addEventListener('pointerup', this.handlePointerUp);
    this.controls.addEventListener('start', () => {
      this.flight.active = false;
    });
  }

  handleResize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(w, h);
  };

  buildPaperAsset() {
    const anchorMap = new Map(this.nodeEntries.map((e) => [e.data.id, e]));
    this.paperAsset = new ModularPaperDeck3D(this.scene, anchorMap);
    // Eagerly preload primary Owl deck so Node 06 pops instantaneously
    if (PAPER_DECKS['owl-subliminal']) {
      this.paperAsset.preloadDeck(PAPER_DECKS['owl-subliminal']);
    }
  }

  setPaperPage(pageIdx, dir = 1) {
    if (this.paperAsset) this.paperAsset.setPage(pageIdx, true, dir);
  }

  replayPaperInk() {
    if (this.paperAsset) this.paperAsset.replayInk();
  }

  handlePointerMove = (e) => {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointer, this.camera);
    const targets = this.nodeEntries.map((n) => n.sphereMesh);
    if (this.paperAsset && this.paperAsset.visible) targets.unshift(this.paperAsset.mesh);
    const hits = this.raycaster.intersectObjects(targets, false);
    if (hits.length > 0) {
      if (hits[0].object.userData.isPaper3D) {
        this.setHovered(-1);
        this.canvas.style.cursor = 'pointer';
      } else {
        this.setHovered(hits[0].object.userData.nodeIndex);
        this.canvas.style.cursor = 'pointer';
      }
    } else {
      this.setHovered(-1);
      this.canvas.style.cursor = 'grab';
    }
  };

  handlePointerDown = (e) => {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  handlePointerUp = (e) => {
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (Math.hypot(dx, dy) > 6) return;

    this.raycaster.setFromCamera(this.pointer, this.camera);
    if (this.paperAsset && this.paperAsset.visible) {
      const pHits = this.raycaster.intersectObject(this.paperAsset.mesh, false);
      if (pHits.length > 0) {
        this.onPaperClick();
        return;
      }
    }
    const meshes = this.nodeEntries.map((n) => n.sphereMesh);
    const hits = this.raycaster.intersectObjects(meshes, false);
    if (hits.length > 0) {
      const idx = hits[0].object.userData.nodeIndex;
      this.focusNode(idx);
      this.onSelectNode(idx);
    }
  };

  setHovered(idx) {
    if (this.hoveredIndex === idx) return;
    this.hoveredIndex = idx;
    this.labelElements.forEach((el, i) => el.classList.toggle('hovered', i === idx));
    this.onHoverNode(idx);
  }

  focusNode(idx) {
    const entry = this.nodeEntries[idx];
    if (!entry) return;
    this.activeIndex = idx;
    entry.pulseProgress = 0;

    const deck = PAPER_DECKS[entry.data.id] || null;
    if (this.paperAsset) {
      if (deck) {
        this.paperAsset.showDeck(entry.data.id, deck, 0);
      } else {
        this.paperAsset.hide();
      }
    }

    const nodePos = entry.group.position.clone();
    const hasDeck = !!deck;
    const radial = new THREE.Vector3(hasDeck ? 0.04 : nodePos.x * 0.14, hasDeck ? 0.04 : 0.18, 1.0).normalize();
    const dist = hasDeck ? 8.35 : entry.data.isAnchor ? 7.2 : 6.55;
    const camPos = nodePos.clone().addScaledVector(radial, dist);

    // Camera's true RIGHT vector = UP × radial; shifting lookTarget right frames sphere/paper on open LEFT
    const isNarrow = window.innerWidth < 900;
    const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), radial).normalize();
    const lookTarget = nodePos.clone();
    if (!isNarrow) {
      lookTarget.addScaledVector(right, hasDeck ? 2.15 : 2.05);
      if (hasDeck) lookTarget.y += 0.08;
    } else {
      lookTarget.y -= 0.85;
    }

    this.startFlight(camPos, lookTarget, 1.05, 1.25);

    this.focusLight.color.set(entry.data.color);
    this.focusLight.intensity = hasDeck ? 6 : 22;
    this.focusLight.position.copy(nodePos).add(new THREE.Vector3(-1.4, 2.0, 2.6));
    if (this.bloomPass) {
      this.bloomPass.strength = hasDeck ? 0.2 : 0.34;
    }
  }

  returnToOverview() {
    this.activeIndex = -1;
    if (this.paperAsset) this.paperAsset.hide();
    if (this.bloomPass) this.bloomPass.strength = 0.34;
    this.startFlight(OVERVIEW_CAM.clone(), OVERVIEW_TARGET.clone(), 1.1, 1.8);
    this.focusLight.intensity = 0;
  }

  setBloom(enabled) {
    this.bloomEnabled = enabled;
  }

  startFlight(toPos, toTarget, duration = 1.05, arcLift = 1.5) {
    this.flight.active = true;
    this.flight.startTime = this.clock.getElapsedTime();
    this.flight.duration = duration;
    this.flight.fromPos.copy(this.camera.position);
    this.flight.toPos.copy(toPos);
    this.flight.fromTarget.copy(this.controls.target);
    this.flight.toTarget.copy(toTarget);
    this.flight.arcLift = arcLift;
  }

  easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  updateLabels() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const proj = new THREE.Vector3();
    const panelFocused = this.activeIndex >= 0;

    // Hemisphere header badges (visible only in overview)
    this.halfBadges.forEach(({ el }) => {
      el.style.opacity = panelFocused ? '0' : '1';
    });

    this.nodeEntries.forEach((entry, idx) => {
      const el = this.labelElements[idx];
      if (!el) return;

      proj.copy(entry.group.position);
      proj.y += entry.data.radius * entry.currentScale + 0.52;
      proj.project(this.camera);

      const behind = proj.z > 1 || proj.z < -1;
      const sx = (proj.x * 0.5 + 0.5) * w;
      const sy = (-proj.y * 0.5 + 0.5) * h;
      const offscreen = sx < -80 || sx > w + 80 || sy < -60 || sy > h + 60;

      if (behind || offscreen || panelFocused) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
      } else {
        el.style.opacity = '1';
        el.style.pointerEvents = 'auto';
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
      }
    });
  }

  animate = () => {
    this.rafId = requestAnimationFrame(this.animate);
    const t = this.clock.getElapsedTime();
    const dt = Math.min(0.05, Math.max(0.001, t - this.prevTime));
    this.prevTime = t;

    if (this.backdrop) this.backdrop.material.uniforms.uTime.value = t;
    if (this.dividerMat) this.dividerMat.uniforms.uTime.value = t;
    if (this.dividerGroup) this.dividerGroup.visible = this.activeIndex < 0;
    if (this.dust && this.windMeta) {
      const posAttr = this.dust.geometry.attributes.position;
      const arr = posAttr.array;
      const { speeds, phases, baseY } = this.windMeta;
      for (let i = 0; i < speeds.length; i++) {
        const i3 = i * 3;
        // Subtle gentle "wind" drift from left to right wrapping seamlessly + soft vertical curl
        arr[i3] += dt * speeds[i] * 0.42;
        if (arr[i3] > 21) arr[i3] = -21;
        arr[i3 + 1] = baseY[i] + Math.sin(t * 0.36 * speeds[i] + phases[i]) * 0.48;
      }
      posAttr.needsUpdate = true;
      if (this.dustMat) this.dustMat.uniforms.uTime.value = t;
    }
    if (this.paperAsset) this.paperAsset.update(t, dt);

    if (this.flight.active) {
      const raw = (t - this.flight.startTime) / this.flight.duration;
      if (raw >= 1) {
        this.camera.position.copy(this.flight.toPos);
        this.controls.target.copy(this.flight.toTarget);
        this.flight.active = false;
      } else {
        const e = this.easeInOutCubic(Math.min(Math.max(raw, 0), 1));
        this.camera.position.lerpVectors(this.flight.fromPos, this.flight.toPos, e);
        this.camera.position.y += Math.sin(raw * Math.PI) * this.flight.arcLift;
        this.controls.target.lerpVectors(this.flight.fromTarget, this.flight.toTarget, e);
      }
    }

    this.nodeEntries.forEach((entry) => {
      const isSelected = entry.idx === this.activeIndex;
      const isHovered = entry.idx === this.hoveredIndex;

      entry.group.position.y = entry.basePos.y + Math.sin(t * 0.56 + entry.phase) * 0.11;
      entry.sphereMesh.rotation.y = t * (entry.data.isAnchor ? 0.11 : 0.14) + entry.phase;
      if (entry.interior) entry.interior.update(t);

      entry.targetScale = isSelected ? 1.14 : isHovered ? 1.09 : 1.0;
      entry.currentScale += (entry.targetScale - entry.currentScale) * 0.09;
      entry.group.scale.setScalar(entry.currentScale);

      entry.shellMat.uniforms.uTime.value = t;
      entry.shellMat.uniforms.uIntensity.value = isSelected ? 1.38 : isHovered ? 1.24 : this.activeIndex >= 0 ? 0.42 : 0.88;
      entry.coreMat.emissiveIntensity = isSelected ? 0.62 : isHovered ? 0.56 : this.activeIndex >= 0 ? 0.24 : entry.data.isAnchor ? 0.52 : 0.40;

      entry.rings.forEach((ring, ri) => {
        ring.mesh.rotation.z = t * ring.speed * (isSelected ? 1.6 : 1.0) + entry.phase * ri;
        ring.mat.opacity = isSelected ? ring.baseOpacity * 1.42 : isHovered ? ring.baseOpacity * 1.24 : this.activeIndex >= 0 ? ring.baseOpacity * 0.3 : ring.baseOpacity;
      });

      if (entry.pulseProgress < 1) {
        entry.pulseProgress = Math.min(1, entry.pulseProgress + 0.022);
        entry.pulseMesh.scale.setScalar(1 + entry.pulseProgress * 1.9);
        entry.pulseMesh.quaternion.copy(this.camera.quaternion);
        entry.pulseMat.opacity = (1 - entry.pulseProgress) * 0.72;
      } else {
        entry.pulseMat.opacity = 0;
      }
    });

    this.edgeEntries.forEach((edge) => {
      edge.mat.uniforms.uTime.value = t;
      const connected = this.activeIndex >= 0 && (edge.aIdx === this.activeIndex || edge.bIdx === this.activeIndex);
      const targetHl = this.activeIndex < 0 ? (edge.isBridge ? 0.68 : 0.5) : connected ? 1.0 : 0.08;
      edge.mat.uniforms.uHighlight.value += (targetHl - edge.mat.uniforms.uHighlight.value) * 0.08;
    });

    this.controls.update();
    this.updateLabels();

    if (this.bloomEnabled) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.canvas.removeEventListener('pointerup', this.handlePointerUp);
    this.controls.dispose();
    this.renderer.dispose();
  }
}
