import './styles.css';
import { LECTURE_NODES, GRAPH_EDGES } from './lectureData.js';
import { SpatialLectureScene } from './scene.js';
import { OwlOverlayAgent } from './owlAgent.js';
import { PresentationUI } from './ui.js';

function boot() {
  const canvas = document.getElementById('spatial-canvas');
  const owlCanvas = document.getElementById('owl-canvas');
  const labelsLayer = document.getElementById('node-labels-layer');
  const panelEl = document.getElementById('node-panel');
  const fallback = document.getElementById('webgl-fallback');

  let sceneController = null;
  let owlAgent = null;
  let ui = null;

  try {
    sceneController = new SpatialLectureScene(canvas, labelsLayer, LECTURE_NODES, GRAPH_EDGES, {
      onSelectNode: (idx) => ui && ui.openNode(idx, false),
      onPaperClick: () => ui && ui.flipPdfPage(1),
    });
  } catch (err) {
    console.warn('WebGL initialization failed; running in 2D presentation mode.', err);
    fallback.hidden = false;
  }

  try {
    owlAgent = new OwlOverlayAgent(owlCanvas, () => panelEl.getBoundingClientRect());
  } catch (err) {
    console.warn('Owl overlay WebGL unavailable.', err);
  }

  ui = new PresentationUI(sceneController, owlAgent);

  window.addEventListener('beforeunload', () => {
    if (sceneController) sceneController.dispose();
    if (owlAgent) owlAgent.dispose();
  });
}

boot();
