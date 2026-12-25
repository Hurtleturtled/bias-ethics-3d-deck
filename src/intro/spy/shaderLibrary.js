import * as THREE from 'three';

/**
 * Custom GLSL ShaderLibrary:
 *  - Animated thin-film iridescent oil slick (magenta/teal/gold Fresnel over glossy black)
 *  - Cohesive wobbling translucent gelatin shader (vertex ripples + specular Fresnel)
 *  - Animated water ripples (fountains & harbor water)
 *  - Soft volumetric skylight/window god-ray beam shader
 */
export class ShaderLibrary {
  constructor() {
    this.uniformSets = [];
  }

  register(mat) {
    if (mat.uniforms?.uTime) this.uniformSets.push(mat.uniforms);
    return mat;
  }

  update(elapsed) {
    for (const u of this.uniformSets) {
      u.uTime.value = elapsed;
    }
  }

  createOilSlickMaterial() {
    return this.register(
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          varying vec3 vWorldPos;
          varying vec3 vNormalW;
          void main() {
            vUv = uv;
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            vNormalW = normalize(mat3(modelMatrix) * normal);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          varying vec2 vUv;
          varying vec3 vWorldPos;
          varying vec3 vNormalW;
          void main() {
            vec2 c = vUv * 2.0 - 1.0;
            float r = length(c) + 0.14 * sin(atan(c.y, c.x) * 4.0 + uTime * 0.4);
            float alpha = smoothstep(0.98, 0.56, r) * 0.92;
            if (alpha < 0.02) discard;

            vec3 V = normalize(cameraPosition - vWorldPos);
            float ndotv = clamp(dot(vNormalW, V), 0.0, 1.0);
            float film = ndotv * 6.5 + sin(vWorldPos.x * 5.0 + uTime * 0.7) * 0.9 + cos(vWorldPos.z * 5.0 - uTime * 0.5) * 0.9;
            vec3 rainbow = 0.5 + 0.5 * cos(film + vec3(0.0, 2.094, 4.188));
            vec3 base = vec3(0.025, 0.03, 0.045);
            vec3 col = mix(base, rainbow * vec3(1.0, 0.85, 1.15), 0.48 + 0.32 * (1.0 - ndotv));
            float spec = pow(max(0.0, ndotv), 12.0) * 0.35;
            gl_FragColor = vec4(col + spec, alpha);
          }
        `,
      })
    );
  }

  createWaterMaterial(tintHex = 0x5ca4b8, opacity = 0.82, radial = true) {
    const tint = new THREE.Color(tintHex);
    return this.register(
      new THREE.ShaderMaterial({
        transparent: true,
        uniforms: {
          uTime: { value: 0 },
          uTint: { value: tint },
          uOpacity: { value: opacity },
          uRadial: { value: radial ? 1.0 : 0.0 },
        },
        vertexShader: /* glsl */ `
          uniform float uTime;
          varying vec2 vUv;
          varying float vWave;
          void main() {
            vUv = uv;
            vec3 p = position;
            float w = sin(p.x * 4.5 + uTime * 1.8) * 0.012 + cos(p.y * 6.5 - uTime * 1.4) * 0.01;
            p.z += w;
            vWave = w;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform vec3 uTint;
          uniform float uOpacity;
          uniform float uRadial;
          varying vec2 vUv;
          varying float vWave;
          void main() {
            vec2 c = vUv * 2.0 - 1.0;
            float d = length(c);
            float radialRipple = smoothstep(0.84, 0.99, sin(d * 22.0 - uTime * 3.2) * 0.5 + 0.5) * smoothstep(1.0, 0.1, d);
            float linearWave = sin(vUv.x * 16.0 + uTime * 1.9 + sin(vUv.y * 8.0) * 1.2) * 0.5 + 0.5;
            float linearFoam = smoothstep(0.78, 0.98, linearWave) * 0.22;
            vec3 col = mix(uTint * 0.58, uTint * 1.18, 0.35 + vWave * 14.0);
            float highlight = mix(linearFoam, radialRipple * 0.24, uRadial);
            col += vec3(0.68, 0.84, 0.96) * highlight;
            gl_FragColor = vec4(col, uOpacity);
          }
        `,
      })
    );
  }

  createJelloShaderMaterial(colorHex = 0x84cc16, phase = 0) {
    const c = new THREE.Color(colorHex);
    return this.register(
      new THREE.ShaderMaterial({
        transparent: true,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: c },
          uPhase: { value: phase },
        },
        vertexShader: /* glsl */ `
          uniform float uTime;
          uniform float uPhase;
          varying vec3 vNormalW;
          varying vec3 vWorldPos;
          void main() {
            vec3 p = position;
            float wob = sin(uTime * 11.0 + p.y * 9.0 + uPhase) * 0.065;
            float wob2 = cos(uTime * 8.5 + p.x * 8.0 + uPhase) * 0.04;
            p.x *= 1.0 + wob;
            p.z *= 1.0 - wob * 0.7 + wob2;
            p.y *= 1.0 - wob * 0.55;
            vec4 wp = modelMatrix * vec4(p, 1.0);
            vWorldPos = wp.xyz;
            vNormalW = normalize(mat3(modelMatrix) * normal);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          varying vec3 vNormalW;
          varying vec3 vWorldPos;
          void main() {
            vec3 V = normalize(cameraPosition - vWorldPos);
            float fresnel = pow(1.0 - max(0.0, dot(normalize(vNormalW), V)), 2.5);
            vec3 L = normalize(vec3(0.6, 0.9, 0.5));
            float diff = max(0.28, dot(normalize(vNormalW), L));
            float spec = pow(max(0.0, dot(reflect(-L, normalize(vNormalW)), V)), 28.0);
            vec3 col = uColor * (0.55 + diff * 0.75) + fresnel * mix(uColor, vec3(1.0), 0.55) * 0.65 + spec * 0.9;
            gl_FragColor = vec4(col, 0.78 + fresnel * 0.16);
          }
        `,
      })
    );
  }

  createVolumetricRayMaterial(colorHex = 0xfff0c4, opacity = 0.095) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: {
        uColor: { value: new THREE.Color(colorHex) },
        uOpacity: { value: opacity },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          float vert = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
          float horiz = smoothstep(0.0, 0.35, vUv.x) * smoothstep(1.0, 0.65, vUv.x);
          gl_FragColor = vec4(uColor, vert * horiz * uOpacity);
        }
      `,
    });
  }

  clear() {
    this.uniformSets = [];
  }
}
