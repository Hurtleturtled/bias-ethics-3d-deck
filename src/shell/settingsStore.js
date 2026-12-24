import { COLOR_PALETTES, getPaletteById } from './palettes.js';

export const STORAGE_KEY = 'bias_ethics_3d_settings_v3';

export const DEFAULT_SETTINGS = {
  // ── Version & Meta ──
  version: 'v3-hub', // 'v3-hub' | 'v2-solar' | 'v1-classic'
  headerEyebrow: 'TRUST IN AI',
  headerTitle: 'Trust in AI: Robustness, Bias & Ethics',

  // ── Color & Palette ──
  paletteId: 'solar-sapphire',
  useCustomColors: false,
  customHalf1: '#fbbf24',
  customHalf2: '#22d3ee',
  customBgHorizon: '#091b33',
  customBgZenith: '#030814',

  // ── Optics & Post-Processing ──
  bloomEnabled: true,
  bloomStrength: 0.24,
  bloomRadius: 0.50,
  bloomThreshold: 0.94,
  exposure: 1.12,
  fogDensity: 0.016,

  // ── Spheres, Textures & Atmosphere ──
  texturePreset: 'celestial-glass', // 'celestial-glass' | 'rocky-crust' | 'volcanic-basalt' | 'brushed-obsidian' | 'gilded-astrolabe' | 'frosted-quartz' | 'minimal-matte'
  sphereOpacity: 0.34,
  atmosphereIntensity: 0.92,
  shimmerIntensity: 0.12,
  interiorScale: 1.0,
  bumpScale: 0.036,
  envIntensity: 0.52,
  metalnessScale: 0.85,
  roughnessScale: 1.1,

  // ── Lighting ──
  keyLightIntensity: 1.85,
  hemiLightIntensity: 0.90,
  halfAmbientIntensity: 24,
  rimLightIntensity: 1.45,
  castShadowIntensity: 1.32,

  // ── Solar System Overview Motion ──
  solarOrbitsEnabled: true,
  orbitSpeed: 1.0,
  sphereSpinSpeed: 1.0,
  flySpeed: 1.0,
  cameraArcLift: 1.5,
  moonsEnabled: true,
  moonOpacity: 0.72,
  moonSpeed: 1.0,
  cometsEnabled: true,
  cometOpacity: 0.55,
  cometSpeed: 1.0,
  windSpeed: 1.0,
  starOpacity: 1.0,
  deckVisible: true,
  deckOpacity: 0.42,
  showHalfBadges: true,

  // ── 3D Paper Deck & Owl ──
  paperBobAmp: 0.016,
  paperBobSpeed: 0.38,
  pageTurnSpeed: 1.0,
  pageCurlDepth: 1.0,
  highlightSpeed: 1.0,
  paperOpacity: 0.995,
  paperShadows: true,
  owlEnabled: true,
  owlScale: 0.54,
  owlReadSpeed: 1.0,

  // ── Typography & Glass UI ──
  headingFont: 'Georgia',
  bodyFont: 'Space Grotesk',
  monoFont: 'JetBrains Mono',
  inkFont: 'Patrick Hand',
  headingScale: 1.0,
  bodyScale: 1.0,
  labelScale: 1.0,
  crayonFilterEnabled: false,
  crayonRoughness: 2.0,
  caTextEnabled: true,
  glassBlur: 28,
  glassOpacity: 0.84,
  glassThickness: 1.0,
};

export const LOOK_PRESETS = {
  balanced: {
    label: 'Balanced Lecture',
    patch: {
      bloomEnabled: true,
      bloomStrength: 0.34,
      bloomThreshold: 0.90,
      sphereOpacity: 0.34,
      atmosphereIntensity: 1.0,
      moonOpacity: 0.72,
      cometOpacity: 0.55,
      orbitSpeed: 1.0,
      glassOpacity: 0.84,
    },
  },
  cinema: {
    label: 'AAA Cinema',
    patch: {
      bloomEnabled: true,
      bloomStrength: 0.52,
      bloomRadius: 0.72,
      bloomThreshold: 0.78,
      exposure: 1.24,
      sphereOpacity: 0.28,
      atmosphereIntensity: 1.48,
      moonOpacity: 0.88,
      cometOpacity: 0.78,
      orbitSpeed: 1.25,
      starOpacity: 1.25,
      glassOpacity: 0.76,
    },
  },
  projector: {
    label: 'Crisp Projector',
    patch: {
      bloomEnabled: false,
      exposure: 1.22,
      sphereOpacity: 0.42,
      atmosphereIntensity: 0.75,
      moonOpacity: 0.48,
      cometOpacity: 0.35,
      orbitSpeed: 0.55,
      paperOpacity: 1.0,
      glassOpacity: 0.92,
      headingScale: 1.08,
      bodyScale: 1.08,
    },
  },
  calm: {
    label: 'Still / Minimal',
    patch: {
      bloomEnabled: true,
      bloomStrength: 0.22,
      solarOrbitsEnabled: false,
      moonsEnabled: false,
      cometsEnabled: false,
      windSpeed: 0.35,
      paperBobAmp: 0.004,
      sphereOpacity: 0.45,
      atmosphereIntensity: 0.7,
    },
  },
};

export class SettingsStore {
  constructor() {
    this.state = { ...DEFAULT_SETTINGS };
    this.listeners = new Set();
    this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          this.state = { ...DEFAULT_SETTINGS, ...parsed };
        }
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignore storage quota / sandbox errors
    }
  }

  get(key) {
    return key ? this.state[key] : this.state;
  }

  set(key, value, meta = {}) {
    if (this.state[key] === value) return;
    this.state[key] = value;
    this.save();
    this.emit([key], meta);
  }

  patch(obj, meta = {}) {
    const changed = [];
    for (const [k, v] of Object.entries(obj)) {
      if (this.state[k] !== v) {
        this.state[k] = v;
        changed.push(k);
      }
    }
    if (changed.length) {
      this.save();
      this.emit(changed, meta);
    }
  }

  reset() {
    const prevVersion = this.state.version;
    this.state = { ...DEFAULT_SETTINGS, version: prevVersion };
    this.save();
    this.emit(Object.keys(this.state), { reset: true });
  }

  exportJson() {
    return JSON.stringify(this.state, null, 2);
  }

  importJson(jsonStr) {
    const parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== 'object') throw new Error('Invalid settings JSON');
    this.patch({ ...DEFAULT_SETTINGS, ...parsed }, { imported: true });
  }

  getResolvedPalette() {
    const base = getPaletteById(this.state.paletteId);
    if (!this.state.useCustomColors) return base;
    return {
      ...base,
      bgHorizon: this.state.customBgHorizon || base.bgHorizon,
      bgZenith: this.state.customBgZenith || base.bgZenith,
      warmLight: this.state.customHalf1 || base.warmLight,
      coolLight: this.state.customHalf2 || base.coolLight,
      uiAccent: this.state.customHalf2 || base.uiAccent,
      half1: [this.state.customHalf1 || base.half1[0], this.state.customHalf1 || base.half1[1], base.half1[2], base.half1[3]],
      half2: [this.state.customHalf2 || base.half2[0], this.state.customHalf2 || base.half2[1], base.half2[2], base.half2[3]],
    };
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(changedKeys, meta) {
    for (const fn of this.listeners) {
      fn(this.state, changedKeys, meta);
    }
  }
}

export { COLOR_PALETTES };
