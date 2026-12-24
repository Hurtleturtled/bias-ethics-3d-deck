import { createV2SolarAAA } from './v2SolarAAA.js';
import { createStubSolarSystem } from './stubSolarSystem.js';
import { createNightSkyBackdrop } from '../intro/nightSkyBackdrop.js';
import { COURSE_LECTURES } from '../shell/courseLectures.js';

/**
 * V3 — Course Hub & Physics Banners (Multi-Lecture).
 * Hosts all 5 lectures in the course:
 *   01 Introduction (generic low-contrast night sky + isometric Spy vs. Spy ToM diorama)
 *   02 Bias in AI Ethics & the Ethics of Bias in AI (full 8-node AAA dual solar system)
 *   03 Sycophancy & Unfixed Identity (4-node solar system)
 *   04 Theory of Mind in AI (4-node solar system)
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

  // For Lectures 03–05, mount their dedicated 4-node orbiting solar system!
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
