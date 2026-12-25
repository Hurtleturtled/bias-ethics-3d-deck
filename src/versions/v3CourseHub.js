import { createV2SolarAAA } from './v2SolarAAA.js';
import { createStubSolarSystem } from './stubSolarSystem.js';
import { createNightSkyBackdrop } from '../intro/nightSkyBackdrop.js';
import { COURSE_LECTURES } from '../shell/courseLectures.js';
import { SYCOPHANCY_BUNDLE } from '../lectures/sycophancyData.js';
import { TOM_BUNDLE } from '../lectures/tomData.js';

/**
 * V3 — Course Hub & Physics Banners (Multi-Lecture).
 * Hosts all 5 lectures in the course:
 *   01 Introduction (generic low-contrast night sky + isometric Spy vs. Spy ToM diorama)
 *   02 Bias in AI Ethics & the Ethics of Bias in AI (full 8-node AAA dual solar system)
 *   03 Sycophancy & Induced Identity (full 8-node AAA dual solar system + floating papers!)
 *   04 Theory of Mind in AI (full 8-node AAA dual solar system + floating papers!)
 *   05 Model Convergence & Intention (4-node solar system)
 */
export function createV3CourseHub({ canvas, labelsContainer, store, callbacks, activeLectureId = 'intro', onOpenBanners }) {
  const lec = COURSE_LECTURES.find((l) => l.id === activeLectureId) || COURSE_LECTURES[0];

  // For Lecture 01 (Intro), show a calm generic low-contrast solar-system night sky
  // (zero Bias & Ethics spheres) behind the Spy vs. Spy isometric diorama!
  if (lec.kind === 'intro-game') {
    const sky = createNightSkyBackdrop(document.body);
    return {
      id: 'v3-hub',
      lectureId: 'intro',
      isIntroGame: true,
      label: 'V3 — Course Hub & Physics Banners',
      sceneController: null,
      applySettings: () => {},
      dispose: () => sky.dispose(),
    };
  }

  // For Lecture 02 (Bias & Ethics), mount the complete 8-node AAA dual solar system!
  if (lec.kind === 'bias-full') {
    const full = createV2SolarAAA({ canvas, labelsContainer, store, callbacks });
    return {
      id: 'v3-hub',
      lectureId: 'bias-ethics',
      isIntroGame: false,
      label: 'V3 — Course Hub & Physics Banners',
      sceneController: full.sceneController,
      applySettings: (st) => full.applySettings(st),
      dispose: () => full.dispose(),
    };
  }

  // For Lecture 03 (Sycophancy & Induced Identity), mount its FULL 8-node AAA deck!
  if (lec.kind === 'sycophancy-full') {
    const syc = createV2SolarAAA({
      canvas,
      labelsContainer,
      store,
      callbacks: { ...callbacks, bundle: SYCOPHANCY_BUNDLE },
    });
    return {
      id: 'v3-hub',
      lectureId: 'sycophancy',
      isIntroGame: false,
      bundle: SYCOPHANCY_BUNDLE,
      label: 'V3 — Course Hub & Physics Banners',
      sceneController: syc.sceneController,
      applySettings: (st) => syc.applySettings(st),
      dispose: () => syc.dispose(),
    };
  }

  // For Lecture 04 (Theory of Mind in AI), mount its FULL 8-node AAA deck!
  if (lec.kind === 'tom-full') {
    const tom = createV2SolarAAA({
      canvas,
      labelsContainer,
      store,
      callbacks: { ...callbacks, bundle: TOM_BUNDLE },
    });
    return {
      id: 'v3-hub',
      lectureId: 'theory-of-mind',
      isIntroGame: false,
      bundle: TOM_BUNDLE,
      label: 'V3 — Course Hub & Physics Banners',
      sceneController: tom.sceneController,
      applySettings: (st) => tom.applySettings(st),
      dispose: () => tom.dispose(),
    };
  }

  // For Lecture 05, mount its dedicated 4-node orbiting solar system!
  const stub = createStubSolarSystem({
    canvas,
    labelsContainer,
    lecture: lec,
    store,
    onOpenBanners: onOpenBanners || (() => {}),
  });
  return {
    id: 'v3-hub',
    lectureId: lec.id,
    isIntroGame: false,
    isStub: true,
    label: 'V3 — Course Hub & Physics Banners',
    sceneController: null,
    applySettings: (st) => stub.applySettings(st),
    dispose: () => stub.dispose(),
  };
}
