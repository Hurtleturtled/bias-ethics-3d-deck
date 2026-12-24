import { SpatialLectureScene } from '../scene.js';
import { LECTURE_NODES, GRAPH_EDGES } from '../lectureData.js';

/**
 * V1 — Classic Static Constellation Edition.
 * Preserves the original two-half fixed spatial graph while honoring live Settings Studio controls.
 */
export function createV1Classic({ canvas, labelsContainer, store, callbacks }) {
  const sceneCtrl = new SpatialLectureScene(canvas, labelsContainer, LECTURE_NODES, GRAPH_EDGES, callbacks);

  // Wire live settings getter & virtual cover helper into ModularPaperDeck3D if available
  if (sceneCtrl.paperAsset) {
    sceneCtrl.paperAsset.getSettings = () => store.get();
  }
  sceneCtrl.showPaperCover = (nodeId, paper) => {
    if (sceneCtrl.paperAsset?.showVirtualCover) {
      sceneCtrl.paperAsset.showVirtualCover(nodeId, paper);
    }
  };

  // Override flight duration slightly so Fly-Through Speed slider works on V1 too
  const origStartFlight = sceneCtrl.startFlight.bind(sceneCtrl);
  sceneCtrl.startFlight = (toPos, toTarget, duration = 1.05, arcLift = 1.5) => {
    const s = store.get();
    const scaledDur = duration / Math.max(0.3, s.flySpeed || 1.0);
    const lift = s.cameraArcLift ?? arcLift;
    origStartFlight(toPos, toTarget, scaledDur, lift);
  };

  function applySettings(state) {
    const pal = store.getResolvedPalette();
    sceneCtrl.setBloom(!!state.bloomEnabled);
    if (sceneCtrl.bloomPass) {
      sceneCtrl.bloomPass.strength = sceneCtrl.activeIndex >= 0 ? Math.min(state.bloomStrength, 0.24) : state.bloomStrength;
      sceneCtrl.bloomPass.radius = state.bloomRadius;
      sceneCtrl.bloomPass.threshold = state.bloomThreshold;
    }
    if (sceneCtrl.renderer) {
      sceneCtrl.renderer.toneMappingExposure = state.exposure;
    }
    if (sceneCtrl.scene?.fog) {
      sceneCtrl.scene.fog.density = state.fogDensity;
      sceneCtrl.scene.fog.color.set(pal.fog);
    }
    if (sceneCtrl.deckGroup) {
      sceneCtrl.deckGroup.visible = state.deckVisible !== false;
    }
    if (sceneCtrl.halfBadges) {
      sceneCtrl.halfBadges.forEach(({ el }) => {
        el.style.display = state.showHalfBadges === false ? 'none' : '';
      });
    }
    if (sceneCtrl.nodeEntries) {
      const intScale = state.interiorScale ?? 1.0;
      const shimmer = state.shimmerIntensity ?? 0.12;
      sceneCtrl.nodeEntries.forEach((entry) => {
        const colors = entry.data.half === 1 ? pal.half1 : pal.half2;
        const c = colors[entry.idx % colors.length];
        entry.coreMat.opacity = state.sphereOpacity;
        entry.coreMat.emissive.set(c);
        entry.shellMat.uniforms.uColor.value.set(c);
        entry.shellMat.uniforms.uIntensity.value = state.atmosphereIntensity;
        if (entry.shellMat.uniforms.uShimmer) {
          entry.shellMat.uniforms.uShimmer.value = shimmer;
        }
        if (entry.interior && entry.interior.group) {
          entry.interior.group.scale.setScalar(intScale);
        }
      });
    }
  }

  // Apply initial settings immediately
  applySettings(store.get());

  return {
    id: 'v1-classic',
    label: 'V1 — Classic Constellation',
    sceneController: sceneCtrl,
    applySettings,
    dispose() {
      sceneCtrl.dispose();
    },
  };
}
