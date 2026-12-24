import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createAAASphereTextures, createCelestialEnvironment } from './v2Textures.js';
import { createFresnelShellMaterial } from '../shaders.js';

/**
 * Lightweight orbiting 4-node Three.js solar system for Lectures 03–05
 * (Sycophancy, Theory of Mind, and Model Convergence).
 */
export function createStubSolarSystem({ canvas, labelsContainer, lecture, store, onOpenBanners }) {
  const s = store.get();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = s.exposure;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#050c1a');
  scene.fog = new THREE.FogExp2('#050c1a', 0.015);
  const envTex = createCelestialEnvironment(renderer);
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 160);
  camera.position.set(0, 3.8, 16.5);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 5;
  controls.maxDistance = 28;

  scene.add(new THREE.HemisphereLight('#d6eeff', '#162035', 1.1));
  const key = new THREE.DirectionalLight('#fff4e0', 1.8);
  key.position.set(6, 12, 10);
  scene.add(key);

  // Subtle ambient starfield
  const starPos = new Float32Array(420 * 3);
  for (let i = 0; i < 420; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 48;
    starPos[i * 3 + 1] = (Math.random() - 0.5) * 26;
    starPos[i * 3 + 2] = (Math.random() - 0.5) * 34 - 6;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#dbeafe', size: 0.10, transparent: true, opacity: 0.72 })));

  // Glowing central star beacon representing the lecture theme
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 32, 24),
    new THREE.MeshBasicMaterial({ color: lecture.accent, transparent: true, opacity: 0.78 })
  );
  scene.add(core);
  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 24, 18),
    createFresnelShellMaterial(lecture.accent2 || lecture.accent)
  );
  scene.add(halo);

  // Stub info card overlay
  let cardEl = document.getElementById('stub-module-card');
  if (!cardEl) {
    cardEl = document.createElement('aside');
    cardEl.id = 'stub-module-card';
    cardEl.className = 'stub-module-card';
    document.body.appendChild(cardEl);
  }
  cardEl.hidden = true;

  labelsContainer.innerHTML = '';
  const nodes = [];
  const labelEls = [];
  const tracks = [];

  const openCard = (nd) => {
    cardEl.hidden = false;
    cardEl.innerHTML = `
      <span class="mono-tag subtle">LECTURE ${lecture.number} · MODULE ${nd.number}</span>
      <h3>${nd.label}</h3>
      <p>${nd.summary}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="mini-btn" id="stub-close-btn">Close</button>
        <button type="button" class="mini-btn" id="stub-hub-btn">All Lectures (G)</button>
      </div>
    `;
    cardEl.querySelector('#stub-close-btn').addEventListener('click', () => { cardEl.hidden = true; });
    cardEl.querySelector('#stub-hub-btn').addEventListener('click', () => { cardEl.hidden = true; onOpenBanners(); });
  };

  lecture.nodes.forEach((nd, i) => {
    const r = 3.6 + i * 1.65;
    const speed = 0.14 - i * 0.015;
    const phase = i * 1.58 + 0.5;

    // Orbit ring
    const pts = [];
    for (let k = 0; k <= 64; k++) {
      const a = (k / 64) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * 0.35 * (i % 2 === 0 ? 1 : -1), Math.sin(a) * r * 0.72));
    }
    const track = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: nd.color, transparent: true, opacity: 0.26 })
    );
    scene.add(track);
    tracks.push(track);

    const texSet = createAAASphereTextures(nd.color, i + 11, false, s.texturePreset || 'rocky-crust');
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.72, 40, 28),
      new THREE.MeshStandardMaterial({
        map: texSet.map,
        normalMap: texSet.normalMap,
        roughnessMap: texSet.roughnessMap,
        roughness: 0.72,
        metalness: 0.16,
      })
    );
    mesh.userData = { nodeData: nd };
    scene.add(mesh);
    nodes.push({ mesh, nd, r, speed, phase, idx: i });

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'spatial-label';
    btn.style.pointerEvents = 'auto';
    btn.style.setProperty('--node-color', nd.color);
    btn.innerHTML = `<span class="sl-num">${nd.number}</span><span class="sl-text"><span class="sl-title">${nd.label}</span></span>`;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openCard(nd);
    });
    labelsContainer.appendChild(btn);
    labelEls.push(btn);
  });

  // Also allow clicking directly on any 3D planet sphere in the stub solar system!
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const onCanvasClick = (e) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(nodes.map((n) => n.mesh), false);
    if (hits.length > 0 && hits[0].object.userData.nodeData) {
      openCard(hits[0].object.userData.nodeData);
    }
  };
  canvas.addEventListener('click', onCanvasClick);

  // Top-left module header pill
  const bannerTag = document.createElement('div');
  bannerTag.className = 'half-badge left';
  bannerTag.style.setProperty('--half-color', lecture.accent);
  bannerTag.innerHTML = `<span class="hb-dot"></span><span>LECTURE ${lecture.number} · ${lecture.title.toUpperCase()}</span>`;
  labelsContainer.appendChild(bannerTag);

  const onResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };
  window.addEventListener('resize', onResize);

  let rafId = null;
  const clock = new THREE.Clock();
  const proj = new THREE.Vector3();
  const animate = () => {
    rafId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    const cur = store.get();
    const orbSpd = cur.solarOrbitsEnabled === false ? 0 : (cur.orbitSpeed ?? 1.0);

    halo.material.uniforms.uTime.value = t;
    nodes.forEach((n) => {
      const a = n.phase + t * n.speed * orbSpd;
      n.mesh.position.set(Math.cos(a) * n.r, Math.sin(a) * 0.25 * (n.idx % 2 === 0 ? 1 : -1), Math.sin(a) * n.r * 0.78);
      n.mesh.rotation.y = t * 0.25;

      proj.copy(n.mesh.position);
      proj.y += 1.05;
      proj.project(camera);
      const sx = (proj.x * 0.5 + 0.5) * window.innerWidth;
      const sy = (-proj.y * 0.5 + 0.5) * window.innerHeight;
      const el = labelEls[n.idx];
      if (proj.z > 1 || proj.z < -1) el.style.opacity = '0';
      else {
        el.style.opacity = '1';
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
      }
    });

    controls.update();
    renderer.render(scene, camera);
  };
  animate();

  return {
    id: `stub-${lecture.id}`,
    label: lecture.title,
    sceneController: null,
    applySettings(next) {
      renderer.toneMappingExposure = next.exposure ?? 1.12;
      if (halo.material.uniforms.uShimmer) halo.material.uniforms.uShimmer.value = next.shimmerIntensity ?? 0.12;
    },
    dispose() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('click', onCanvasClick);
      controls.dispose();
      envTex.dispose();
      renderer.dispose();
      if (cardEl) cardEl.hidden = true;
    },
  };
}
