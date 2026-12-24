import { COLOR_PALETTES, LOOK_PRESETS } from './settingsStore.js';

/**
 * Multi-tab thick-glass Settings Studio Drawer.
 * Lives inside the permanent Shell so switching code versions never loses or destroys settings.
 */
export class SettingsMenu {
  constructor(store, versions, callbacks = {}) {
    this.store = store;
    this.versions = versions; // [{ id, label, desc }]
    this.onSwitchVersion = callbacks.onSwitchVersion || (() => {});
    this.activeTab = 'version';
    this.isOpen = false;
    this.inputs = new Map();

    this.buildDom();
    this.syncAllInputs();
    this.store.subscribe((state, keys) => {
      keys.forEach((k) => this.syncInput(k, state[k]));
    });
  }

  buildDom() {
    this.drawer = document.createElement('aside');
    this.drawer.id = 'settings-studio';
    this.drawer.className = 'settings-studio';
    this.drawer.hidden = true;
    this.drawer.setAttribute('aria-label', 'Presentation Settings Studio');

    const tabs = [
      { id: 'version', label: 'Version' },
      { id: 'color', label: 'Color' },
      { id: 'motion', label: 'Motion' },
      { id: 'lighting', label: 'Lighting' },
      { id: 'papers', label: 'Papers' },
      { id: 'type', label: 'Type & UI' },
    ];

    this.drawer.innerHTML = `
      <div class="ss-head">
        <div>
          <span class="mono-tag subtle">SHELL STUDIO · LIVE</span>
          <h3>Settings &amp; Versions</h3>
        </div>
        <div class="ss-head-actions">
          <button type="button" class="mini-btn" id="ss-reset-btn" title="Reset all settings to defaults">Reset</button>
          <button type="button" class="mini-btn close" id="ss-close-btn" title="Close settings (S)">✕</button>
        </div>
      </div>

      <div class="ss-tabs" role="tablist">
        ${tabs
          .map(
            (t) => `<button type="button" class="ss-tab ${t.id === this.activeTab ? 'active' : ''}" data-ss-tab="${t.id}" role="tab">${t.label}</button>`
          )
          .join('')}
      </div>

      <div class="ss-body">
        <div class="ss-pane active" data-ss-pane="version"></div>
        <div class="ss-pane" data-ss-pane="color"></div>
        <div class="ss-pane" data-ss-pane="motion"></div>
        <div class="ss-pane" data-ss-pane="lighting"></div>
        <div class="ss-pane" data-ss-pane="papers"></div>
        <div class="ss-pane" data-ss-pane="type"></div>
      </div>

      <div class="ss-foot">
        <button type="button" class="mini-btn" id="ss-export-btn">Export JSON</button>
        <label class="mini-btn link-btn" style="cursor:pointer">
          Import JSON
          <input type="file" id="ss-import-input" accept="application/json" hidden />
        </label>
        <span class="mono-tag subtle" id="ss-save-toast">Auto-saved</span>
      </div>
    `;

    document.body.appendChild(this.drawer);

    this.populateVersionTab();
    this.populateColorTab();
    this.populateMotionTab();
    this.populateLightingTab();
    this.populatePapersTab();
    this.populateTypeTab();

    // Events
    this.drawer.querySelector('#ss-close-btn').addEventListener('click', () => this.close());
    this.drawer.querySelector('#ss-reset-btn').addEventListener('click', () => {
      this.store.reset();
      this.flashToast('Defaults restored');
    });

    this.drawer.querySelectorAll('.ss-tab').forEach((btn) => {
      btn.addEventListener('click', () => this.switchTab(btn.dataset.ssTab));
    });

    this.drawer.querySelector('#ss-export-btn').addEventListener('click', () => {
      const blob = new Blob([this.store.exportJson()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'trust-in-ai-3d-settings.json';
      a.click();
      URL.revokeObjectURL(url);
      this.flashToast('Exported JSON');
    });

    this.drawer.querySelector('#ss-import-input').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const prevVersion = this.store.get('version');
        this.store.importJson(text);
        if (this.store.get('version') !== prevVersion) {
          this.onSwitchVersion(this.store.get('version'));
        }
        this.flashToast('Imported!');
      } catch {
        this.flashToast('Invalid JSON');
      }
      e.target.value = '';
    });
  }

  /* ── Control Builders ── */
  slider(key, label, min, max, step, fmt = (v) => String(v)) {
    const row = document.createElement('div');
    row.className = 'ss-row';
    row.innerHTML = `
      <div class="ss-row-head">
        <label for="ss-${key}">${label}</label>
        <span class="ss-val" id="ss-val-${key}"></span>
      </div>
      <input id="ss-${key}" type="range" min="${min}" max="${max}" step="${step}" class="ss-range" />
    `;
    const input = row.querySelector('input');
    const valEl = row.querySelector('.ss-val');
    input.addEventListener('input', () => {
      const v = Number(input.value);
      valEl.textContent = fmt(v);
      this.store.set(key, v);
      this.flashToast('Saved');
    });
    this.inputs.set(key, { type: 'range', input, valEl, fmt });
    return row;
  }

  checkbox(key, label, desc = '') {
    const row = document.createElement('label');
    row.className = 'ss-check';
    row.innerHTML = `
      <input id="ss-${key}" type="checkbox" />
      <span class="ss-check-copy">
        <strong>${label}</strong>
        ${desc ? `<span>${desc}</span>` : ''}
      </span>
    `;
    const input = row.querySelector('input');
    input.addEventListener('change', () => {
      this.store.set(key, input.checked);
      this.flashToast('Saved');
    });
    this.inputs.set(key, { type: 'checkbox', input });
    return row;
  }

  select(key, label, options, onPick = null) {
    const row = document.createElement('div');
    row.className = 'ss-field';
    row.innerHTML = `
      <label for="ss-${key}">${label}</label>
      <select id="ss-${key}" class="ss-select">
        ${options.map((o) => `<option value="${o.value}">${o.label}</option>`).join('')}
      </select>
    `;
    const input = row.querySelector('select');
    input.addEventListener('change', () => {
      const val = input.value;
      this.store.set(key, val);
      if (onPick) onPick(val);
      this.flashToast('Saved');
    });
    this.inputs.set(key, { type: 'select', input });
    return row;
  }

  textbox(key, label, placeholder = '') {
    const row = document.createElement('div');
    row.className = 'ss-field';
    row.innerHTML = `
      <label for="ss-${key}">${label}</label>
      <input id="ss-${key}" type="text" class="ss-text" placeholder="${placeholder}" />
    `;
    const input = row.querySelector('input');
    input.addEventListener('input', () => {
      this.store.set(key, input.value);
      this.flashToast('Saved');
    });
    this.inputs.set(key, { type: 'text', input });
    return row;
  }

  colorInput(key, label) {
    const row = document.createElement('div');
    row.className = 'ss-color-row';
    row.innerHTML = `
      <label for="ss-${key}">${label}</label>
      <div class="ss-color-pair">
        <input id="ss-${key}" type="color" class="ss-color-swatch" />
        <input id="ss-${key}-hex" type="text" class="ss-hex" maxlength="7" />
      </div>
    `;
    const input = row.querySelector('input[type="color"]');
    const hex = row.querySelector('input[type="text"]');
    input.addEventListener('input', () => {
      hex.value = input.value;
      this.store.set(key, input.value);
    });
    hex.addEventListener('change', () => {
      if (/^#[0-9a-fA-F]{6}$/.test(hex.value.trim())) {
        input.value = hex.value.trim();
        this.store.set(key, hex.value.trim());
      } else {
        hex.value = input.value;
      }
    });
    this.inputs.set(key, { type: 'color', input, hex });
    return row;
  }

  groupTitle(text) {
    const el = document.createElement('div');
    el.className = 'ss-group-title';
    el.textContent = text;
    return el;
  }

  /* ── Tabs ── */
  populateVersionTab() {
    const pane = this.drawer.querySelector('[data-ss-pane="version"]');
    pane.appendChild(this.groupTitle('Code Version Selector'));

    const verSelect = this.select(
      'version',
      'Active presentation engine',
      this.versions.map((v) => ({ value: v.id, label: v.label })),
      (id) => this.onSwitchVersion(id)
    );
    pane.appendChild(verSelect);

    this.versionDescEl = document.createElement('p');
    this.versionDescEl.className = 'ss-note';
    pane.appendChild(this.versionDescEl);
    this.updateVersionDesc();

    pane.appendChild(this.groupTitle('One-Click Look Presets'));
    const presetGrid = document.createElement('div');
    presetGrid.className = 'ss-preset-grid';
    Object.entries(LOOK_PRESETS).forEach(([id, preset]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ss-preset-btn';
      btn.textContent = preset.label;
      btn.addEventListener('click', () => {
        this.store.patch(preset.patch);
        this.flashToast(`${preset.label}`);
      });
      presetGrid.appendChild(btn);
    });
    pane.appendChild(presetGrid);

    pane.appendChild(this.groupTitle('Shell Architecture'));
    const info = document.createElement('p');
    info.className = 'ss-note';
    info.textContent =
      'Each version lives in its own isolated module under src/versions/. Switching versions cleanly disposes the active WebGL scene and boots the selected module while preserving all settings.';
    pane.appendChild(info);
  }

  populateColorTab() {
    const pane = this.drawer.querySelector('[data-ss-pane="color"]');
    pane.appendChild(this.groupTitle('Complementary Color Palettes'));

    const grid = document.createElement('div');
    grid.className = 'ss-palette-grid';
    this.paletteButtons = new Map();

    COLOR_PALETTES.forEach((pal) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ss-pal-card';
      btn.dataset.palId = pal.id;
      btn.innerHTML = `
        <span class="ss-pal-swatches">
          <i style="background:${pal.bgHorizon}"></i>
          <i style="background:${pal.half1[1]}"></i>
          <i style="background:${pal.half1[3]}"></i>
          <i style="background:${pal.half2[0]}"></i>
          <i style="background:${pal.half2[2]}"></i>
        </span>
        <strong>${pal.name}</strong>
        <span>${pal.desc}</span>
      `;
      btn.addEventListener('click', () => {
        this.store.patch({ paletteId: pal.id, useCustomColors: false });
        this.flashToast(pal.name);
      });
      grid.appendChild(btn);
      this.paletteButtons.set(pal.id, btn);
    });
    pane.appendChild(grid);

    pane.appendChild(this.groupTitle('Custom Color Overrides'));
    pane.appendChild(this.checkbox('useCustomColors', 'Override palette with custom hex colors'));
    pane.appendChild(this.colorInput('customHalf1', 'Part I Accent'));
    pane.appendChild(this.colorInput('customHalf2', 'Part II Accent'));
    pane.appendChild(this.colorInput('customBgHorizon', 'Sky Horizon'));
    pane.appendChild(this.colorInput('customBgZenith', 'Sky Zenith'));
  }

  populateMotionTab() {
    const pane = this.drawer.querySelector('[data-ss-pane="motion"]');
    pane.appendChild(this.groupTitle('Solar System Overview (V2)'));
    pane.appendChild(this.checkbox('solarOrbitsEnabled', 'Solar System Orbits', 'Nodes glide gently along inclined binary orbits'));
    pane.appendChild(this.slider('orbitSpeed', 'Orbit Speed', 0, 3, 0.05, (v) => `${v.toFixed(2)}×`));
    pane.appendChild(this.slider('sphereSpinSpeed', 'Sphere Spin Speed', 0, 3, 0.05, (v) => `${v.toFixed(2)}×`));
    pane.appendChild(this.slider('flySpeed', 'Fly-Through Camera Speed', 0.35, 3.0, 0.05, (v) => `${v.toFixed(2)}×`));
    pane.appendChild(this.slider('cameraArcLift', 'Fly-Through Arc Lift', 0, 4.0, 0.1, (v) => v.toFixed(1)));

    pane.appendChild(this.groupTitle('Moons & Comets'));
    pane.appendChild(this.checkbox('moonsEnabled', 'Orbiting Mini-Moons'));
    pane.appendChild(this.slider('moonOpacity', 'Moon Opacity', 0.05, 1, 0.02, (v) => `${Math.round(v * 100)}%`));
    pane.appendChild(this.slider('moonSpeed', 'Moon Orbit Speed', 0, 3, 0.05, (v) => `${v.toFixed(2)}×`));
    pane.appendChild(this.checkbox('cometsEnabled', 'Deep-Sky Comets'));
    pane.appendChild(this.slider('cometOpacity', 'Comet Opacity', 0.05, 1, 0.02, (v) => `${Math.round(v * 100)}%`));
    pane.appendChild(this.slider('cometSpeed', 'Comet Speed', 0.1, 3, 0.05, (v) => `${v.toFixed(2)}×`));

    pane.appendChild(this.groupTitle('Atmosphere & Grid'));
    pane.appendChild(this.slider('windSpeed', 'Particulate Wind Drift', 0, 3, 0.05, (v) => `${v.toFixed(2)}×`));
    pane.appendChild(this.slider('starOpacity', 'Starfield Brightness', 0, 1.8, 0.05, (v) => `${Math.round(v * 100)}%`));
    pane.appendChild(this.checkbox('deckVisible', 'Astrolabe Orbital Floor Deck'));
    pane.appendChild(this.slider('deckOpacity', 'Floor Deck Opacity', 0, 1, 0.02, (v) => `${Math.round(v * 100)}%`));
    pane.appendChild(this.checkbox('showHalfBadges', 'Show Part I / Part II Corner Badges'));
  }

  populateLightingTab() {
    const pane = this.drawer.querySelector('[data-ss-pane="lighting"]');
    pane.appendChild(this.groupTitle('Post-Processing & Bloom'));
    pane.appendChild(this.checkbox('bloomEnabled', 'Enable Optical Bloom'));
    pane.appendChild(this.slider('bloomStrength', 'Bloom Magnitude', 0, 1.4, 0.02, (v) => v.toFixed(2)));
    pane.appendChild(this.slider('bloomRadius', 'Bloom Radius', 0, 1.2, 0.02, (v) => v.toFixed(2)));
    pane.appendChild(this.slider('bloomThreshold', 'Bloom Threshold', 0.25, 1.25, 0.02, (v) => v.toFixed(2)));
    pane.appendChild(this.slider('exposure', 'Tone-Mapping Exposure', 0.5, 2.0, 0.02, (v) => v.toFixed(2)));
    pane.appendChild(this.slider('fogDensity', 'Atmospheric Fog', 0, 0.045, 0.001, (v) => v.toFixed(3)));

    pane.appendChild(this.groupTitle('Surface Textures & PBR Materials (V2)'));
    pane.appendChild(
      this.select('texturePreset', 'Material / Texture Suite', [
        { value: 'celestial-glass', label: 'Celestial Glass (Faceted Cuts)' },
        { value: 'rocky-crust', label: 'Rocky Planet Crust (Rough Stone)' },
        { value: 'volcanic-basalt', label: 'Volcanic Basalt & Mineral Veins' },
        { value: 'brushed-obsidian', label: 'Brushed Obsidian & Specular' },
        { value: 'gilded-astrolabe', label: 'Gilded Astrolabe (Etched Metal)' },
        { value: 'frosted-quartz', label: 'Frosted Quartz Crystal' },
        { value: 'minimal-matte', label: 'Minimal Matte Architectural' },
      ])
    );
    pane.appendChild(this.slider('sphereOpacity', 'Sphere Shell Opacity', 0.08, 1.0, 0.02, (v) => `${Math.round(v * 100)}%`));
    pane.appendChild(this.slider('interiorScale', 'Interior Object Scale', 0.4, 1.6, 0.02, (v) => `${v.toFixed(2)}×`));
    pane.appendChild(this.slider('atmosphereIntensity', 'Atmosphere Rim Glow', 0, 2.4, 0.05, (v) => v.toFixed(2)));
    pane.appendChild(this.slider('shimmerIntensity', 'Sphere Shimmer / Flicker', 0, 1.0, 0.02, (v) => v.toFixed(2)));
    pane.appendChild(this.slider('bumpScale', 'Surface Bump / Normal Depth', 0, 0.14, 0.004, (v) => v.toFixed(3)));
    pane.appendChild(this.slider('envIntensity', 'IBL Reflection Intensity', 0, 2.0, 0.05, (v) => v.toFixed(2)));
    pane.appendChild(this.slider('metalnessScale', 'Metalness Multiplier', 0, 2.0, 0.05, (v) => `${v.toFixed(2)}×`));
    pane.appendChild(this.slider('roughnessScale', 'Roughness Multiplier', 0.3, 2.0, 0.05, (v) => `${v.toFixed(2)}×`));

    pane.appendChild(this.groupTitle('Scene Lighting Rig'));
    pane.appendChild(this.slider('keyLightIntensity', 'Key Light', 0, 4.0, 0.05, (v) => v.toFixed(2)));
    pane.appendChild(this.slider('hemiLightIntensity', 'Hemisphere Fill', 0, 2.5, 0.05, (v) => v.toFixed(2)));
    pane.appendChild(this.slider('halfAmbientIntensity', 'Part I / II Ambient Wash', 0, 50, 1, (v) => `${v}`));
    pane.appendChild(this.slider('rimLightIntensity', 'Back Rim Light', 0, 3.5, 0.05, (v) => v.toFixed(2)));
    pane.appendChild(this.slider('castShadowIntensity', 'Paper Cast Shadow Light', 0, 2.6, 0.05, (v) => v.toFixed(2)));
  }

  populatePapersTab() {
    const pane = this.drawer.querySelector('[data-ss-pane="papers"]');
    pane.appendChild(this.groupTitle('Floating 3D Academic Papers'));
    pane.appendChild(this.slider('paperOpacity', 'Paper Opacity', 0.6, 1.0, 0.01, (v) => `${Math.round(v * 100)}%`));
    pane.appendChild(this.slider('paperBobAmp', 'Vertical Bob Amplitude', 0, 0.08, 0.002, (v) => v.toFixed(3)));
    pane.appendChild(this.slider('paperBobSpeed', 'Vertical Bob Speed', 0, 2.2, 0.04, (v) => `${v.toFixed(2)}×`));
    pane.appendChild(this.slider('pageTurnSpeed', 'Page-Turn Curl Speed', 0.35, 2.5, 0.05, (v) => `${v.toFixed(2)}×`));
    pane.appendChild(this.slider('pageCurlDepth', 'Page Curl Flex Depth', 0, 1.8, 0.05, (v) => `${v.toFixed(2)}×`));
    pane.appendChild(this.slider('highlightSpeed', 'Highlight / Underline Speed', 0.3, 3.0, 0.05, (v) => `${v.toFixed(2)}×`));
    pane.appendChild(this.checkbox('paperShadows', 'Cast Soft Shadow onto Sphere'));

    pane.appendChild(this.groupTitle('Perched 3D Owl (Node 06)'));
    pane.appendChild(this.checkbox('owlEnabled', 'Enable 3D Owl Overlay'));
    pane.appendChild(this.slider('owlScale', 'Owl Scale', 0.35, 0.80, 0.01, (v) => v.toFixed(2)));
    pane.appendChild(this.slider('owlReadSpeed', 'Owl Reading / Gaze Speed', 0.35, 2.5, 0.05, (v) => `${v.toFixed(2)}×`));
  }

  populateTypeTab() {
    const pane = this.drawer.querySelector('[data-ss-pane="type"]');
    pane.appendChild(this.groupTitle('Font Families (All Bundled Offline)'));
    pane.appendChild(
      this.select('headingFont', 'Panel Heading Font', [
        { value: 'Georgia', label: 'Georgia (Classic Serif · Default)' },
        { value: 'Shantell Sans', label: 'Shantell Sans (Wax Crayon)' },
        { value: 'Space Grotesk', label: 'Space Grotesk (Geometric)' },
        { value: 'Patrick Hand', label: 'Patrick Hand (Marker)' },
        { value: 'Comic Neue', label: 'Comic Neue (Rounded)' },
      ])
    );
    pane.appendChild(
      this.select('bodyFont', 'Body Text Font', [
        { value: 'Space Grotesk', label: 'Space Grotesk (Modern)' },
        { value: 'Georgia', label: 'Georgia (Serif)' },
        { value: 'Comic Neue', label: 'Comic Neue (Friendly)' },
        { value: 'Patrick Hand', label: 'Patrick Hand (Marker)' },
      ])
    );
    pane.appendChild(
      this.select('inkFont', 'Paper Margin & Tag Ink Font', [
        { value: 'Patrick Hand', label: 'Patrick Hand (Readable Ink)' },
        { value: 'Comic Neue', label: 'Comic Neue (Clean Comic)' },
        { value: 'Shantell Sans', label: 'Shantell Sans (Wax Crayon)' },
      ])
    );
    pane.appendChild(
      this.select('monoFont', 'Metadata / Monospace Font', [
        { value: 'JetBrains Mono', label: 'JetBrains Mono' },
        { value: 'ui-monospace', label: 'System Monospace' },
      ])
    );

    pane.appendChild(this.groupTitle('Sizes & Wax-Crayon VFX'));
    pane.appendChild(this.slider('headingScale', 'Heading Size Scale', 0.72, 1.4, 0.02, (v) => `${Math.round(v * 100)}%`));
    pane.appendChild(this.slider('bodyScale', 'Body Text Size Scale', 0.80, 1.35, 0.02, (v) => `${Math.round(v * 100)}%`));
    pane.appendChild(this.slider('labelScale', 'Overview Bubble Label Scale', 0.78, 1.35, 0.02, (v) => `${Math.round(v * 100)}%`));
    pane.appendChild(this.checkbox('crayonFilterEnabled', 'Rough Wax-Crayon SVG Edge & Grain'));
    pane.appendChild(this.slider('crayonRoughness', 'Crayon Edge Displacement', 0, 4.8, 0.1, (v) => v.toFixed(1)));
    pane.appendChild(this.checkbox('caTextEnabled', 'Chromatic Aberration Title Reveal'));

    pane.appendChild(this.groupTitle('Thick Glassmorphism'));
    pane.appendChild(this.slider('glassBlur', 'Glass Blur (px)', 0, 40, 1, (v) => `${v}px`));
    pane.appendChild(this.slider('glassOpacity', 'Glass Tint Opacity', 0.35, 0.96, 0.01, (v) => `${Math.round(v * 100)}%`));
    pane.appendChild(this.slider('glassThickness', 'Glass Rim Slab Depth', 0, 2.2, 0.05, (v) => `${v.toFixed(2)}×`));

    pane.appendChild(this.groupTitle('Header Text'));
    pane.appendChild(this.textbox('headerEyebrow', 'Eyebrow Label', 'TRUST IN AI'));
    pane.appendChild(this.textbox('headerTitle', 'Lecture Title', 'Bias in AI Ethics...'));
  }

  /* ── Sync & Visibility ── */
  updateVersionDesc() {
    if (!this.versionDescEl) return;
    const cur = this.versions.find((v) => v.id === this.store.get('version'));
    this.versionDescEl.textContent = cur ? cur.desc : '';
  }

  syncAllInputs() {
    const state = this.store.get();
    Object.keys(state).forEach((k) => this.syncInput(k, state[k]));
  }

  syncInput(key, value) {
    if (key === 'version') this.updateVersionDesc();
    if (key === 'paletteId' && this.paletteButtons) {
      this.paletteButtons.forEach((btn, id) => btn.classList.toggle('active', id === value));
    }
    const rec = this.inputs.get(key);
    if (!rec) return;
    if (rec.type === 'range') {
      rec.input.value = String(value);
      rec.valEl.textContent = rec.fmt(Number(value));
    } else if (rec.type === 'checkbox') {
      rec.input.checked = !!value;
    } else if (rec.type === 'select' || rec.type === 'text') {
      rec.input.value = String(value ?? '');
    } else if (rec.type === 'color') {
      rec.input.value = String(value);
      rec.hex.value = String(value);
    }
  }

  switchTab(tabId) {
    this.activeTab = tabId;
    this.drawer.querySelectorAll('.ss-tab').forEach((b) => b.classList.toggle('active', b.dataset.ssTab === tabId));
    this.drawer.querySelectorAll('.ss-pane').forEach((p) => p.classList.toggle('active', p.dataset.ssPane === tabId));
  }

  open() {
    this.isOpen = true;
    this.drawer.hidden = false;
  }

  close() {
    this.isOpen = false;
    this.drawer.hidden = true;
  }

  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  }

  flashToast(text) {
    const el = this.drawer.querySelector('#ss-save-toast');
    if (!el) return;
    el.textContent = text;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      el.textContent = 'Auto-saved';
    }, 1500);
  }
}
