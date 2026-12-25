// ── Offline-Bundled Web Fonts (100% genuine, guaranteed available inside dist/index.html) ──
import '@fontsource/patrick-hand/latin-400.css';
import '@fontsource/comic-neue/latin-400.css';
import '@fontsource/comic-neue/latin-700.css';
import '@fontsource/shantell-sans/latin-600.css';
import '@fontsource/shantell-sans/latin-700.css';
import '@fontsource/space-grotesk/latin-400.css';
import '@fontsource/space-grotesk/latin-600.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import '@fontsource/chakra-petch/latin-600.css';
import '@fontsource/chakra-petch/latin-700.css';

import './styles.css';
import './shell/shell.css';
import './shell/banners.css';
import './intro/intro.css';

import { SettingsStore } from './shell/settingsStore.js';
import { SettingsMenu } from './shell/settingsMenu.js';
import { COURSE_LECTURES } from './shell/courseLectures.js';
import { LectureBannersMenu } from './shell/lectureBanners.js';
import { SpyVsSpyGame } from './intro/spyVsSpyGame.js';
import { createV3CourseHub } from './versions/v3CourseHub.js';
import { createV2SolarAAA } from './versions/v2SolarAAA.js';
import { createV1Classic } from './versions/v1Classic.js';
import { OwlOverlayAgent } from './owlAgent.js';
import { PresentationUI } from './ui.js';

/**
 * Registry of completely separate 3D lecture code versions hosted by this permanent Shell.
 */
const VERSION_REGISTRY = [
  {
    id: 'v3-hub',
    short: 'V3',
    label: 'V3 — Course Hub & Physics Banners (5 Lectures)',
    desc: 'Multi-lecture hub with chained woven-cloth physics banners, Spy vs. Spy ToM title-slide diorama, Bias & Ethics 8-node deck, and 3 additional lecture solar systems.',
    factory: createV3CourseHub,
  },
  {
    id: 'v2-solar',
    short: 'V2',
    label: 'V2 — AAA Solar System (Multi-Texture)',
    desc: 'Direct entry into the 8-node Bias & Ethics dual solar system with rocky/celestial PBR maps, PMREM reflections, astrolabe floor dial, moons & comets.',
    factory: createV2SolarAAA,
  },
  {
    id: 'v1-classic',
    short: 'V1',
    label: 'V1 — Classic Constellation',
    desc: 'Original static two-half spatial constellation with procedural canvas spheres and gentle ambient drift.',
    factory: createV1Classic,
  },
];

function cssFont(name, fallback) {
  if (!name) return fallback;
  if (name === 'system-ui' || name === 'ui-monospace' || name === 'serif' || name === 'sans-serif') return name;
  return `"${String(name).replace(/"/g, '')}"`;
}

function applyGlobalUiSettings(state, pal) {
  const root = document.documentElement;
  root.style.setProperty('--ui-accent', pal.coolLight || '#22d3ee');
  root.style.setProperty('--heading-font', cssFont(state.headingFont, 'Georgia'));
  root.style.setProperty('--body-font', cssFont(state.bodyFont, '"Space Grotesk"'));
  root.style.setProperty('--mono-font', cssFont(state.monoFont, '"JetBrains Mono"'));
  root.style.setProperty('--ink-font', cssFont(state.inkFont, '"Patrick Hand"'));
  root.style.setProperty('--heading-scale', String(state.headingScale ?? 1));
  root.style.setProperty('--body-scale', String(state.bodyScale ?? 1));
  root.style.setProperty('--label-scale', String(state.labelScale ?? 1));
  root.style.setProperty('--glass-blur', `${state.glassBlur ?? 28}px`);
  root.style.setProperty('--glass-alpha', String(state.glassOpacity ?? 0.84));
  root.style.setProperty('--glass-depth', String(state.glassThickness ?? 1));

  document.body.classList.toggle('crayon-off', state.crayonFilterEnabled === false);
  document.body.classList.toggle('ca-off', state.caTextEnabled === false);

  const displaceEl = document.getElementById('wax-crayon-displace');
  if (displaceEl) displaceEl.setAttribute('scale', String(state.crayonRoughness ?? 2.2));

  const eyebrowEl = document.querySelector('.brand-eyebrow');
  if (eyebrowEl && typeof state.headerEyebrow === 'string') eyebrowEl.textContent = state.headerEyebrow;
  const titleEl = document.querySelector('.brand-title');
  if (titleEl && typeof state.headerTitle === 'string') titleEl.textContent = state.headerTitle;

  const bloomBtn = document.getElementById('btn-bloom');
  if (bloomBtn) bloomBtn.classList.toggle('active', !!state.bloomEnabled);
}

function replaceFreshCanvas(oldId = 'spatial-canvas') {
  const existing = document.getElementById(oldId);
  if (!existing || !existing.parentNode) return existing;
  const fresh = existing.cloneNode(false);
  fresh.removeAttribute('width');
  fresh.removeAttribute('height');
  existing.parentNode.replaceChild(fresh, existing);
  return fresh;
}

function boot() {
  const owlCanvas = document.getElementById('owl-canvas');
  const labelsLayer = document.getElementById('node-labels-layer');
  const dockEl = document.getElementById('spatial-dock');
  const hintEl = document.getElementById('overview-hint');
  const panelEl = document.getElementById('node-panel');
  const fallback = document.getElementById('webgl-fallback');
  const btnSettings = document.getElementById('btn-settings');
  const btnLectures = document.getElementById('btn-lectures');
  const versionBadge = document.getElementById('version-badge');

  const store = new SettingsStore();
  let activeVersion = null;
  let activeLectureId = 'intro';
  let owlAgent = null;
  let ui = null;
  let settingsMenu = null;
  let bannersMenu = null;
  let introGame = null;

  try {
    owlAgent = new OwlOverlayAgent(
      owlCanvas,
      () => panelEl.getBoundingClientRect(),
      () => store.get()
    );
  } catch (err) {
    console.warn('Owl overlay WebGL unavailable.', err);
  }

  ui = new PresentationUI(null, owlAgent);

  // Chained Physics Lecture Banners overlay
  bannersMenu = new LectureBannersMenu(COURSE_LECTURES, {
    onSelectLecture: (lecId) => {
      activeLectureId = lecId;
      if (store.get('version') !== 'v3-hub') {
        store.set('version', 'v3-hub');
      }
      mountVersion('v3-hub', lecId);
    },
  });

  // Lecture 01 Title Slide: Isometric Spy vs. Spy Theory-of-Mind diorama over calm night sky
  introGame = new SpyVsSpyGame();

  function updateHeaderForLecture(versionEntry, lecId) {
    const titleEl = document.querySelector('.brand-title');
    if (versionEntry.id === 'v3-hub') {
      const lec = COURSE_LECTURES.find((l) => l.id === lecId);
      if (lec && titleEl) titleEl.textContent = `${lec.number} · ${lec.title}`;
    } else if (titleEl) {
      titleEl.textContent = 'Bias in AI Ethics & the Ethics of Bias in AI';
    }
  }

  function mountVersion(versionId, lecIdOverride = null) {
    const entry = VERSION_REGISTRY.find((v) => v.id === versionId) || VERSION_REGISTRY[0];
    const lecId = lecIdOverride || (entry.id === 'v3-hub' ? activeLectureId : 'bias-ethics');
    activeLectureId = lecId;
    bannersMenu.setActive(lecId);

    if (activeVersion) {
      try {
        activeVersion.dispose();
      } catch (err) {
        console.warn('Previous version dispose warning:', err);
      }
      activeVersion = null;
    }

    if (introGame) introGame.hide();
    document.body.classList.remove('spy-intro-active');
    if (owlAgent) owlAgent.exit();
    ui.closeToOverview();

    const canvas = replaceFreshCanvas('spatial-canvas');
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        fallback.hidden = false;
      });
    }

    labelsLayer.innerHTML = '';
    fallback.hidden = true;

    try {
      activeVersion = entry.factory({
        canvas,
        labelsContainer: labelsLayer,
        store,
        activeLectureId: lecId,
        onOpenBanners: () => bannersMenu.open(),
        callbacks: {
          onSelectNode: (idx) => ui && ui.openNode(idx, false),
          onPaperClick: () => ui && ui.flipPdfPage(1),
        },
      });
      ui.setSceneController(activeVersion.sceneController || null);
      if (ui.setLectureBundle) ui.setLectureBundle(activeVersion.bundle || null);
      activeVersion.applySettings(store.get());

      const isIntro = !!activeVersion.isIntroGame;
      const isStub = !!activeVersion.isStub;

      // Show Spy vs. Spy title-slide diorama cleanly over generic low-contrast night sky
      if (isIntro) {
        document.body.classList.add('spy-intro-active');
        canvas.style.display = 'none';
        labelsLayer.style.display = 'none';
        if (dockEl) dockEl.style.display = 'none';
        if (hintEl) hintEl.style.display = 'none';
        introGame.show();
      } else if (isStub) {
        canvas.style.display = '';
        labelsLayer.style.display = '';
        if (dockEl) dockEl.style.display = 'none';
        if (hintEl) hintEl.style.display = 'none';
      } else {
        canvas.style.display = '';
        labelsLayer.style.display = '';
        if (dockEl) dockEl.style.display = '';
        if (hintEl) hintEl.style.display = '';
      }

      if (versionBadge) {
        versionBadge.textContent = entry.short;
        versionBadge.title = entry.label;
      }
      updateHeaderForLecture(entry, lecId);
    } catch (err) {
      console.warn(`WebGL initialization failed for ${entry.id}; running in 2D mode.`, err);
      fallback.hidden = false;
    }
  }

  // Mount permanent multi-tab Settings Studio shell drawer
  settingsMenu = new SettingsMenu(store, VERSION_REGISTRY, {
    onSwitchVersion: (nextId) => {
      store.set('version', nextId);
      mountVersion(nextId, nextId === 'v3-hub' ? activeLectureId : 'bias-ethics');
      const short = VERSION_REGISTRY.find((v) => v.id === nextId)?.short || nextId;
      settingsMenu.flashToast(`Switched to ${short}`);
    },
  });

  store.subscribe((state) => {
    const pal = store.getResolvedPalette();
    applyGlobalUiSettings(state, pal);
    if (activeVersion) activeVersion.applySettings(state);
    if (owlAgent && state.owlEnabled === false) owlAgent.exit();
  });

  if (btnLectures) {
    btnLectures.addEventListener('click', () => {
      if (settingsMenu.isOpen) settingsMenu.close();
      bannersMenu.toggle();
    });
  }

  if (btnSettings) {
    btnSettings.addEventListener('click', () => {
      if (bannersMenu.isOpen) bannersMenu.close();
      settingsMenu.toggle();
      btnSettings.classList.toggle('active', settingsMenu.isOpen);
    });
  }
  const origClose = settingsMenu.close.bind(settingsMenu);
  settingsMenu.close = () => {
    origClose();
    if (btnSettings) btnSettings.classList.remove('active');
  };

  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
    if (e.key === 'g' || e.key === 'G') {
      if (settingsMenu.isOpen) settingsMenu.close();
      bannersMenu.toggle();
    } else if (e.key === 's' || e.key === 'S') {
      if (bannersMenu.isOpen) bannersMenu.close();
      settingsMenu.toggle();
      if (btnSettings) btnSettings.classList.toggle('active', settingsMenu.isOpen);
    } else if (e.key === 'Escape') {
      if (bannersMenu.isOpen) bannersMenu.close();
      else if (settingsMenu.isOpen) settingsMenu.close();
    }
  });

  const bloomBtn = document.getElementById('btn-bloom');
  if (bloomBtn) {
    bloomBtn.addEventListener('click', () => {
      store.set('bloomEnabled', bloomBtn.classList.contains('active'));
    });
  }

  applyGlobalUiSettings(store.get(), store.getResolvedPalette());
  mountVersion(store.get('version'));

  window.addEventListener('beforeunload', () => {
    if (activeVersion) activeVersion.dispose();
    if (introGame) introGame.hide();
    if (owlAgent) owlAgent.dispose();
  });
}

boot();
