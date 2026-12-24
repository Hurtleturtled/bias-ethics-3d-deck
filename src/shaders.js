import * as THREE from 'three';

/**
 * Deterministic PRNG so every sphere's procedural etching feels intentional and reproducible.
 */
function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Generates paired CanvasTextures (albedo, emissive, bump, roughness) for a futuristic
 * Minority-Report-inspired optical glass sphere with rich color veins and etched latitude arcs.
 */
export function createSphereTextures(hexColor, seed = 1, isCore = false) {
  const width = 1024;
  const height = 512;
  const rand = seededRandom(seed * 9973 + 17);
  const accent = new THREE.Color(hexColor);
  const hsl = { h: 0, s: 0, l: 0 };
  accent.getHSL(hsl);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const cCtx = colorCanvas.getContext('2d');

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = width;
  emissiveCanvas.height = height;
  const eCtx = emissiveCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d');

  // 1) Base optical gradient (deep sapphire core blending into jewel accent bands)
  const baseGrad = cCtx.createLinearGradient(0, 0, 0, height);
  baseGrad.addColorStop(0, `hsl(${(hsl.h * 360 + 20) % 360}, 55%, 14%)`);
  baseGrad.addColorStop(0.5, `hsl(${hsl.h * 360}, 62%, ${isCore ? 24 : 18}%)`);
  baseGrad.addColorStop(1, `hsl(${(hsl.h * 360 - 28 + 360) % 360}, 58%, 11%)`);
  cCtx.fillStyle = baseGrad;
  cCtx.fillRect(0, 0, width, height);

  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, width, height);

  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, width, height);

  // 2) Flowing luminous caustic bands (gives depth & color refraction on curved surface)
  const bandCount = isCore ? 14 : 9;
  for (let i = 0; i < bandCount; i++) {
    const yBase = rand() * height;
    const amp = 18 + rand() * 48;
    const freq = (1 + Math.floor(rand() * 3)) * ((Math.PI * 2) / width);
    const phase = rand() * Math.PI * 2;
    const thickness = 8 + rand() * 28;
    const bandHue = (hsl.h * 360 + (rand() - 0.5) * 70 + 360) % 360;

    cCtx.save();
    cCtx.beginPath();
    eCtx.save();
    eCtx.beginPath();
    for (let x = 0; x <= width; x += 8) {
      const y = yBase + Math.sin(x * freq + phase) * amp + Math.cos(x * freq * 2.0 - phase) * (amp * 0.35);
      if (x === 0) {
        cCtx.moveTo(x, y);
        eCtx.moveTo(x, y);
      } else {
        cCtx.lineTo(x, y);
        eCtx.lineTo(x, y);
      }
    }
    cCtx.strokeStyle = `hsla(${bandHue}, 82%, 58%, ${0.09 + rand() * 0.14})`;
    cCtx.lineWidth = thickness;
    cCtx.filter = 'blur(8px)';
    cCtx.stroke();
    cCtx.restore();

    eCtx.strokeStyle = `hsla(${bandHue}, 95%, 64%, ${0.08 + rand() * 0.12})`;
    eCtx.lineWidth = thickness * 0.45;
    eCtx.filter = 'blur(6px)';
    eCtx.stroke();
    eCtx.restore();
  }

  // 3) Fine micro-etched optical surface grain for realistic tactile lighting
  for (let i = 0; i < 900; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const r = 0.6 + rand() * 2.4;
    const bright = rand() > 0.5 ? 210 : 60;
    cCtx.fillStyle = `rgba(220, 244, 255, ${rand() * 0.045})`;
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();

    bCtx.fillStyle = `rgba(${bright}, ${bright}, ${bright}, ${0.08 + rand() * 0.15})`;
    bCtx.beginPath();
    bCtx.arc(x, y, r * 1.4, 0, Math.PI * 2);
    bCtx.fill();
  }

  // 4) Precision cartographic latitude / longitude grooves
  const latSteps = isCore ? 10 : 7;
  for (let i = 1; i < latSteps; i++) {
    const y = (i / latSteps) * height;
    const isMajor = i === Math.floor(latSteps / 2) || i % 2 === 0;
    cCtx.strokeStyle = `rgba(225, 246, 255, ${isMajor ? 0.28 : 0.12})`;
    cCtx.lineWidth = isMajor ? 1.8 : 1;
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.lineTo(width, y);
    cCtx.stroke();

    eCtx.strokeStyle = `hsla(${hsl.h * 360}, 92%, 68%, ${isMajor ? 0.48 : 0.16})`;
    eCtx.lineWidth = isMajor ? 1.5 : 0.8;
    eCtx.beginPath();
    eCtx.moveTo(0, y);
    eCtx.lineTo(width, y);
    eCtx.stroke();

    bCtx.strokeStyle = isMajor ? '#c8c8c8' : '#969696';
    bCtx.lineWidth = isMajor ? 2.4 : 1.2;
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(width, y);
    bCtx.stroke();
  }

  const lonSteps = isCore ? 16 : 12;
  for (let i = 0; i < lonSteps; i++) {
    const x = (i / lonSteps) * width;
    const isMajor = i % 3 === 0;
    cCtx.strokeStyle = `rgba(225, 246, 255, ${isMajor ? 0.22 : 0.08})`;
    cCtx.lineWidth = isMajor ? 1.5 : 0.9;
    cCtx.beginPath();
    cCtx.moveTo(x, 0);
    cCtx.lineTo(x, height);
    cCtx.stroke();

    if (isMajor) {
      eCtx.strokeStyle = `hsla(${(hsl.h * 360 + 18) % 360}, 90%, 70%, 0.34)`;
      eCtx.lineWidth = 1.2;
      eCtx.beginPath();
      eCtx.moveTo(x, 0);
      eCtx.lineTo(x, height);
      eCtx.stroke();
    }

    bCtx.strokeStyle = isMajor ? '#b8b8b8' : '#888888';
    bCtx.lineWidth = isMajor ? 2 : 1;
    bCtx.beginPath();
    bCtx.moveTo(x, 0);
    bCtx.lineTo(x, height);
    bCtx.stroke();
  }

  // 5) Glowing etched intersection ticks & constellation arcs
  for (let i = 0; i < (isCore ? 64 : 36); i++) {
    const x = rand() * width;
    const y = 36 + rand() * (height - 72);
    const radius = 1.8 + rand() * 3.8;
    const hue = (hsl.h * 360 + (rand() - 0.5) * 45 + 360) % 360;

    eCtx.fillStyle = `hsla(${hue}, 100%, 78%, ${0.65 + rand() * 0.35})`;
    eCtx.beginPath();
    eCtx.arc(x, y, radius, 0, Math.PI * 2);
    eCtx.fill();

    // Fine reticle ring around some luminous points
    if (rand() > 0.55) {
      eCtx.strokeStyle = `hsla(${hue}, 95%, 72%, 0.5)`;
      eCtx.lineWidth = 1;
      eCtx.beginPath();
      eCtx.arc(x, y, radius + 4 + rand() * 4, rand() * Math.PI, Math.PI * 1.4 + rand() * Math.PI);
      eCtx.stroke();
    }
  }

  // 6) Diagonal optical prism fracture accents
  for (let i = 0; i < (isCore ? 8 : 5); i++) {
    const x0 = rand() * width;
    const y0 = rand() * height;
    const len = 80 + rand() * 160;
    const angle = (rand() - 0.5) * 0.8;
    eCtx.strokeStyle = `hsla(${(hsl.h * 360 + 35) % 360}, 95%, 75%, 0.28)`;
    eCtx.lineWidth = 1.2;
    eCtx.beginPath();
    eCtx.moveTo(x0, y0);
    eCtx.lineTo(x0 + Math.cos(angle) * len, y0 + Math.sin(angle) * len);
    eCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = 4;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.wrapS = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;

  return { map, emissiveMap, bumpMap };
}

/**
 * Chromatic Fresnel Rim Shader: wraps each sphere in a luminous atmospheric glass halo
 * with subtle red/cyan prism shift along grazing angles.
 */
export function createFresnelShellMaterial(hexColor) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(hexColor) },
      uTime: { value: 0 },
      uIntensity: { value: 1.0 },
      uShimmer: { value: 0.12 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormalWorld;
      varying vec3 vViewDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormalWorld = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uTime;
      uniform float uIntensity;
      uniform float uShimmer;
      varying vec3 vNormalWorld;
      varying vec3 vViewDir;
      void main() {
        float ndv = clamp(dot(vNormalWorld, vViewDir), 0.0, 1.0);
        float rim = pow(1.0 - ndv, 2.8);
        float rimTight = pow(1.0 - ndv, 5.2);
        // Very calm chromatic sheen across grazing rim, scaled by uShimmer
        vec3 warmShift = vec3(1.0, 0.58, 0.36);
        vec3 coolShift = vec3(0.24, 0.86, 1.0);
        float wave = 0.5 + 0.5 * sin(uTime * 0.45 + vNormalWorld.y * 3.0 + vNormalWorld.x * 2.0);
        float shimmerMix = mix(0.5, wave, clamp(uShimmer, 0.0, 1.0));
        vec3 tint = mix(uColor, mix(coolShift, warmShift, shimmerMix), rimTight * (0.28 + 0.42 * uShimmer));
        float pulse = 1.0 + (sin(uTime * 0.7) * 0.04 * clamp(uShimmer, 0.0, 1.0));
        float alpha = (rim * 0.46 + rimTight * 0.42) * uIntensity * pulse;
        gl_FragColor = vec4(tint * (0.92 + rimTight * 0.32), alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.FrontSide,
  });
}

/**
 * Animated energy filament shader along curved graph edges.
 */
export function createEdgeFilamentMaterial(colorA, colorB, phaseOffset = 0) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
      uTime: { value: 0 },
      uPhase: { value: phaseOffset },
      uHighlight: { value: 0.45 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform float uTime;
      uniform float uPhase;
      uniform float uHighlight;
      varying vec2 vUv;
      void main() {
        vec3 base = mix(uColorA, uColorB, vUv.x);
        float travel = fract(vUv.x - uTime * 0.14 + uPhase);
        float pulse = smoothstep(0.0, 0.08, travel) * smoothstep(0.24, 0.08, travel);
        float reverseTravel = fract(1.0 - vUv.x - uTime * 0.09 + uPhase * 1.7);
        float pulse2 = smoothstep(0.0, 0.05, reverseTravel) * smoothstep(0.16, 0.05, reverseTravel) * 0.45;
        float coreAlpha = mix(0.09, 0.34, uHighlight);
        float alpha = clamp(coreAlpha + (pulse + pulse2) * (0.45 + uHighlight * 0.55), 0.0, 0.95);
        vec3 col = base * (0.75 + uHighlight * 0.5) + vec3(0.85, 0.96, 1.0) * pulse * 0.45;
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

/**
 * Rich volumetric sapphire-slate backdrop dome with soft horizon glow bands
 * (keeps the space colorful and architectural rather than a flat black void).
 */
export function createBackdropDome() {
  const geo = new THREE.SphereGeometry(90, 48, 32);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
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
      varying vec3 vDir;
      void main() {
        float y = vDir.y * 0.5 + 0.5;
        vec3 nadir = vec3(0.015, 0.032, 0.068);
        vec3 horizon = vec3(0.032, 0.078, 0.145);
        vec3 zenith = vec3(0.012, 0.025, 0.056);
        vec3 col = y < 0.5
          ? mix(nadir, horizon, smoothstep(0.05, 0.5, y))
          : mix(horizon, zenith, smoothstep(0.5, 0.95, y));

        // Subtle warm amber & cyan atmospheric nebula lobes for colorful spatial depth
        float cyanLobe = pow(max(0.0, dot(vDir, normalize(vec3(-0.65, 0.25, -0.7)))), 3.2);
        float amberLobe = pow(max(0.0, dot(vDir, normalize(vec3(0.7, 0.15, -0.65)))), 4.0);
        float tealLobe = pow(max(0.0, dot(vDir, normalize(vec3(0.0, -0.45, 0.85)))), 3.5);
        float shimmer = 0.92 + 0.08 * sin(uTime * 0.18 + vDir.x * 4.0);

        col += vec3(0.03, 0.17, 0.24) * cyanLobe * 0.55 * shimmer;
        col += vec3(0.20, 0.10, 0.04) * amberLobe * 0.34 * shimmer;
        col += vec3(0.02, 0.12, 0.14) * tealLobe * 0.38;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
  });
  return new THREE.Mesh(geo, mat);
}
