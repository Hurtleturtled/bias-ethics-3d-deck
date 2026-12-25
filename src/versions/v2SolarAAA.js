import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { createFresnelShellMaterial, createEdgeFilamentMaterial } from '../shaders.js';
import { ModularPaperDeck3D } from '../paperDeck3D.js';
import { PAPER_DECKS } from '../paperDecks.js';
import { buildSphereInterior } from '../sphereThemes.js';
import { LECTURE_NODES, GRAPH_EDGES } from '../lectureData.js';
import {
  createCelestialEnvironment,
  createAAASphereTextures,
  createAstrolabeFloorTextures,
  createMoonTextures,
  createRingMetalBump,
  createCometTailMaterial,
} from './v2Textures.js';

const OVERVIEW_CAM = new THREE.Vector3(0.0, 4.4, 24.8);
const OVERVIEW_TARGET = new THREE.Vector3(0.0, -0.2, 0.0);

/**
 * Palette-reactive volumetric nebula dome shader.
 */
function createDynamicBackdropDome(pal) {
  const geo = new THREE.SphereGeometry(96, 56, 36);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uNadir: { value: new THREE.Color(pal.bgNadir) },
      uHorizon: { value: new THREE.Color(pal.bgHorizon) },
      uZenith: { value: new THREE.Color(pal.bgZenith) },
      uNebulaA: { value: new THREE.Color(pal.nebulaA) },
      uNebulaB: { value: new THREE.Color(pal.nebulaB) },
      uNebulaC: { value: new THREE.Color(pal.nebulaC) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uNadir;
      uniform vec3 uHorizon;
      uniform vec3 uZenith;
      uniform vec3 uNebulaA;
      uniform vec3 uNebulaB;
      uniform vec3 uNebulaC;
      varying vec3 vDir;

      // Lightweight smooth 3D trig nebula drift
      float neb(vec3 p) {
        return 0.5 + 0.5 * sin(p.x * 2.8 + uTime * 0.08) * cos(p.y * 3.4 - uTime * 0.06) * sin(p.z * 2.3 + p.x * 1.4);
      }

      void main() {
        float y = vDir.y * 0.5 + 0.5;
        vec3 col = y < 0.5
          ? mix(uNadir, uHorizon, smoothstep(0.08, 0.5, y))
          : mix(uHorizon, uZenith, smoothstep(0.5, 0.94, y));

        float lobeWarm = pow(max(0.0, dot(vDir, normalize(vec3(-0.72, 0.16, -0.62)))), 3.0);
        float lobeCool = pow(max(0.0, dot(vDir, normalize(vec3(0.72, 0.22, -0.60)))), 3.0);
        float lobeBand = pow(max(0.0, 1.0 - abs(vDir.y + 0.08) * 3.2), 2.2);
        float wisps = neb(vDir * 1.8) * 0.65 + neb(vDir * 3.6 + 1.3) * 0.35;

        col += uNebulaB * lobeWarm * (0.20 + wisps * 0.18);
        col += uNebulaA * lobeCool * (0.22 + wisps * 0.18);
        col += uNebulaC * lobeBand * wisps * 0.10;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
  });
  return new THREE.Mesh(geo, mat);
}

/**
 * Orbital parameters for the dual solar system (Half I left warm system, Half II right cool system).
 */
const ORBIT_DEFS = [
  // Half I (center [-5.6, 0.2, 0])
  { center: [-5.6, 0.2, 0], rx: 3.4, rz: 2.3, tiltX: 0.14, tiltZ: -0.06, yOff: 1.45, phase: 3.22, speed: 0.095 },
  { center: [-5.6, 0.2, 0], rx: 4.1, rz: 3.0, tiltX: -0.16, tiltZ: 0.08, yOff: 2.72, phase: 1.15, speed: 0.072 },
  { center: [-5.6, 0.2, 0], rx: 3.6, rz: 2.7, tiltX: 0.20, tiltZ: 0.04, yOff: -1.85, phase: 4.60, speed: 0.088 },
  { center: [-5.6, 0.2, 0], rx: 4.5, rz: 3.6, tiltX: -0.12, tiltZ: -0.05, yOff: 0.42, phase: 0.22, speed: 0.065 },
  // Half II (center [+5.6, 0.2, 0])
  { center: [5.6, 0.2, 0], rx: 3.4, rz: 2.5, tiltX: -0.15, tiltZ: 0.06, yOff: 1.55, phase: 3.42, speed: -0.082 },
  { center: [5.6, 0.2, 0], rx: 4.0, rz: 2.9, tiltX: 0.15, tiltZ: -0.07, yOff: 2.70, phase: 1.80, speed: -0.070 },
  { center: [5.6, 0.2, 0], rx: 4.5, rz: 3.3, tiltX: -0.18, tiltZ: -0.04, yOff: 0.18, phase: 5.98, speed: -0.062 },
  { center: [5.6, 0.2, 0], rx: 3.3, rz: 2.6, tiltX: 0.18, tiltZ: 0.06, yOff: -2.05, phase: 1.02, speed: -0.090 },
];

export class SolarSystemSceneAAA {
  constructor(canvas, labelsContainer, store, callbacks = {}) {
    this.canvas = canvas;
    this.labelsContainer = labelsContainer;
    this.store = store;
    const bundle = callbacks.bundle || null;
    this.nodesData = (bundle?.nodes || LECTURE_NODES).map((n) => ({ ...n }));
    this.edgesData = bundle?.edges || GRAPH_EDGES;
    this.paperDecks = bundle?.paperDecks || PAPER_DECKS;
    this.partLabels = bundle?.partLabels || [
      { side: 'left', text: 'PART I · EXPERTISE, BIAS & CREATIVITY' },
      { side: 'right', text: 'PART II · AI BIAS & PURE REASON' },
    ];
    this.onSelectNode = callbacks.onSelectNode || (() => {});
    this.onHoverNode = callbacks.onHoverNode || (() => {});
    this.onPaperClick = callbacks.onPaperClick || (() => {});

    this.nodeEntries = [];
    this.edgeEntries = [];
    this.labelElements = [];
    this.halfBadges = [];
    this.moons = [];
    this.comets = [];
    this.orbitTracks = [];
    this.activeIndex = -1;
    this.hoveredIndex = -1;
    this.orbitClock = 0;
    this.lastTexturePreset = store.get('texturePreset');
    this.lastPaletteId = store.get('paletteId');
    this.lastCustomSig = this.getCustomColorSig(store.get());

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2(-10, -10);
    this.pointerDownPos = { x: 0, y: 0 };

    this.flight = {
      active: false,
      startTime: 0,
      duration: 1.05,
      fromPos: new THREE.Vector3(),
      toPos: new THREE.Vector3(),
      fromTarget: new THREE.Vector3(),
      toTarget: new THREE.Vector3(),
      arcLift: 1.5,
    };

    this.clock = new THREE.Clock();
    this.prevTime = 0;
    this.init();
  }

  init() {
    const s = this.store.get();
    const pal = this.store.getResolvedPalette();

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = s.exposure;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(pal.fog, s.fogDensity);

    // Procedural IBL reflection environment (AAA glossy celestial surfaces!)
    this.envTex = createCelestialEnvironment(this.renderer);
    this.scene.environment = this.envTex;

    this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 200);
    this.camera.position.copy(OVERVIEW_CAM);

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.enablePan = false;
    this.controls.minDistance = 3.6;
    this.controls.maxDistance = 36;
    this.controls.target.copy(OVERVIEW_TARGET);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      s.bloomStrength,
      s.bloomRadius,
      s.bloomThreshold
    );
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    this.ringMetalBump = createRingMetalBump();

    this.setupLighting(pal, s);
    this.setupEnvironment(pal, s);
    this.buildDivider(pal);
    this.buildOrbitTracks(pal);
    this.buildNodes(pal, s);
    this.buildMoons(pal, s);
    this.buildComets(pal, s);
    this.buildPaperAsset();
    this.buildEdges(pal);
    this.buildLabels();
    this.bindEvents();

    this.animate();
  }

  setupLighting(pal, s) {
    this.hemiLight = new THREE.HemisphereLight('#d6eeff', '#162035', s.hemiLightIntensity);
    this.scene.add(this.hemiLight);

    this.warmHalfLight = new THREE.PointLight(pal.warmLight, s.halfAmbientIntensity, 30, 1.25);
    this.warmHalfLight.position.set(-7.5, 4.2, 7.5);
    this.scene.add(this.warmHalfLight);

    this.coolHalfLight = new THREE.PointLight(pal.coolLight, s.halfAmbientIntensity, 30, 1.25);
    this.coolHalfLight.position.set(7.5, 4.2, 7.5);
    this.scene.add(this.coolHalfLight);

    this.keyLight = new THREE.DirectionalLight('#fff4e0', s.keyLightIntensity);
    this.keyLight.position.set(4, 16, 14);
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(pal.coolLight, s.rimLightIntensity);
    this.rimLight.position.set(0, 6, -16);
    this.scene.add(this.rimLight);

    this.focusLight = new THREE.PointLight(pal.coolLight, 0, 16, 1.6);
    this.scene.add(this.focusLight);
  }

  setupEnvironment(pal, s) {
    this.backdrop = createDynamicBackdropDome(pal);
    this.scene.add(this.backdrop);

    // Multi-textured brushed titanium & engraved sapphire astrolabe floor dial
    this.floorTex = createAstrolabeFloorTextures(pal);
    const plateGeo = new THREE.CircleGeometry(14.5, 96);
    this.floorMat = new THREE.MeshStandardMaterial({
      map: this.floorTex.map,
      normalMap: this.floorTex.normalMap,
      normalScale: new THREE.Vector2(0.7, 0.7),
      transparent: true,
      opacity: s.deckOpacity ?? 0.42,
      roughness: 0.34,
      metalness: 0.72,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.deckGroup = new THREE.Group();
    this.deckGroup.position.set(0, -5.0, 0);
    this.deckGroup.rotation.x = -Math.PI / 2;
    this.deckGroup.add(new THREE.Mesh(plateGeo, this.floorMat));

    // Delicate glowing dual horizon arcs
    [5.6, 10.6, 13.8].forEach((r, i) => {
      const leftArc = new THREE.Mesh(
        new THREE.RingGeometry(r - 0.025, r + 0.025, 72, 1, Math.PI / 2, Math.PI),
        new THREE.MeshBasicMaterial({
          color: pal.warmLight,
          transparent: true,
          opacity: i === 1 ? 0.24 : 0.12,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      const rightArc = new THREE.Mesh(
        new THREE.RingGeometry(r - 0.025, r + 0.025, 72, 1, -Math.PI / 2, Math.PI),
        new THREE.MeshBasicMaterial({
          color: pal.coolLight,
          transparent: true,
          opacity: i === 1 ? 0.24 : 0.12,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      this.deckGroup.add(leftArc, rightArc);
    });
    this.scene.add(this.deckGroup);

    // Subtle binary solar-system central beacon cores (very delicate)
    this.sunCores = [];
    [
      { x: -5.6, color: pal.warmLight },
      { x: 5.6, color: pal.coolLight },
    ].forEach((b) => {
      const core = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 24, 18),
        new THREE.MeshBasicMaterial({ color: b.color, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      core.position.set(b.x, 0.2, 0);
      this.scene.add(core);
      this.sunCores.push(core);
    });

    // Depth-varied starfield & wind-borne particulates
    const count = 680;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const alphas = new Float32Array(count);
    const sizes = new Float32Array(count);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);
    const warmC = pal.half1.map((h) => new THREE.Color(h));
    const coolC = pal.half2.map((h) => new THREE.Color(h));

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 48;
      const y = (Math.random() - 0.5) * 24;
      const z = (Math.random() - 0.5) * 34 - 5;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const c = x < 0 ? warmC[i % warmC.length] : coolC[i % coolC.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      const depthNorm = THREE.MathUtils.clamp((z + 22) / 34, 0, 1);
      const glint = Math.random() > 0.87 ? 0.95 : Math.pow(Math.random(), 1.65) * 0.68;
      alphas[i] = 0.06 + glint * (0.32 + depthNorm * 0.68);
      sizes[i] = 0.7 + Math.random() * 2.5 + (glint > 0.82 ? 1.9 : 0);
      speeds[i] = 0.25 + Math.random() * 0.75;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    dustGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    dustGeo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
    dustGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    this.windMeta = { speeds, phases, baseY: new Float32Array(count) };
    for (let i = 0; i < count; i++) this.windMeta.baseY[i] = positions[i * 3 + 1];

    this.dustMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uOpacityScale: { value: s.starOpacity ?? 1.0 },
      },
      vertexShader: /* glsl */ `
        attribute vec3 color;
        attribute float aAlpha;
        attribute float aSize;
        uniform float uPixelRatio;
        uniform float uTime;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vColor = color;
          float twinkle = 0.82 + 0.18 * sin(uTime * 1.4 + position.x * 1.7 + position.y * 2.1);
          vAlpha = aAlpha * twinkle;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = clamp(aSize * uPixelRatio * (28.0 / max(4.0, -mv.z)), 1.0, 9.5);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uOpacityScale;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float soft = pow(1.0 - d * 2.0, 1.85);
          gl_FragColor = vec4(vColor, clamp(vAlpha * soft * uOpacityScale, 0.0, 1.0));
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.dust = new THREE.Points(dustGeo, this.dustMat);
    this.scene.add(this.dust);
  }

  buildDivider(pal) {
    const group = new THREE.Group();
    const planeGeo = new THREE.PlaneGeometry(0.055, 11.8);
    this.dividerMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uWarm: { value: new THREE.Color(pal.warmLight) },
        uCool: { value: new THREE.Color(pal.coolLight) },
        uMeridian: { value: new THREE.Color(pal.meridian) },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uWarm;
        uniform vec3 uCool;
        uniform vec3 uMeridian;
        varying vec2 vUv;
        void main() {
          float fadeY = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.75, vUv.y);
          float pulse = 0.65 + 0.35 * sin(vUv.y * 16.0 - uTime * 1.1);
          vec3 col = mix(uWarm, uCool, vUv.x);
          gl_FragColor = vec4(mix(col, uMeridian, 0.55), fadeY * 0.38 * pulse);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const lineMesh = new THREE.Mesh(planeGeo, this.dividerMat);
    lineMesh.position.set(0, 0.2, 0);
    group.add(lineMesh);
    this.dividerGroup = group;
    this.scene.add(group);
  }

  buildOrbitTracks(pal) {
    this.orbitTracksGroup = new THREE.Group();
    ORBIT_DEFS.forEach((od, idx) => {
      const pts = [];
      const segs = 72;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        pts.push(this.computeOrbitPoint(od, a));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const isWarm = idx < 4;
      const mat = new THREE.LineBasicMaterial({
        color: isWarm ? pal.warmLight : pal.coolLight,
        transparent: true,
        opacity: 0.14,
      });
      const line = new THREE.Line(geo, mat);
      this.orbitTracksGroup.add(line);
      this.orbitTracks.push({ line, mat, isWarm });
    });
    this.scene.add(this.orbitTracksGroup);
  }

  computeOrbitPoint(od, angle) {
    const x = Math.cos(angle) * od.rx;
    const z = Math.sin(angle) * od.rz;
    const y = od.yOff + Math.sin(angle) * od.rx * Math.sin(od.tiltX) + Math.cos(angle) * od.rz * Math.sin(od.tiltZ);
    return new THREE.Vector3(od.center[0] + x, od.center[1] + y, od.center[2] + z);
  }

  buildNodes(pal, s) {
    this.nodesData.forEach((data, idx) => {
      const colorArr = data.half === 1 ? pal.half1 : pal.half2;
      const nodeColorHex = colorArr[idx % colorArr.length];
      data.color = nodeColorHex;
      const accentColor = new THREE.Color(nodeColorHex);

      const group = new THREE.Group();
      const od = ORBIT_DEFS[idx];
      const basePos = this.computeOrbitPoint(od, od.phase);
      group.position.copy(basePos);

      const texSet = createAAASphereTextures(nodeColorHex, idx + 1, !!data.isAnchor, s.texturePreset);
      const coreGeo = new THREE.SphereGeometry(data.radius, 64, 48);
      const coreMat = new THREE.MeshPhysicalMaterial({
        map: texSet.map,
        normalMap: texSet.normalMap,
        normalScale: new THREE.Vector2(s.bumpScale * 22, s.bumpScale * 22),
        roughnessMap: texSet.roughnessMap,
        emissiveMap: texSet.emissiveMap,
        emissive: accentColor,
        emissiveIntensity: data.isAnchor ? 0.50 : 0.40,
        roughness: THREE.MathUtils.clamp(0.18 * (s.roughnessScale ?? 1.0), 0.05, 1.0),
        metalness: THREE.MathUtils.clamp(0.32 * (s.metalnessScale ?? 1.0), 0.0, 1.0),
        envMapIntensity: s.envIntensity ?? 0.85,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        reflectivity: 0.96,
        transparent: true,
        opacity: s.sphereOpacity ?? 0.34,
        depthWrite: false,
      });
      const sphereMesh = new THREE.Mesh(coreGeo, coreMat);
      sphereMesh.userData = { nodeIndex: idx };
      sphereMesh.receiveShadow = true;
      sphereMesh.renderOrder = 1;
      group.add(sphereMesh);

      const interior = buildSphereInterior(data.id, data.radius, nodeColorHex);
      group.add(interior.group);

      const shellGeo = new THREE.SphereGeometry(data.radius * 1.13, 48, 36);
      const shellMat = createFresnelShellMaterial(nodeColorHex);
      const shellMesh = new THREE.Mesh(shellGeo, shellMat);
      shellMesh.renderOrder = 2;
      group.add(shellMesh);

      // Textured metallic astrolabe rings (multi-material sheen + brushed metal bump!)
      const rings = [];
      const ringSpecs = data.isAnchor
        ? [
            { r: data.radius * 1.48, tube: 0.020, rx: 1.12, ry: 0.22, speed: 0.24, op: 0.72 },
            { r: data.radius * 1.74, tube: 0.012, rx: -0.68, ry: 0.85, speed: -0.18, op: 0.48 },
          ]
        : [
            { r: data.radius * 1.40, tube: 0.016, rx: 1.05 + idx * 0.19, ry: 0.32, speed: 0.26, op: 0.56 },
            { r: data.radius * 1.64, tube: 0.010, rx: -0.78, ry: idx * 0.38, speed: -0.20, op: 0.34 },
          ];

      ringSpecs.forEach((spec, ri) => {
        const arc = ri === 0 ? Math.PI * 2 : Math.PI * 1.55;
        const rGeo = new THREE.TorusGeometry(spec.r, spec.tube, 14, 96, arc);
        const rMat = new THREE.MeshStandardMaterial({
          color: ri === 0 ? accentColor : '#e2e8f0',
          emissive: accentColor,
          emissiveIntensity: ri === 0 ? 0.36 : 0.18,
          bumpMap: this.ringMetalBump,
          bumpScale: 0.025,
          metalness: 0.88,
          roughness: 0.22,
          transparent: true,
          opacity: spec.op,
          depthWrite: false,
        });
        const rMesh = new THREE.Mesh(rGeo, rMat);
        rMesh.rotation.set(spec.rx, spec.ry, 0);

        if (ri === 0) {
          const bead = new THREE.Mesh(
            new THREE.SphereGeometry(0.052, 16, 16),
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
        orbitDef: od,
        staticPos: new THREE.Vector3(...data.position),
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

  /**
   * Builds subtle cratered PBR mini-moons orbiting major worlds for solar-system life!
   */
  buildMoons(pal, s) {
    const moonDefs = [
      { hostIdx: 0, r: 0.13, dist: 2.05, speed: 0.55, tiltX: 0.42, phase: 0.3, tint: '#fde68a' },
      { hostIdx: 3, r: 0.095, dist: 1.85, speed: -0.68, tiltX: -0.35, phase: 2.1, tint: '#fed7aa' },
      { hostIdx: 4, r: 0.10, dist: 1.88, speed: 0.62, tiltX: 0.38, phase: 1.4, tint: '#a5f3fc' },
      { hostIdx: 5, r: 0.125, dist: 2.12, speed: -0.48, tiltX: -0.45, phase: 4.0, tint: '#bae6fd' },
      { hostIdx: 7, r: 0.14, dist: 2.15, speed: 0.52, tiltX: 0.30, phase: 5.2, tint: '#e0f2fe' },
    ];

    moonDefs.forEach((md, i) => {
      const host = this.nodeEntries[md.hostIdx];
      if (!host) return;
      const mTex = createMoonTextures(i + 1, md.tint);
      const mat = new THREE.MeshStandardMaterial({
        map: mTex.map,
        normalMap: mTex.normalMap,
        normalScale: new THREE.Vector2(1.4, 1.4),
        roughness: 0.82,
        metalness: 0.14,
        transparent: true,
        opacity: s.moonOpacity ?? 0.72,
      });
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(md.r, 24, 18), mat);
      const pivot = new THREE.Group();
      pivot.rotation.x = md.tiltX;
      pivot.add(mesh);
      host.group.add(pivot);
      this.moons.push({ ...md, mesh, mat, pivot });
    });
  }

  /**
   * Builds 3 subtle translucent icy comets sweeping lazily across the background sky.
   */
  buildComets(pal, s) {
    const cometDefs = [
      { rx: 22, ry: 9, rz: 14, cy: 2.5, cz: -10, tiltZ: 0.24, speed: 0.14, phase: 0.2, color: pal.coolLight },
      { rx: 19, ry: 7.5, rz: 11, cy: -1.8, cz: -12, tiltZ: -0.28, speed: 0.11, phase: 2.6, color: pal.warmLight },
      { rx: 25, ry: 11, rz: 16, cy: 0.6, cz: -15, tiltZ: 0.12, speed: 0.085, phase: 4.5, color: pal.meridian },
    ];

    cometDefs.forEach((cd) => {
      const group = new THREE.Group();
      const headMat = new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: (s.cometOpacity ?? 0.55) * 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), headMat);
      group.add(head);

      const comaMat = new THREE.MeshBasicMaterial({
        color: cd.color,
        transparent: true,
        opacity: (s.cometOpacity ?? 0.55) * 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const coma = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), comaMat);
      group.add(coma);

      const tailGeo = new THREE.PlaneGeometry(0.42, 4.8, 1, 1);
      tailGeo.translate(0, -2.4, 0);
      const tailMat = createCometTailMaterial(cd.color);
      tailMat.uniforms.uOpacity.value = s.cometOpacity ?? 0.55;
      const tail1 = new THREE.Mesh(tailGeo, tailMat);
      const tail2 = new THREE.Mesh(tailGeo, tailMat);
      tail2.rotation.y = Math.PI * 0.5;
      group.add(tail1, tail2);

      this.scene.add(group);
      this.comets.push({ ...cd, group, headMat, comaMat, tailMat, pos: new THREE.Vector3(), prev: new THREE.Vector3() });
    });
  }

  buildEdges() {
    this.edgesData.forEach(([aRef, bRef], i) => {
      const aIdx = typeof aRef === 'number' ? aRef : this.nodeEntries.findIndex((e) => e.data.id === aRef);
      const bIdx = typeof bRef === 'number' ? bRef : this.nodeEntries.findIndex((e) => e.data.id === bRef);
      const a = this.nodeEntries[aIdx];
      const b = this.nodeEntries[bIdx];
      if (!a || !b) return;
      const isBridge = a.data.half !== b.data.half;
      const mat = createEdgeFilamentMaterial(a.data.color, b.data.color, i * 0.17);
      const curve = this.makeEdgeCurve(a.group.position, b.group.position, isBridge);
      const pts = curve.getPoints(28);
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const uvs = new Float32Array(pts.length * 2);
      for (let k = 0; k < pts.length; k++) {
        uvs[k * 2] = k / (pts.length - 1);
        uvs[k * 2 + 1] = 0.5;
      }
      geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      const lineMat = new THREE.LineBasicMaterial({
        color: isBridge ? '#cbd5e1' : a.data.color,
        transparent: true,
        opacity: isBridge ? 0.34 : 0.24,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Line(geo, lineMat);
      this.scene.add(mesh);
      this.edgeEntries.push({ aIdx, bIdx, isBridge, mesh, lineMat, mat });
    });
  }

  makeEdgeCurve(p0, p2, isBridge) {
    const mid = new THREE.Vector3().addVectors(p0, p2).multiplyScalar(0.5);
    mid.y += isBridge ? 1.45 : 0.85;
    mid.z -= isBridge ? 0.85 : 0.32;
    return new THREE.QuadraticBezierCurve3(p0, mid, p2);
  }

  buildLabels() {
    this.labelsContainer.innerHTML = '';
    const pal = this.store.getResolvedPalette();
    const s = this.store.get();

    const headers = this.partLabels.map((h) => ({
      ...h,
      color: h.side === 'left' ? pal.warmLight : pal.coolLight,
    }));
    this.halfBadges = headers.map((h) => {
      const el = document.createElement('div');
      el.className = `half-badge ${h.side}`;
      el.style.setProperty('--half-color', h.color);
      el.style.display = s.showHalfBadges === false ? 'none' : '';
      el.innerHTML = `<span class="hb-dot"></span><span>${h.text}</span>`;
      this.labelsContainer.appendChild(el);
      return { el, side: h.side };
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

  buildPaperAsset() {
    const anchorMap = new Map(this.nodeEntries.map((e) => [e.data.id, e]));
    this.paperAsset = new ModularPaperDeck3D(this.scene, anchorMap, () => this.store.get());
    const preloadKey = this.paperDecks['owl-subliminal'] ? 'owl-subliminal' : Object.keys(this.paperDecks)[0];
    if (preloadKey && this.paperDecks[preloadKey]) {
      this.paperAsset.preloadDeck(this.paperDecks[preloadKey]);
    }
  }

  setPaperPage(pageIdx, dir = 1) {
    if (this.paperAsset) this.paperAsset.setPage(pageIdx, true, dir);
  }

  replayPaperInk() {
    if (this.paperAsset) this.paperAsset.replayInk();
  }

  showPaperCover(nodeId, paper) {
    if (!this.paperAsset) return;
    this.paperAsset.showVirtualCover(nodeId, paper);
    this.focusLight.intensity = 0;
    if (this.bloomPass) {
      this.bloomPass.strength = Math.min(this.store.get('bloomStrength'), 0.10);
    }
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

    const s = this.store.get();
    const deck = this.paperDecks[entry.data.id] || null;
    if (this.paperAsset) {
      if (deck) this.paperAsset.showDeck(entry.data.id, deck, 0);
      else this.paperAsset.hide();
    }

    const nodePos = entry.group.position.clone();
    const hasDeck = !!deck;
    const radial = new THREE.Vector3(hasDeck ? 0.04 : nodePos.x * 0.14, hasDeck ? 0.04 : 0.18, 1.0).normalize();
    const dist = hasDeck ? 8.35 : entry.data.isAnchor ? 7.2 : 6.55;
    const camPos = nodePos.clone().addScaledVector(radial, dist);

    const isNarrow = window.innerWidth < 900;
    const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), radial).normalize();
    const lookTarget = nodePos.clone();
    if (!isNarrow) {
      lookTarget.addScaledVector(right, hasDeck ? 2.15 : 2.05);
      if (hasDeck) lookTarget.y += 0.08;
    } else {
      lookTarget.y -= 0.85;
    }

    const dur = 1.05 / Math.max(0.3, s.flySpeed || 1.0);
    this.startFlight(camPos, lookTarget, dur, s.cameraArcLift ?? 1.5);

    this.focusLight.color.set(entry.data.color);
    this.focusLight.intensity = hasDeck ? 0 : 22;
    this.focusLight.position.copy(nodePos).add(new THREE.Vector3(-1.4, 2.0, 2.6));
    this.moons.forEach((m) => {
      m.pivot.visible = s.moonsEnabled !== false && !hasDeck;
    });
    this.comets.forEach((c) => {
      c.group.visible = s.cometsEnabled !== false && !hasDeck;
    });
    if (this.bloomPass) {
      this.bloomPass.strength = hasDeck ? Math.min(s.bloomStrength, 0.10) : s.bloomStrength;
    }
  }

  returnToOverview() {
    this.activeIndex = -1;
    const s = this.store.get();
    if (this.paperAsset) this.paperAsset.hide();
    this.moons.forEach((m) => {
      m.pivot.visible = s.moonsEnabled !== false;
    });
    this.comets.forEach((c) => {
      c.group.visible = s.cometsEnabled !== false;
    });
    if (this.bloomPass) this.bloomPass.strength = s.bloomStrength;
    const dur = 1.1 / Math.max(0.3, s.flySpeed || 1.0);
    this.startFlight(OVERVIEW_CAM.clone(), OVERVIEW_TARGET.clone(), dur, (s.cameraArcLift ?? 1.5) * 1.1);
    this.focusLight.intensity = 0;
  }

  setBloom(enabled) {
    this.store.set('bloomEnabled', enabled);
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

  getCustomColorSig(state) {
    return `${state.useCustomColors ? 1 : 0}|${state.customHalf1}|${state.customHalf2}|${state.customBgHorizon}|${state.customBgZenith}`;
  }

  /**
   * Live-applies every Settings Studio slider, texture suite, palette, and lighting control.
   */
  applySettings(state) {
    const pal = this.store.getResolvedPalette();
    this.renderer.toneMappingExposure = state.exposure;
    this.scene.fog.density = state.fogDensity;
    this.scene.fog.color.set(pal.fog);

    this.bloomPass.strength =
      this.activeIndex >= 0 && this.paperDecks[this.nodeEntries[this.activeIndex]?.data.id]
        ? Math.min(state.bloomStrength, 0.10)
        : state.bloomStrength;
    this.bloomPass.radius = state.bloomRadius;
    this.bloomPass.threshold = state.bloomThreshold;

    // Lighting rig
    this.keyLight.intensity = state.keyLightIntensity;
    this.hemiLight.intensity = state.hemiLightIntensity;
    this.warmHalfLight.intensity = state.halfAmbientIntensity;
    this.coolHalfLight.intensity = state.halfAmbientIntensity;
    this.warmHalfLight.color.set(pal.warmLight);
    this.coolHalfLight.color.set(pal.coolLight);
    this.rimLight.intensity = state.rimLightIntensity;
    this.rimLight.color.set(pal.coolLight);

    // Backdrop sky dome
    const bu = this.backdrop.material.uniforms;
    bu.uNadir.value.set(pal.bgNadir);
    bu.uHorizon.value.set(pal.bgHorizon);
    bu.uZenith.value.set(pal.bgZenith);
    bu.uNebulaA.value.set(pal.nebulaA);
    bu.uNebulaB.value.set(pal.nebulaB);
    bu.uNebulaC.value.set(pal.nebulaC);

    // Divider
    this.dividerMat.uniforms.uWarm.value.set(pal.warmLight);
    this.dividerMat.uniforms.uCool.value.set(pal.coolLight);
    this.dividerMat.uniforms.uMeridian.value.set(pal.meridian);

    // Deck & Orbit Tracks
    this.deckGroup.visible = state.deckVisible !== false;
    this.floorMat.opacity = state.deckOpacity ?? 0.42;
    this.orbitTracksGroup.visible = state.solarOrbitsEnabled !== false;
    this.orbitTracks.forEach((tr) => {
      tr.mat.color.set(tr.isWarm ? pal.warmLight : pal.coolLight);
    });

    // Stars
    this.dustMat.uniforms.uOpacityScale.value = state.starOpacity ?? 1.0;

    // Badges
    this.halfBadges.forEach((b) => {
      b.el.style.display = state.showHalfBadges === false ? 'none' : '';
      b.el.style.setProperty('--half-color', b.side === 'left' ? pal.warmLight : pal.coolLight);
    });

    // Moons & Comets (hide when a paper deck is open so nothing ever passes in front of a paper!)
    const hasActiveDeck = this.activeIndex >= 0 && !!this.paperDecks[this.nodeEntries[this.activeIndex]?.data.id];
    this.moons.forEach((m) => {
      m.pivot.visible = state.moonsEnabled !== false && !hasActiveDeck;
      m.mat.opacity = state.moonOpacity ?? 0.72;
    });
    this.comets.forEach((c) => {
      c.group.visible = state.cometsEnabled !== false && !hasActiveDeck;
      c.headMat.opacity = (state.cometOpacity ?? 0.55) * 0.9;
      c.comaMat.opacity = (state.cometOpacity ?? 0.55) * 0.42;
      c.tailMat.uniforms.uOpacity.value = state.cometOpacity ?? 0.55;
    });

    // Rebuild sphere multi-layer PBR textures only when texturePreset, paletteId, or custom hex colors actually change
    const customSig = this.getCustomColorSig(state);
    const needTexRebuild =
      state.texturePreset !== this.lastTexturePreset ||
      state.paletteId !== this.lastPaletteId ||
      customSig !== this.lastCustomSig;
    if (needTexRebuild) {
      this.lastTexturePreset = state.texturePreset;
      this.lastPaletteId = state.paletteId;
      this.lastCustomSig = customSig;
      this.nodeEntries.forEach((entry) => {
        const colors = entry.data.half === 1 ? pal.half1 : pal.half2;
        const hex = colors[entry.idx % colors.length];
        entry.data.color = hex;
        const texSet = createAAASphereTextures(hex, entry.idx + 1, !!entry.data.isAnchor, state.texturePreset);
        entry.coreMat.map = texSet.map;
        entry.coreMat.normalMap = texSet.normalMap;
        entry.coreMat.roughnessMap = texSet.roughnessMap;
        entry.coreMat.emissiveMap = texSet.emissiveMap;
        entry.coreMat.emissive.set(hex);
        entry.coreMat.needsUpdate = true;
        entry.shellMat.uniforms.uColor.value.set(hex);
        entry.rings.forEach((r, ri) => {
          r.mat.emissive.set(hex);
          if (ri === 0) r.mat.color.set(hex);
        });
        const lbl = this.labelElements[entry.idx];
        if (lbl) lbl.style.setProperty('--node-color', hex);
      });
      this.sunCores.forEach((sc, i) => sc.material.color.set(i === 0 ? pal.warmLight : pal.coolLight));
      const cometColors = [pal.coolLight, pal.warmLight, pal.meridian];
      this.comets.forEach((c, i) => {
        const hex = cometColors[i % cometColors.length];
        c.comaMat.color.set(hex);
        if (c.tailMat.uniforms?.uColor) c.tailMat.uniforms.uColor.value.set(hex);
      });
    }

    // Continuous sphere material, shimmer & interior object scale parameters
    const isRocky = state.texturePreset === 'rocky-crust' || state.texturePreset === 'volcanic-basalt';
    const normalMult = isRocky ? 24 : 9.5;
    const baseRough = isRocky ? 0.82 : 0.28;
    const baseMetal = isRocky ? 0.08 : 0.28;
    const intScale = state.interiorScale ?? 1.0;
    const shimmer = state.shimmerIntensity ?? 0.12;
    this.nodeEntries.forEach((entry) => {
      entry.coreMat.opacity = state.sphereOpacity;
      entry.coreMat.normalScale.set(state.bumpScale * normalMult, state.bumpScale * normalMult);
      entry.coreMat.envMapIntensity = isRocky ? Math.min(0.45, state.envIntensity ?? 0.52) : (state.envIntensity ?? 0.52);
      entry.coreMat.metalness = THREE.MathUtils.clamp(baseMetal * (state.metalnessScale ?? 0.85), 0.0, 1.0);
      entry.coreMat.roughness = THREE.MathUtils.clamp(baseRough * (state.roughnessScale ?? 1.1), 0.08, 1.0);
      entry.coreMat.clearcoat = isRocky ? 0.0 : 0.45;
      entry.coreMat.clearcoatRoughness = isRocky ? 0.9 : 0.22;
      if (entry.shellMat.uniforms.uShimmer) {
        entry.shellMat.uniforms.uShimmer.value = shimmer;
      }
      if (entry.interior && entry.interior.group) {
        entry.interior.group.scale.setScalar(intScale);
      }
    });
  }

  updateLabels() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const proj = new THREE.Vector3();
    const panelFocused = this.activeIndex >= 0;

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
    const s = this.store.get();

    // Pause orbital progression softly while inspecting a focused node paper
    if (s.solarOrbitsEnabled !== false && this.activeIndex < 0) {
      this.orbitClock += dt * (s.orbitSpeed ?? 1.0);
    }

    if (this.backdrop) this.backdrop.material.uniforms.uTime.value = t;
    if (this.dividerMat) this.dividerMat.uniforms.uTime.value = t;
    if (this.dividerGroup) this.dividerGroup.visible = this.activeIndex < 0;

    // Gentle wind-borne depth-varied star particulates
    if (this.dust && this.windMeta) {
      const posAttr = this.dust.geometry.attributes.position;
      const arr = posAttr.array;
      const { speeds, phases, baseY } = this.windMeta;
      const wSpeed = s.windSpeed ?? 1.0;
      for (let i = 0; i < speeds.length; i++) {
        const i3 = i * 3;
        arr[i3] += dt * speeds[i] * 0.42 * wSpeed;
        if (arr[i3] > 24) arr[i3] = -24;
        arr[i3 + 1] = baseY[i] + Math.sin(t * 0.36 * speeds[i] + phases[i]) * 0.5;
      }
      posAttr.needsUpdate = true;
      this.dustMat.uniforms.uTime.value = t;
    }

    if (this.paperAsset) this.paperAsset.update(t, dt);

    // Camera flight interpolation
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

    // Update orbiting spheres (planets)
    const spinSpeed = s.sphereSpinSpeed ?? 1.0;
    const atmoInt = s.atmosphereIntensity ?? 1.0;
    this.nodeEntries.forEach((entry) => {
      const isSelected = entry.idx === this.activeIndex;
      const isHovered = entry.idx === this.hoveredIndex;

      if (s.solarOrbitsEnabled !== false) {
        const angle = entry.orbitDef.phase + this.orbitClock * entry.orbitDef.speed;
        const p = this.computeOrbitPoint(entry.orbitDef, angle);
        if (isSelected) {
          entry.group.position.lerp(p, 0.02);
        } else {
          entry.group.position.lerp(p, 0.08);
        }
      } else {
        entry.group.position.lerp(entry.staticPos, 0.08);
        entry.group.position.y += Math.sin(t * 0.55 + entry.phase) * 0.002;
      }

      entry.sphereMesh.rotation.y = t * (entry.data.isAnchor ? 0.12 : 0.16) * spinSpeed + entry.phase;
      if (entry.interior) entry.interior.update(t * Math.max(0.1, spinSpeed));

      entry.targetScale = isSelected ? 1.14 : isHovered ? 1.09 : 1.0;
      entry.currentScale += (entry.targetScale - entry.currentScale) * 0.09;
      entry.group.scale.setScalar(entry.currentScale);

      const hasDeckActive = isSelected && !!(this.paperAsset && this.paperAsset.visible);
      entry.shellMat.uniforms.uTime.value = t;
      entry.shellMat.uniforms.uIntensity.value =
        (hasDeckActive ? 0.36 : isSelected ? 1.38 : isHovered ? 1.24 : this.activeIndex >= 0 ? 0.42 : 0.90) * atmoInt;
      entry.coreMat.emissiveIntensity = hasDeckActive ? 0.30 : isSelected ? 0.62 : isHovered ? 0.54 : this.activeIndex >= 0 ? 0.24 : entry.data.isAnchor ? 0.50 : 0.38;

      entry.rings.forEach((ring, ri) => {
        ring.mesh.rotation.z = t * ring.speed * spinSpeed * (isSelected ? 1.5 : 1.0) + entry.phase * ri;
        ring.mat.opacity = hasDeckActive ? ring.baseOpacity * 0.16 : isSelected ? ring.baseOpacity * 1.35 : isHovered ? ring.baseOpacity * 1.2 : this.activeIndex >= 0 ? ring.baseOpacity * 0.3 : ring.baseOpacity;
      });

      if (entry.pulseProgress < 1 && !hasDeckActive) {
        entry.pulseProgress = Math.min(1, entry.pulseProgress + 0.022);
        entry.pulseMesh.scale.setScalar(1 + entry.pulseProgress * 1.9);
        entry.pulseMesh.quaternion.copy(this.camera.quaternion);
        entry.pulseMat.opacity = (1 - entry.pulseProgress) * 0.72;
      } else {
        entry.pulseMat.opacity = 0;
      }
    });

    // Update cratered mini-moons around their host spheres
    if (s.moonsEnabled !== false) {
      const mSpeed = s.moonSpeed ?? 1.0;
      this.moons.forEach((m) => {
        const a = m.phase + t * m.speed * mSpeed;
        m.mesh.position.set(Math.cos(a) * m.dist, Math.sin(a * 0.7) * 0.12, Math.sin(a) * m.dist);
        m.mesh.rotation.y = a * 1.6;
      });
    }

    // Update sweeping deep-sky comets with glowing dual tails
    if (s.cometsEnabled !== false) {
      const cSpeed = s.cometSpeed ?? 1.0;
      const up = new THREE.Vector3(0, 1, 0);
      this.comets.forEach((c) => {
        const a = c.phase + t * c.speed * cSpeed;
        const aPrev = a - 0.06;
        c.pos.set(
          Math.cos(a) * c.rx,
          c.cy + Math.sin(a) * c.ry * Math.sin(c.tiltZ) + Math.cos(a) * 1.4,
          c.cz + Math.sin(a) * c.rz
        );
        c.prev.set(
          Math.cos(aPrev) * c.rx,
          c.cy + Math.sin(aPrev) * c.ry * Math.sin(c.tiltZ) + Math.cos(aPrev) * 1.4,
          c.cz + Math.sin(aPrev) * c.rz
        );
        c.group.position.copy(c.pos);
        const velDir = c.pos.clone().sub(c.prev).normalize();
        c.group.quaternion.setFromUnitVectors(up, velDir);
        c.tailMat.uniforms.uTime.value = t;
      });
    }

    // Update dynamic curved edge filaments connecting orbiting nodes
    this.edgeEntries.forEach((edge) => {
      const a = this.nodeEntries[edge.aIdx];
      const b = this.nodeEntries[edge.bIdx];
      const curve = this.makeEdgeCurve(a.group.position, b.group.position, edge.isBridge);
      const pts = curve.getPoints(28);
      const posAttr = edge.mesh.geometry.attributes.position;
      for (let k = 0; k < pts.length; k++) {
        posAttr.setXYZ(k, pts[k].x, pts[k].y, pts[k].z);
      }
      posAttr.needsUpdate = true;

      const connected = this.activeIndex >= 0 && (edge.aIdx === this.activeIndex || edge.bIdx === this.activeIndex);
      const targetOp = this.activeIndex < 0 ? (edge.isBridge ? 0.34 : 0.24) : connected ? 0.65 : 0.05;
      edge.lineMat.opacity += (targetOp - edge.lineMat.opacity) * 0.08;
    });

    this.controls.update();
    this.updateLabels();

    if (s.bloomEnabled) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.canvas.removeEventListener('pointerup', this.handlePointerUp);
    this.controls.dispose();
    if (this.envTex) this.envTex.dispose();
    this.renderer.dispose();
  }
}

export function createV2SolarAAA({ canvas, labelsContainer, store, callbacks }) {
  const sceneCtrl = new SolarSystemSceneAAA(canvas, labelsContainer, store, callbacks);
  sceneCtrl.applySettings(store.get());

  return {
    id: 'v2-solar',
    label: 'V2 — AAA Solar System (Multi-Texture)',
    sceneController: sceneCtrl,
    applySettings: (state) => sceneCtrl.applySettings(state),
    dispose: () => sceneCtrl.dispose(),
  };
}
