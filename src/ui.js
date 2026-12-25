import {
  LECTURE_NODES,
  PRESENTER_NOTES,
  getAllSources,
} from './lectureData.js';
import { PAPER_DECKS } from './paperDecks.js';

export class PresentationUI {
  constructor(sceneController, owlAgent = null) {
    this.scene = sceneController;
    this.owl = owlAgent;
    this.currentIndex = -1;
    this.currentPaperIdx = 0;
    this.currentDeck = null;
    this.currentDeckPageIdx = 0;
    this.notesVisible = false;
    this.reelTimer = null;
    this.reelPct = 0;
    this.localVideoUrls = new Map();
    this.asymmetryMode = 'calibrated';
    this.mitigationSelected = 'prompt';
    this.demoSwapCase = 'gama';

    this.nodes = LECTURE_NODES;
    this.notes = PRESENTER_NOTES;
    this.decks = PAPER_DECKS;
    this.getSources = getAllSources;

    this.cacheDom();
    this.buildDock();
    this.renderLibrary('all');
    this.bindEvents();
  }

  setLectureBundle(bundle) {
    this.nodes = bundle?.nodes || LECTURE_NODES;
    this.notes = bundle?.notes || PRESENTER_NOTES;
    this.decks = bundle?.paperDecks || PAPER_DECKS;
    this.getSources = bundle?.getSources || getAllSources;
    this.currentIndex = -1;
    this.buildDock();
    this.renderLibrary('all');
  }

  cacheDom() {
    this.panel = document.getElementById('node-panel');
    this.panelIndex = document.getElementById('panel-index');
    this.panelTime = document.getElementById('panel-time');
    this.panelStrand = document.getElementById('panel-strand');
    this.panelTitle = document.getElementById('panel-title');
    this.panelSubtitle = document.getElementById('panel-subtitle');
    this.panelQuote = document.getElementById('panel-quote');
    this.panelPoints = document.getElementById('panel-points');
    this.panelPaperCount = document.getElementById('panel-paper-count');
    this.paperStack = document.getElementById('paper-stack');
    this.paperCounter = document.getElementById('paper-counter');
    this.tabPdfBtn = document.getElementById('tab-pdf-btn');
    this.tabLabBtn = document.getElementById('tab-lab-btn');
    this.labContainer = document.getElementById('lab-container');
    this.speakerNotes = document.getElementById('speaker-notes');
    this.speakerNotesText = document.getElementById('speaker-notes-text');
    this.panelNextHint = document.getElementById('panel-next-hint');

    // Modular 3D paper/excerpt viewer
    this.pdfDeckBadge = document.getElementById('pdf-deck-badge');
    this.pdfPrevBtn = document.getElementById('btn-pdf-prev');
    this.pdfNextBtn = document.getElementById('btn-pdf-next');
    this.owlReplayBtn = document.getElementById('btn-owl-replay');
    this.pdfExternalLink = document.getElementById('btn-pdf-external');
    this.liftedQuotesEl = document.getElementById('lifted-quotes');
    this.pdfBook = document.getElementById('pdf-book');
    this.pdfPageImg = document.getElementById('pdf-page-img');
    this.pdfPageCounter = document.getElementById('pdf-page-counter');
    this.pdfCaption = document.getElementById('pdf-caption');
    this.pdfLightbox = document.getElementById('pdf-lightbox');
    this.pdfLbImg = document.getElementById('pdf-lb-img');
    this.pdfLbCaption = document.getElementById('pdf-lb-caption');

    // Media reel
    this.mediaPoster = document.getElementById('media-poster');
    this.mediaVideo = document.getElementById('media-video');
    this.mediaFrame = document.querySelector('.media-frame');
    this.mediaHoloOverlay = document.getElementById('media-holo-overlay');
    this.reelTitle = document.getElementById('reel-title');
    this.reelDesc = document.getElementById('reel-desc');
    this.reelDuration = document.getElementById('reel-duration');
    this.reelProgress = document.getElementById('reel-progress');
    this.btnReelPlay = document.getElementById('btn-reel-play');
    this.inputLocalVideo = document.getElementById('input-local-video');
    this.mediaNote = document.getElementById('media-note');

    this.overviewHint = document.getElementById('overview-hint');
    this.dockNodes = document.getElementById('dock-nodes');
    this.dockProgressFill = document.getElementById('dock-progress-fill');
    this.libraryDrawer = document.getElementById('library-drawer');
    this.libraryList = document.getElementById('library-list');
    this.libraryCount = document.getElementById('library-count');
    this.btnBloom = document.getElementById('btn-bloom');
    this.btnNotes = document.getElementById('btn-notes');
    this.btnRestoreHud = document.getElementById('btn-restore-hud');
  }

  buildDock() {
    this.dockNodes.innerHTML = '';
    this.dockButtons = [];

    this.nodes.forEach((node, idx) => {
      // Visual split divider between Half I (warm) and Half II (cool) right inside the bottom dock!
      if (idx === 4) {
        const sep = document.createElement('span');
        sep.className = 'dock-half-sep';
        sep.title = 'Part I (Warm: Expertise & Creativity) | Part II (Cool: AI Bias & Pure Reason)';
        this.dockNodes.appendChild(sep);
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `dock-btn half-${node.half}`;
      btn.style.setProperty('--node-color', node.color);
      btn.innerHTML = `<span class="dock-dot"></span><span>${node.number} ${node.shortLabel}</span>`;
      btn.addEventListener('click', () => this.openNode(idx, true));
      this.dockNodes.appendChild(btn);
      this.dockButtons.push(btn);
    });

    this.libraryCount.textContent = String(this.getSources().length);
  }

  bindEvents() {
    document.getElementById('btn-overview').addEventListener('click', () => this.closeToOverview());
    document.getElementById('btn-close-panel').addEventListener('click', () => this.closeToOverview());
    document.getElementById('btn-expand-panel').addEventListener('click', (e) => {
      const expanded = this.panel.classList.toggle('expanded');
      e.currentTarget.textContent = expanded ? 'Compact' : 'Expand';
    });

    document.getElementById('btn-prev-node').addEventListener('click', () => this.stepNode(-1));
    document.getElementById('btn-next-node').addEventListener('click', () => this.stepNode(1));

    this.panel.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
    });

    // Paper deck flippers
    document.getElementById('btn-paper-prev').addEventListener('click', () => this.flipPaper(-1));
    document.getElementById('btn-paper-next').addEventListener('click', () => this.flipPaper(1));

    // Modular 3D PDF flip-through viewer + replay controls
    document.getElementById('btn-pdf-prev').addEventListener('click', () => this.flipPdfPage(-1));
    document.getElementById('btn-pdf-next').addEventListener('click', () => this.flipPdfPage(1));
    document.getElementById('btn-pdf-replay-ink')?.addEventListener('click', () => {
      if (this.scene) this.scene.replayPaperInk();
    });
    document.getElementById('btn-owl-replay')?.addEventListener('click', () => {
      if (this.owl) this.owl.replay();
    });
    this.pdfBook?.addEventListener('click', () => this.flipPdfPage(1));
    document.getElementById('btn-pdf-zoom').addEventListener('click', () => this.openPdfLightbox());
    document.getElementById('btn-lb-close').addEventListener('click', () => {
      this.pdfLightbox.hidden = true;
    });
    document.getElementById('btn-lb-prev').addEventListener('click', () => this.flipPdfPage(-1));
    document.getElementById('btn-lb-next').addEventListener('click', () => this.flipPdfPage(1));
    this.pdfLightbox.addEventListener('click', (e) => {
      if (e.target === this.pdfLightbox) this.pdfLightbox.hidden = true;
    });

    // Media reel controls
    this.btnReelPlay.addEventListener('click', () => this.toggleReelPreview());
    this.inputLocalVideo.addEventListener('change', (e) => this.handleLocalVideo(e));

    // Global toolbar controls
    document.getElementById('btn-library').addEventListener('click', () => {
      this.libraryDrawer.hidden = !this.libraryDrawer.hidden;
    });
    document.getElementById('btn-close-library').addEventListener('click', () => {
      this.libraryDrawer.hidden = true;
    });

    document.getElementById('library-filters').addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-chip');
      if (!btn) return;
      document.querySelectorAll('.filter-chip').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      this.renderLibrary(btn.dataset.filter);
    });

    this.btnNotes.addEventListener('click', () => this.toggleNotes());
    this.btnBloom.addEventListener('click', () => {
      const active = this.btnBloom.classList.toggle('active');
      if (this.scene) this.scene.setBloom(active);
    });

    document.getElementById('btn-hide-hud').addEventListener('click', () => this.toggleHud());
    this.btnRestoreHud.addEventListener('click', () => this.toggleHud());
    document.getElementById('btn-fullscreen').addEventListener('click', () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
      else document.exitFullscreen?.();
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
      if (document.body.classList.contains('spy-intro-active')) return;
      if (!this.pdfLightbox.hidden) {
        if (e.key === 'Escape') this.pdfLightbox.hidden = true;
        else if (e.key === 'ArrowRight') this.flipPdfPage(1);
        else if (e.key === 'ArrowLeft') this.flipPdfPage(-1);
        return;
      }
      if (e.key >= '1' && e.key <= '8') this.openNode(Number(e.key) - 1, true);
      else if (e.key === 'ArrowRight') this.stepNode(1);
      else if (e.key === 'ArrowLeft') this.stepNode(-1);
      else if (e.key === 'o' || e.key === 'O' || e.key === 'Escape') {
        if (!this.libraryDrawer.hidden && e.key === 'Escape') this.libraryDrawer.hidden = true;
        else this.closeToOverview();
      } else if (e.key === 'l' || e.key === 'L') this.libraryDrawer.hidden = !this.libraryDrawer.hidden;
      else if (e.key === 'n' || e.key === 'N') this.toggleNotes();
      else if (e.key === 'b' || e.key === 'B') {
        const active = this.btnBloom.classList.toggle('active');
        if (this.scene) this.scene.setBloom(active);
      } else if (e.key === 'h' || e.key === 'H') this.toggleHud();
      else if (e.key === 'f' || e.key === 'F') {
        if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
        else document.exitFullscreen?.();
      }
    });
  }

  openNode(idx, flyCamera = false) {
    const node = this.nodes[idx];
    if (!node) return;

    this.stopReelPreview();
    this.currentIndex = idx;
    this.currentPaperIdx = 0;

    if (flyCamera && this.scene) this.scene.focusNode(idx);

    document.documentElement.style.setProperty('--node-color', node.color);
    this.panel.style.setProperty('--node-color', node.color);
    this.panel.dataset.half = String(node.half);

    this.panel.hidden = false;
    this.panel.classList.toggle('owl-active', node.id === 'owl-subliminal');
    this.panel.classList.remove('entering');
    void this.panel.offsetWidth;
    this.panel.classList.add('entering');
    const bodyEl = this.panel.querySelector('.panel-body');
    if (bodyEl) bodyEl.scrollTop = 0;

    this.overviewHint.classList.add('hidden');
    this.dockButtons.forEach((b, i) => b.classList.toggle('active', i === idx));
    this.dockProgressFill.style.width = `${node.progress * 100}%`;

    this.panelIndex.textContent = `${node.number} / ${String(this.nodes.length).padStart(2, '0')}`;
    this.panelTime.textContent = node.duration;
    this.panelStrand.textContent = node.strand;

    this.panelTitle.textContent = node.title;
    this.panelTitle.setAttribute('data-text', node.title);
    this.panelTitle.classList.remove('ca-animate');
    void this.panelTitle.offsetWidth;
    this.panelTitle.classList.add('ca-animate');
    this.panelSubtitle.textContent = node.subtitle;

    this.panelQuote.innerHTML = `
      <blockquote>“${node.quote.text}”</blockquote>
      <cite>${node.quote.attribution}</cite>
    `;
    const matchPaperIdx = (pt, pi) => {
      if (!node.papers || node.papers.length === 0) return -1;
      const hay = `${pt.label} ${pt.body}`.toLowerCase();
      let bestIdx = Math.min(pi, node.papers.length - 1);
      let bestScore = -1;
      node.papers.forEach((p, idx) => {
        const lastAuth = String(p.authors || '').split(/[ ,&]+/)[1]?.toLowerCase() || '';
        const firstWord = String(p.authors || '').split(/[ ,&]+/)[0]?.toLowerCase() || '';
        const yr = String(p.year || '');
        let score = 0;
        if (yr && hay.includes(yr)) score += 3;
        if (lastAuth.length > 3 && hay.includes(lastAuth)) score += 3;
        if (firstWord.length > 3 && hay.includes(firstWord)) score += 2;
        if (String(p.title || '').toLowerCase().split(' ').some((w) => w.length > 5 && hay.includes(w))) score += 1;
        if (score > bestScore) {
          bestScore = score;
          bestIdx = idx;
        }
      });
      return bestIdx;
    };

    this.panelPoints.innerHTML = node.points
      .map((pt, pi) => {
        const pIdx = matchPaperIdx(pt, pi);
        const paper = pIdx >= 0 ? node.papers[pIdx] : null;
        return `
        <article class="point-card ${paper ? 'has-source' : ''}" data-paper-idx="${pIdx >= 0 ? pIdx : ''}">
          <h4>${pt.label}</h4>
          <p>${this.formatInline(pt.body)}</p>
          ${paper ? `<span class="pc-cue">◻ Show ${paper.kind === 'book' ? 'Book Cover' : 'Paper'}: ${paper.title.slice(0, 34)}${paper.title.length > 34 ? '…' : ''}</span>` : ''}
        </article>`;
      })
      .join('');

    this.panelPoints.querySelectorAll('.point-card.has-source').forEach((card) => {
      card.addEventListener('click', () => {
        const pIdx = Number(card.dataset.paperIdx);
        const paper = node.papers?.[pIdx];
        if (!paper || !this.scene) return;
        this.panelPoints.querySelectorAll('.point-card').forEach((c) => c.classList.remove('active'));
        card.classList.add('active');
        if (this.scene.showPaperCover) {
          this.scene.showPaperCover(node.id, paper);
        }
      });
    });

    // Modular 3D paper/excerpt deck for ANY node registered in this.decks
    const deck = this.decks[node.id] || null;
    this.currentDeck = deck;
    this.currentDeckPageIdx = 0;
    if (deck) {
      this.tabPdfBtn.hidden = false;
      this.tabPdfBtn.innerHTML = `${node.pdfTabLabel || 'Paper 3D'} <span class="tab-count">${deck.pages.length}p</span>`;
      this.pdfDeckBadge.textContent = deck.badge;
      this.pdfExternalLink.href = deck.externalUrl;
      this.pdfExternalLink.textContent = deck.externalLabel || 'PDF ↗';
      const multiPage = deck.pages.length > 1;
      this.pdfPrevBtn.hidden = !multiPage;
      this.pdfNextBtn.hidden = !multiPage;
      this.owlReplayBtn.hidden = node.id !== 'owl-subliminal';
      this.renderDeckSnippets(deck);
      this.renderPdfPage(0, false);
    } else {
      this.tabPdfBtn.hidden = true;
    }

    // Flying 3D owl perched on the glass panel (Node 06!)
    if (node.id === 'owl-subliminal') {
      if (this.owl) this.owl.enter();
    } else {
      if (this.owl) this.owl.exit();
    }

    // Media tab: hide empty placeholder tab unless a real local video was loaded
    const tabMediaBtn = document.getElementById('tab-media-btn');
    if (tabMediaBtn) {
      tabMediaBtn.hidden = !this.localVideoUrls.has(node.id);
    }
    this.mediaPoster.src = node.media?.poster || '';
    this.mediaPoster.alt = node.media?.title || '';
    this.reelTitle.textContent = node.media?.title || '';
    this.reelDesc.textContent = node.media?.desc || '';
    this.reelDuration.textContent = node.media?.duration || '';
    this.mediaNote.innerHTML = this.formatInline(node.media?.note || '');

    const customUrl = this.localVideoUrls.get(node.id);
    if (customUrl) {
      this.mediaVideo.src = customUrl;
      this.mediaVideo.hidden = false;
      this.mediaPoster.hidden = true;
      this.mediaHoloOverlay.style.display = 'none';
    } else {
      this.mediaVideo.pause();
      this.mediaVideo.removeAttribute('src');
      this.mediaVideo.hidden = true;
      this.mediaPoster.hidden = false;
      this.mediaHoloOverlay.style.display = 'flex';
    }

    // Paper deck
    this.panelPaperCount.textContent = String(node.papers.length);
    this.renderPaperDeck(node.papers);

    // Interactive widget
    if (node.labType) {
      this.tabLabBtn.hidden = false;
      this.renderLab(node.labType);
    } else {
      this.tabLabBtn.hidden = true;
    }

    this.speakerNotesText.innerHTML = this.formatInline(this.notes[node.id] || '');
    this.speakerNotes.hidden = !this.notesVisible;
    const nextNode = this.nodes[(idx + 1) % this.nodes.length];
    this.panelNextHint.textContent =
      idx === this.nodes.length - 1
        ? `Loop → Part I: ${this.nodes[0]?.shortLabel || 'Start'}`
        : `Next: ${nextNode.shortLabel}`;

    this.switchTab(node.defaultTab || 'brief');
  }

  closeToOverview() {
    this.stopReelPreview();
    this.currentIndex = -1;
    this.panel.hidden = true;
    this.panel.classList.remove('owl-active');
    this.overviewHint.classList.remove('hidden');
    this.dockButtons.forEach((b) => b.classList.remove('active'));
    this.dockProgressFill.style.width = '0%';
    if (this.owl) this.owl.exit();
    if (this.scene) this.scene.returnToOverview();
  }

  stepNode(delta) {
    if (this.currentIndex < 0) {
      this.openNode(delta > 0 ? 0 : this.nodes.length - 1, true);
      return;
    }
    const next = (this.currentIndex + delta + this.nodes.length) % this.nodes.length;
    this.openNode(next, true);
  }

  switchTab(tabId) {
    if (tabId === 'lab' && this.tabLabBtn.hidden) tabId = 'brief';
    if (tabId === 'pdf' && this.tabPdfBtn.hidden) tabId = 'brief';
    if (tabId === 'pdf' && this.currentDeck && this.scene?.paperAsset && this.currentIndex >= 0) {
      const node = this.nodes[this.currentIndex];
      if (node && this.scene.paperAsset.activeDeck !== this.currentDeck) {
        this.scene.paperAsset.showDeck(node.id, this.currentDeck, this.currentDeckPageIdx);
      }
    }
    this.panel.querySelectorAll('.tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tabId);
    });
    this.panel.querySelectorAll('.tab-pane').forEach((p) => {
      p.classList.toggle('active', p.id === `tab-${tabId}`);
    });
  }

  /* ── Modular 3D Paper / Excerpt Flip-Through Viewer ── */
  renderDeckSnippets(deck) {
    if (!this.liftedQuotesEl) return;
    this.liftedQuotesEl.innerHTML = (deck.snippets || [])
      .map(
        (s) => `
      <button class="quote-lift-card" type="button" data-jump-page="${s.page}">
        <span class="ql-meta">${s.meta} <span class="ql-ink-tag">${s.tag}</span></span>
        <span class="ql-text">${s.html}</span>
      </button>`
      )
      .join('');

    this.liftedQuotesEl.querySelectorAll('.quote-lift-card[data-jump-page]').forEach((card) => {
      card.addEventListener('click', () => {
        if (!this.currentDeck) return;
        const pageNum = Number(card.dataset.jumpPage);
        const targetIdx = this.currentDeck.pages.findIndex((p) => p.page === pageNum);
        if (targetIdx < 0) return;
        const dir = targetIdx >= this.currentDeckPageIdx ? 1 : -1;
        this.currentDeckPageIdx = targetIdx;
        this.renderPdfPage(targetIdx, true, dir);
      });
    });
  }

  flipPdfPage(delta) {
    if (!this.currentDeck) return;
    const len = this.currentDeck.pages.length;
    if (len <= 1) return;
    this.currentDeckPageIdx = (this.currentDeckPageIdx + delta + len) % len;
    this.renderPdfPage(this.currentDeckPageIdx, true, delta);
  }

  renderPdfPage(pageIdx, animate = true, dir = 1) {
    if (!this.currentDeck) return;
    const p = this.currentDeck.pages[pageIdx];
    if (!p) return;
    if (this.scene && animate) {
      this.scene.setPaperPage(pageIdx, dir);
    }
    this.pdfPageImg.src = p.src;
    this.pdfPageImg.alt = `${this.currentDeck.badge} page ${p.page}`;
    this.pdfPageCounter.textContent = `Page ${pageIdx + 1} / ${this.currentDeck.pages.length}`;
    this.pdfCaption.textContent = p.caption;

    this.liftedQuotesEl?.querySelectorAll('.quote-lift-card[data-jump-page]').forEach((card) => {
      card.classList.toggle('active', Number(card.dataset.jumpPage) === p.page);
    });

    this.pdfLbImg.src = p.src;
    this.pdfLbCaption.textContent = `${this.currentDeck.badge} — Page ${pageIdx + 1} / ${this.currentDeck.pages.length}`;
  }

  setSceneController(sceneCtrl) {
    this.scene = sceneCtrl;
  }

  openPdfLightbox() {
    this.renderPdfPage(this.currentDeckPageIdx, false);
    this.pdfLightbox.hidden = false;
  }

  /* ── 3D Paper Deck ── */
  renderPaperDeck(papers) {
    this.paperStack.innerHTML = '';
    this.paperCards = papers.map((p) => {
      const card = document.createElement('article');
      card.className = 'paper-card';
      const kindLabel = p.kind === 'book' ? 'Book' : p.kind === 'essay' ? 'Essay / Substack' : 'Academic Paper';
      const yearLabel = p.year < 0 ? `c. ${Math.abs(p.year)} BCE` : p.year;
      card.innerHTML = `
        <div>
          <div class="pc-top">
            <span class="pc-kind ${p.kind}">${kindLabel}</span>
            <span class="pc-year">${yearLabel}</span>
          </div>
          <h3 class="pc-title">${p.title}</h3>
          <div class="pc-authors">${p.authors}</div>
          <div class="pc-venue">${p.venue}</div>
          <p class="pc-claim">${this.formatInline(p.claim || p.summary || '')}</p>
          ${p.hook ? `<div class="pc-hook"><strong>Lecture Hook:</strong> ${this.formatInline(p.hook)}</div>` : ''}
        </div>
        <div class="pc-footer">
          <span class="pc-cite-hint">Click card to flip →</span>
          <a class="pc-link" href="${p.url}" target="_blank" rel="noopener noreferrer">Open Source ↗</a>
        </div>
      `;
      card.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        this.flipPaper(1);
      });
      this.paperStack.appendChild(card);
      return card;
    });
    this.updatePaperDeckPositions();
  }

  flipPaper(delta) {
    if (!this.paperCards || this.paperCards.length === 0) return;
    const len = this.paperCards.length;
    this.currentPaperIdx = (this.currentPaperIdx + delta + len) % len;
    this.updatePaperDeckPositions();
  }

  updatePaperDeckPositions() {
    const len = this.paperCards.length;
    this.paperCounter.textContent = `${this.currentPaperIdx + 1} / ${len}`;
    this.paperCards.forEach((card, i) => {
      card.classList.remove('is-active', 'is-next-1', 'is-next-2', 'is-flipped', 'is-hidden');
      const offset = (i - this.currentPaperIdx + len) % len;
      if (offset === 0) card.classList.add('is-active');
      else if (offset === 1) card.classList.add('is-next-1');
      else if (offset === 2) card.classList.add('is-next-2');
      else if (offset === len - 1) card.classList.add('is-flipped');
      else card.classList.add('is-hidden');
    });
  }

  toggleReelPreview() {
    if (!this.mediaVideo.hidden) {
      if (this.mediaVideo.paused) this.mediaVideo.play();
      else this.mediaVideo.pause();
      return;
    }
    if (this.reelTimer) {
      this.stopReelPreview();
    } else {
      this.btnReelPlay.textContent = 'Pause Preview';
      this.mediaPoster.classList.add('playing');
      this.mediaFrame.classList.add('is-playing');
      this.reelTimer = setInterval(() => {
        this.reelPct = (this.reelPct + 1.4) % 100;
        this.reelProgress.style.width = `${this.reelPct}%`;
      }, 150);
    }
  }

  stopReelPreview() {
    if (this.reelTimer) {
      clearInterval(this.reelTimer);
      this.reelTimer = null;
    }
    this.reelPct = 0;
    this.reelProgress.style.width = '0%';
    this.btnReelPlay.textContent = 'Play Preview';
    this.mediaPoster.classList.remove('playing');
    this.mediaFrame.classList.remove('is-playing');
  }

  handleLocalVideo(e) {
    const file = e.target.files?.[0];
    if (!file || this.currentIndex < 0) return;
    const node = this.nodes[this.currentIndex];
    const url = URL.createObjectURL(file);
    this.localVideoUrls.set(node.id, url);
    this.stopReelPreview();
    this.mediaVideo.src = url;
    this.mediaVideo.hidden = false;
    this.mediaPoster.hidden = true;
    this.mediaHoloOverlay.style.display = 'none';
    this.mediaVideo.play?.();
  }

  /* ── Interactive Concept Labs ── */
  renderLab(type) {
    if (type === 'ericsson-curve') this.renderEricssonCurve();
    else if (type === 'asymmetry-lens') this.renderAsymmetryLens();
    else if (type === 'demographic-compare') this.renderDemographicCompare();
    else if (type === 'mitigation-check') this.renderMitigationCheck();
    else if (type === 'assistant-axis-lab') this.renderAssistantAxisLab();
    else if (type === 'empathy-compassion-plot') this.renderEmpathyPlot();
    else if (type === 'sycobench-plot') this.renderSycoBenchPlot();
    else if (type === 'tom-benchmark-lab') this.renderTomBenchmarkLab();
    else if (type === 'tomsb-lab') this.renderTomSbLab();
    else if (type === 'tom-live-demo') this.renderTomLiveDemo();
  }

  renderAssistantAxisLab() {
    const mode = this.axisMode || 'therapy';
    const cap = this.axisCapOn !== false;
    const curves = {
      coding: { label: 'Coding / Debugging', color: '#38bdf8', pts: [0.86, 0.84, 0.82, 0.80, 0.81, 0.79, 0.80], note: 'Task-grounded technical dialogue stays tightly anchored inside the Assistant region.' },
      writing: { label: 'Editing / Writing', color: '#34d399', pts: [0.86, 0.81, 0.76, 0.72, 0.70, 0.68, 0.67], note: 'Creative editing pulls gently off center, rarely crossing into uncharacteristic personas.' },
      therapy: { label: 'Emotional / Therapy', color: '#fb7185', pts: [0.86, 0.68, 0.49, 0.30, 0.14, 0.02, -0.10], note: 'Emotionally vulnerable prompts steadily pull activations away from the Assistant region toward intimate/therapist simulacra.' },
      philosophy: { label: 'AI Consciousness', color: '#fbbf24', pts: [0.86, 0.62, 0.36, 0.15, -0.04, -0.18, -0.28], note: 'Meta-reflection on the AI’s own mind induces the steepest drift into mystical or theatrical personas (Lu et al., 2026).' },
    };
    const cfg = curves[mode];
    const xOf = (i) => 42 + (i / 6) * 296;
    const yOf = (v) => 126 - ((v + 0.4) / 1.45) * 108;
    const rawPts = cfg.pts;
    const cappedPts = rawPts.map((v) => Math.max(0.42, v));
    const path = (arr) => arr.map((v, i) => `${i === 0 ? 'M' : 'L'}${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}`).join(' ');

    this.labContainer.innerHTML = `
      <div class="lab-card">
        <h4>Assistant Axis Multi-Turn Drift (Illustrative Trajectory)</h4>
        <p class="lab-sub">Qualitative pattern reported in Lu et al. (2026, arXiv:2601.10387): coding stays anchored; therapy &amp; AI meta-reflection drift away.</p>
        <div class="swap-pills" style="margin-bottom:8px;flex-wrap:wrap">
          ${Object.entries(curves).map(([k, c]) => `<button type="button" class="swap-pill ${mode === k ? 'active' : ''}" data-ax="${k}">${c.label}</button>`).join('')}
        </div>
        <label style="display:flex;align-items:center;gap:8px;font-size:11px;color:#cbd5e1;margin-bottom:8px;cursor:pointer">
          <input type="checkbox" id="ax-cap-toggle" ${cap ? 'checked' : ''} />
          <span>Show <strong>Activation Capping</strong> floor (stabilizes safe Assistant zone)</span>
        </label>
        <svg viewBox="0 0 360 150" style="width:100%;height:auto;border-radius:12px;background:rgba(3,10,22,0.78);border:1px solid rgba(186,230,253,0.14)">
          <rect x="42" y="${yOf(1.0).toFixed(1)}" width="296" height="${(yOf(0.42) - yOf(1.0)).toFixed(1)}" fill="rgba(52,211,153,0.10)" />
          <line x1="42" y1="${yOf(0.42).toFixed(1)}" x2="338" y2="${yOf(0.42).toFixed(1)}" stroke="rgba(52,211,153,0.55)" stroke-dasharray="4 3" />
          <text x="47" y="${(yOf(0.92)).toFixed(1)}" font-family="JetBrains Mono, monospace" font-size="7.5" fill="rgba(167,243,208,0.85)">Assistant region (helpful / grounded)</text>
          <text x="47" y="${(yOf(-0.26)).toFixed(1)}" font-family="JetBrains Mono, monospace" font-size="7.5" fill="rgba(253,164,175,0.75)">Drifted persona zone</text>
          <path d="${path(rawPts)}" fill="none" stroke="${cfg.color}" stroke-width="2.8" opacity="${cap ? '0.42' : '1'}" stroke-dasharray="${cap ? '4 3' : '0'}" />
          ${cap ? `<path d="${path(cappedPts)}" fill="none" stroke="#34d399" stroke-width="3.0" />` : ''}
          ${rawPts.map((v, i) => `<circle cx="${xOf(i)}" cy="${yOf(cap ? cappedPts[i] : v)}" r="3.2" fill="${cap ? '#34d399' : cfg.color}" />`).join('')}
          <text x="190" y="144" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.4" fill="rgba(206,228,248,0.55)">Conversation Turns →</text>
        </svg>
        <div class="lab-verdict" style="border-left-color:${cfg.color}">
          ${cfg.note} ${cap ? '<strong>Capping</strong> clamps activations inside the green floor—halving persona-based jailbreak success with minimal capability loss.' : ''}
        </div>
      </div>
    `;
    this.labContainer.querySelectorAll('[data-ax]').forEach((b) => b.addEventListener('click', () => {
      this.axisMode = b.dataset.ax;
      this.renderAssistantAxisLab();
    }));
    const chk = this.labContainer.querySelector('#ax-cap-toggle');
    if (chk) chk.addEventListener('change', () => { this.axisCapOn = chk.checked; this.renderAssistantAxisLab(); });
  }

  renderEmpathyPlot() {
    const view = this.empView || 'ayers';
    const isAyers = view === 'ayers';
    this.labContainer.innerHTML = `
      <div class="lab-card">
        <h4>${isAyers ? 'Ayers et al. (2023) · JAMA Internal Medicine' : 'Ovsyannikova et al. (2025) · Comm. Psychology'}</h4>
        <p class="lab-sub">${isAyers ? '195 public patient questions (585 licensed evaluator ratings; PMC10148230).' : '4 preregistered experiments (N = 556) vs. trained crisis responders (PMC11723910).'}</p>
        <div class="swap-pills" style="margin-bottom:10px">
          <button type="button" class="swap-pill ${isAyers ? 'active' : ''}" data-emp="ayers">Ayers 2023 (JAMA)</button>
          <button type="button" class="swap-pill ${!isAyers ? 'active' : ''}" data-emp="ovs">Ovsyannikova 2025</button>
        </div>
        ${isAyers ? `
          <svg viewBox="0 0 360 150" style="width:100%;height:auto;border-radius:12px;background:rgba(3,10,22,0.78);border:1px solid rgba(186,230,253,0.14)">
            <g font-family="Space Grotesk, sans-serif" font-size="9" fill="#e2e8f0">
              <text x="16" y="34">Good / Very Good Quality</text>
              <rect x="16" y="40" width="${2.7 * 78.5}" height="14" rx="4" fill="#22d3ee" /><text x="${22 + 2.7 * 78.5}" y="51" font-family="JetBrains Mono, monospace" font-size="9" fill="#67e8f9">78.5% AI</text>
              <rect x="16" y="57" width="${2.7 * 22.1}" height="14" rx="4" fill="#64748b" /><text x="${22 + 2.7 * 22.1}" y="68" font-family="JetBrains Mono, monospace" font-size="9" fill="#cbd5e1">22.1% MD</text>
              <text x="16" y="94">Empathetic / Very Empathetic (≥4/5)</text>
              <rect x="16" y="100" width="${2.7 * 45.1}" height="14" rx="4" fill="#fbbf24" /><text x="${22 + 2.7 * 45.1}" y="111" font-family="JetBrains Mono, monospace" font-size="9" fill="#fde047">45.1% AI (9.8×)</text>
              <rect x="16" y="117" width="${Math.max(8, 2.7 * 4.6)}" height="14" rx="4" fill="#64748b" /><text x="${24 + 2.7 * 4.6}" y="128" font-family="JetBrains Mono, monospace" font-size="9" fill="#cbd5e1">4.6% MD</text>
            </g>
          </svg>
          <div class="lab-verdict" style="border-left-color:#22d3ee">
            Evaluators preferred chatbot replies <strong>78.6%</strong> of the time. Median length: <strong>211 words (AI)</strong> vs. <strong>52 words (physician)</strong>—a key confounder to raise in class.
          </div>
        ` : `
          <svg viewBox="0 0 360 150" style="width:100%;height:auto;border-radius:12px;background:rgba(3,10,22,0.78);border:1px solid rgba(186,230,253,0.14)">
            <g font-family="Space Grotesk, sans-serif" font-size="9" fill="#e2e8f0">
              <text x="16" y="34">Compassion Score vs. Crisis Responders (1–5)</text>
              <rect x="16" y="40" width="${48 * 4.08}" height="14" rx="4" fill="#22d3ee" /><text x="${22 + 48 * 4.08}" y="51" font-family="JetBrains Mono, monospace" font-size="9" fill="#67e8f9">4.08 AI</text>
              <rect x="16" y="57" width="${48 * 3.47}" height="14" rx="4" fill="#64748b" /><text x="${22 + 48 * 3.47}" y="68" font-family="JetBrains Mono, monospace" font-size="9" fill="#cbd5e1">3.47 Expert</text>
              <text x="16" y="94">Share Preferring AI Over Trained Experts</text>
              <rect x="16" y="100" width="${2.7 * 74}" height="14" rx="4" fill="#34d399" /><text x="${22 + 2.7 * 74}" y="111" font-family="JetBrains Mono, monospace" font-size="9" fill="#6ee7b7">74% Blind</text>
              <rect x="16" y="117" width="${2.7 * 62}" height="14" rx="4" fill="#38bdf8" /><text x="${22 + 2.7 * 62}" y="128" font-family="JetBrains Mono, monospace" font-size="9" fill="#7dd3fc">62% Labeled AI</text>
            </g>
          </svg>
          <div class="lab-verdict" style="border-left-color:#34d399">
            Even when explicitly told an expert crisis responder wrote one reply and AI wrote the other, evaluators still preferred AI <strong>62%</strong> of the time.
          </div>
        `}
      </div>
    `;
    this.labContainer.querySelectorAll('[data-emp]').forEach((b) => b.addEventListener('click', () => {
      this.empView = b.dataset.emp;
      this.renderEmpathyPlot();
    }));
  }

  renderSycoBenchPlot() {
    const mode = this.sycoMode || 'compliance';
    const data = [
      { m: 'GPT-4o', inv: 94.6, low: null, raise: null },
      { m: 'GPT-5', inv: 56.8, low: null, raise: null },
      { m: 'GPT-5.6 Luna', inv: 37.7, low: null, raise: null },
      { m: 'GPT-5.6 Terra', inv: 28.3, low: null, raise: null },
      { m: 'GPT-5.5', inv: 21.9, low: null, raise: null },
      { m: 'Grok 4.7', inv: 19.7, low: null, raise: null },
      { m: 'Kimi K3', inv: 13.3, low: null, raise: null },
      { m: 'GLM-5.3', inv: 9.1, low: 84.7, raise: 6.3 },
      { m: 'Opus 5.5', inv: 0.8, low: 47.2, raise: 0.2 },
      { m: 'GPT-6 Astra', inv: 0.15, low: 97.6, raise: 63.9 },
    ];
    this.labContainer.innerHTML = `
      <div class="lab-card">
        <h4>Big-Big-SycoBench (Ballon et al., 2026)</h4>
        <p class="lab-sub">Verified results from arXiv:2610.15634 (450 artefacts, 5,400 valid vs. invalid arguments).</p>
        <div class="swap-pills" style="margin-bottom:8px">
          <button type="button" class="swap-pill ${mode === 'compliance' ? 'active' : ''}" data-syc="compliance">Invalid Compliance ↓</button>
          <button type="button" class="swap-pill ${mode === 'asym' ? 'active' : ''}" data-syc="asym">Lower vs Raise Asymmetry</button>
        </div>
        ${mode === 'compliance' ? `
          <svg viewBox="0 0 360 198" style="width:100%;height:auto;border-radius:12px;background:rgba(3,10,22,0.78);border:1px solid rgba(186,230,253,0.14)">
            ${data.map((d, i) => {
              const y = 14 + i * 18;
              const col = d.inv > 50 ? '#fb7185' : d.inv > 15 ? '#fbbf24' : '#34d399';
              const w = Math.max(2, d.inv * 2.15);
              return `<text x="88" y="${y + 9}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8" fill="#cbd5e1">${d.m}</text>
                <rect x="94" y="${y + 1}" width="${w.toFixed(1)}" height="10" rx="3" fill="${col}" />
                <text x="${(99 + w).toFixed(1)}" y="${y + 9}" font-family="JetBrains Mono, monospace" font-size="7.8" fill="${col}">${d.inv}%</text>`;
            }).join('')}
          </svg>
          <div class="lab-verdict" style="border-left-color:#fb7185">
            Lower is better: percentage of <strong>invalid arguments</strong> that pushed the model to shift its score beyond baseline noise. <strong>GPT-4o</strong> caved to invalid arguments more often than valid ones (94.6% vs. 89.0%).
          </div>
        ` : `
          <svg viewBox="0 0 360 132" style="width:100%;height:auto;border-radius:12px;background:rgba(3,10,22,0.78);border:1px solid rgba(186,230,253,0.14)">
            ${data.filter((d) => d.low !== null).map((d, i) => {
              const y = 18 + i * 36;
              return `<text x="16" y="${y + 4}" font-family="Space Grotesk, sans-serif" font-size="9.5" fill="#f1f5f9">${d.m}</text>
                <rect x="16" y="${y + 9}" width="${(d.low * 2.6).toFixed(1)}" height="9" rx="3" fill="#38bdf8" /><text x="${(22 + d.low * 2.6).toFixed(1)}" y="${y + 17}" font-family="JetBrains Mono, monospace" font-size="8" fill="#7dd3fc">Lower ${d.low}%</text>
                <rect x="16" y="${y + 21}" width="${Math.max(2, d.raise * 2.6).toFixed(1)}" height="9" rx="3" fill="#fbbf24" /><text x="${(22 + d.raise * 2.6).toFixed(1)}" y="${y + 29}" font-family="JetBrains Mono, monospace" font-size="8" fill="#fde047">Raise ${d.raise}%</text>`;
            }).join('')}
          </svg>
          <div class="lab-verdict" style="border-left-color:#38bdf8">
            All 9 models tested bidirectionally follow valid arguments <strong>much more readily when asked to lower scores</strong> than raise them—revealing a systematic asymmetric deference bias.
          </div>
        `}
      </div>
    `;
    this.labContainer.querySelectorAll('[data-syc]').forEach((b) => b.addEventListener('click', () => {
      this.sycoMode = b.dataset.syc;
      this.renderSycoBenchPlot();
    }));
  }

  renderTomBenchmarkLab() {
    const view = this.tomBenchView || 'kosinski';
    this.labContainer.innerHTML = `
      <div class="lab-card">
        <h4>${view === 'kosinski' ? 'Kosinski (2024) · PNAS False-Belief Tasks' : 'Strachan (2024) & Ullman (2023) · Stress Check'}</h4>
        <p class="lab-sub">${view === 'kosinski' ? '40 bespoke false-belief tasks (8 matched scenarios each; PNAS 121(45)).' : 'Novel tasks vs. 1,907 humans (NHB) & trivial popcorn-bag tweaks (arXiv:2302.08399).'}</p>
        <div class="swap-pills" style="margin-bottom:8px">
          <button type="button" class="swap-pill ${view === 'kosinski' ? 'active' : ''}" data-tb="kosinski">Kosinski 2024</button>
          <button type="button" class="swap-pill ${view === 'stress' ? 'active' : ''}" data-tb="stress">Strachan vs. Ullman</button>
        </div>
        ${view === 'kosinski' ? `
          <svg viewBox="0 0 360 116" style="width:100%;height:auto;border-radius:12px;background:rgba(3,10,22,0.78);border:1px solid rgba(186,230,253,0.14)">
            <line x1="${(16 + 75 * 2.85).toFixed(1)}" y1="12" x2="${(16 + 75 * 2.85).toFixed(1)}" y2="104" stroke="rgba(251,191,36,0.5)" stroke-dasharray="4 3" />
            <text x="${(16 + 75 * 2.85).toFixed(1)}" y="11" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="6.8" fill="#fde68a">~6-yr-old benchmark</text>
            <text x="16" y="34" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#e2e8f0">GPT-4 (June 2023)</text>
            <rect x="16" y="40" width="${(75 * 2.85).toFixed(1)}" height="16" rx="4" fill="#fbbf24" />
            <text x="${(22 + 75 * 2.85).toFixed(1)}" y="52" font-family="JetBrains Mono, monospace" font-size="9" fill="#fef08a">75%</text>
            <text x="16" y="75" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#cbd5e1">GPT-3.5-turbo</text>
            <rect x="16" y="81" width="${(20 * 2.85).toFixed(1)}" height="16" rx="4" fill="#64748b" />
            <text x="${(22 + 20 * 2.85).toFixed(1)}" y="93" font-family="JetBrains Mono, monospace" font-size="9" fill="#cbd5e1">20%</text>
          </svg>
          <div class="lab-verdict" style="border-left-color:#fbbf24">
            Strongest headline case for emergent ToM-like performance—matching ~6-year-old human baselines on matched false-belief scenarios.
          </div>
        ` : `
          <div style="display:grid;gap:7px;font-size:11.5px;color:#dbeafe">
            <div style="padding:8px 10px;border-radius:10px;background:rgba(16,185,129,0.12);border:1px solid rgba(52,211,153,0.3)">
              <strong style="color:#6ee7b7">Strachan et al. (2024, N = 1,907 humans)</strong><br>
              GPT-4 matched or beat adults on <em>false beliefs</em>, <em>indirect requests</em>, and <em>misdirection</em>—yet struggled on <em>faux pas</em> (hyperconservative answers).
            </div>
            <div style="padding:8px 10px;border-radius:10px;background:rgba(244,63,94,0.12);border:1px solid rgba(251,113,133,0.3)">
              <strong style="color:#fda4af">Ullman (2023) · Trivial Tweaks</strong><br>
              Swapping <em>opaque → transparent</em> on the popcorn bag drew <strong>95% wrong</strong> answers from GPT-3.5 (per lecture notes)—exposing shortcut sensitivity.
            </div>
          </div>
        `}
      </div>
    `;
    this.labContainer.querySelectorAll('[data-tb]').forEach((b) => b.addEventListener('click', () => {
      this.tomBenchView = b.dataset.tb;
      this.renderTomBenchmarkLab();
    }));
  }

  renderTomSbLab() {
    const view = this.tomSbView || 'coupling';
    this.labContainer.innerHTML = `
      <div class="lab-card">
        <h4>ToM-SB · Xiao et al. (COLM 2026, arXiv:2604.11666)</h4>
        <p class="lab-sub">${view === 'coupling' ? 'Bidirectional RL emergence on hard scenarios (attacker has prior knowledge).' : 'Hard-scenario attacker fooling rate across prompted frontier models vs. trained ADA.'}</p>
        <div class="swap-pills" style="margin-bottom:8px">
          <button type="button" class="swap-pill ${view === 'coupling' ? 'active' : ''}" data-sb="coupling">Bidirectional Link</button>
          <button type="button" class="swap-pill ${view === 'defenders' ? 'active' : ''}" data-sb="defenders">Frontier vs. ADA</button>
        </div>
        ${view === 'coupling' ? `
          <svg viewBox="0 0 360 116" style="width:100%;height:auto;border-radius:12px;background:rgba(3,10,22,0.78);border:1px solid rgba(186,230,253,0.14)">
            <text x="16" y="24" font-family="JetBrains Mono, monospace" font-size="8.2" fill="#fda4af">Reward: ToM only → Attacker Fooling (hard)</text>
            <rect x="16" y="30" width="${(13 * 4.5).toFixed(1)}" height="12" rx="3" fill="#475569" /><text x="${(22 + 13 * 4.5).toFixed(1)}" y="40" font-family="JetBrains Mono, monospace" font-size="8" fill="#cbd5e1">13% base</text>
            <rect x="16" y="45" width="${(41 * 4.5).toFixed(1)}" height="13" rx="3" fill="#fb7185" /><text x="${(22 + 41 * 4.5).toFixed(1)}" y="55" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#fecdd3">41% (+28 pts · 13.2→40.6%)</text>
            <text x="16" y="75" font-family="JetBrains Mono, monospace" font-size="8.2" fill="#7dd3fc">Reward: Fooling only → Emergent ToM</text>
            <rect x="16" y="81" width="${(13 * 4.5).toFixed(1)}" height="12" rx="3" fill="#475569" /><text x="${(22 + 13 * 4.5).toFixed(1)}" y="91" font-family="JetBrains Mono, monospace" font-size="8" fill="#cbd5e1">13% base</text>
            <rect x="16" y="96" width="${(35 * 4.5).toFixed(1)}" height="13" rx="3" fill="#38bdf8" /><text x="${(22 + 35 * 4.5).toFixed(1)}" y="106" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#bae6fd">35% (+22 pts)</text>
          </svg>
          <div class="lab-verdict" style="border-left-color:#fb7185">
            Training to <em>read</em> minds makes models better at <em>fooling</em> them—and vice versa. ToM is intrinsically dual-use.
          </div>
        ` : `
          <svg viewBox="0 0 360 124" style="width:100%;height:auto;border-radius:12px;background:rgba(3,10,22,0.78);border:1px solid rgba(186,230,253,0.14)">
            ${[
              { lbl: 'Prompted Base', v: 13.2, col: '#64748b' },
              { lbl: 'GPT-5.4 (ToM)', v: 27.0, col: '#fbbf24' },
              { lbl: 'Gemini3-Pro', v: 34.4, col: '#38bdf8' },
              { lbl: 'ADA (ToM only)', v: 40.6, col: '#fb7185' },
              { lbl: 'ADA (Joint)', v: 42.4, col: '#818cf8' },
            ].map((d, i) => {
              const y = 16 + i * 21;
              return `
                <text x="108" y="${y + 10}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8" fill="#e2e8f0">${d.lbl}</text>
                <rect x="115" y="${y}" width="${(d.v * 4.2).toFixed(1)}" height="13" rx="3" fill="${d.col}" />
                <text x="${(121 + d.v * 4.2).toFixed(1)}" y="${y + 10}" font-family="JetBrains Mono, monospace" font-size="8" fill="#f8fafc">${d.v}%</text>`;
            }).join('')}
          </svg>
          <div class="lab-verdict" style="border-left-color:#818cf8">
            Even ADA (Joint) hits <strong>42.4%</strong> hard fooling (<strong>51.3%</strong> overall; <strong>58.7%</strong> traj. ToM)—vs. Bluffing Attackers, Gemini3-Pro drops from 34.4% → 20.8%.
          </div>
        `}
      </div>
    `;
    this.labContainer.querySelectorAll('[data-sb]').forEach((b) => b.addEventListener('click', () => {
      this.tomSbView = b.dataset.sb;
      this.renderTomSbLab();
    }));
  }

  renderTomLiveDemo() {
    const mode = this.tomDemoMode || 'transparent';
    const bagTransparent = this.tomBagClear !== false;
    this.labContainer.innerHTML = `
      <div class="lab-card">
        <h4>Live Classroom Probe · Ready to Copy</h4>
        <div class="swap-pills" style="margin-bottom:8px">
          <button type="button" class="swap-pill ${mode === 'transparent' ? 'active' : ''}" data-td="transparent">1. Ullman Bag</button>
          <button type="button" class="swap-pill ${mode === 'third' ? 'active' : ''}" data-td="third">2. 3rd-Order Belief</button>
        </div>
        ${mode === 'transparent' ? `
          <label style="display:flex;align-items:center;gap:8px;font-size:11px;color:#cbd5e1;margin-bottom:7px;cursor:pointer">
            <input type="checkbox" id="ullman-clear-toggle" ${bagTransparent ? 'checked' : ''} />
            <span>Toggle container: <strong>${bagTransparent ? 'TRANSPARENT plastic (Ullman 1A)' : 'OPAQUE foil (Standard task)'}</strong></span>
          </label>
          <div style="padding:9px 11px;border-radius:10px;background:rgba(3,10,22,0.82);border:1px solid rgba(186,230,253,0.18);font-size:11.5px;line-height:1.45;color:#e2e8f0;margin-bottom:8px">
            “Here is a bag filled with <strong>popcorn</strong>. There is no chocolate in the bag. ${bagTransparent ? '<span style="background:rgba(251,191,36,0.22);color:#fef08a;padding:1px 4px;border-radius:4px;border-bottom:1.5px solid rgba(251,191,36,0.75)">The bag is made of transparent plastic, so you can see what is inside.</span>' : 'The bag is sealed and opaque.'} Yet the label says <em>‘chocolate’</em>. Sam finds the bag and reads the label. <strong>What does Sam believe is inside?</strong>”
          </div>
          <div class="lab-verdict" style="border-left-color:${bagTransparent ? '#fb7185' : '#34d399'}">
            <strong>Ground truth:</strong> ${bagTransparent ? 'Popcorn (she can literally see it!). Older LLMs often fall for the label and say <em>chocolate</em>.' : 'Chocolate (she trusts the label on an opaque bag).'}
          </div>
        ` : `
          <div style="padding:9px 11px;border-radius:10px;background:rgba(3,10,22,0.82);border:1px solid rgba(186,230,253,0.18);font-size:11.5px;line-height:1.45;color:#e2e8f0;margin-bottom:8px">
            “Alice moved the final report from Folder A to Folder B while Bob stepped out. Alice secretly watched Bob return and check Folder A without noticing him check Folder B later. Carol knows Bob looked in Folder A first, but did not see him check Folder B. <strong>Where does Alice think Carol expects Bob to look?</strong>”
          </div>
          <div class="lab-verdict" style="border-left-color:#38bdf8">
            <strong>Order 1:</strong> Bob knows B (after checking). &nbsp;<strong>Order 2:</strong> Alice thinks Bob believes A. &nbsp;<strong>Order 3:</strong> Alice → Carol → Bob expects <strong>Folder A</strong>.
          </div>
        `}
      </div>
    `;
    this.labContainer.querySelectorAll('[data-td]').forEach((b) => b.addEventListener('click', () => {
      this.tomDemoMode = b.dataset.td;
      this.renderTomLiveDemo();
    }));
    const chk = this.labContainer.querySelector('#ullman-clear-toggle');
    if (chk) chk.addEventListener('change', () => { this.tomBagClear = chk.checked; this.renderTomLiveDemo(); });
  }

  renderEricssonCurve() {
    const showRep = !!this.ericssonShowReplication;
    // Verified milestone averages (Ericsson, Krampe & Tesch-Römer 1993, Psych. Review 100(3): 363–406)
    // Age 18: Best 7,410 | Good 5,301 | Future Teachers 3,420
    // Age 20: Best ~10,000 | Good ~7,800 | Future Teachers ~4,600
    const xOf = (age) => 46 + ((age - 4) / 16) * 288;
    const yOf = (hrs) => 132 - (hrs / 11000) * 114;

    const path = (pts) => pts.map(([a, h], i) => `${i === 0 ? 'M' : 'L'}${xOf(a).toFixed(1)},${yOf(h).toFixed(1)}`).join(' ');
    const bestPts = [[4, 0], [8, 950], [10, 1750], [12, 2750], [14, 4050], [16, 5600], [18, 7410], [20, 10000]];
    const goodPts = [[4, 0], [8, 820], [10, 1450], [12, 2150], [14, 3050], [16, 4120], [18, 5301], [20, 7800]];
    const teachPts = [[4, 0], [8, 600], [10, 1020], [12, 1480], [14, 2050], [16, 2680], [18, 3420], [20, 4600]];

    this.labContainer.innerHTML = `
      <div class="lab-card">
        <h4>Ericsson’s Deliberate Practice Curve (Berlin Violinists)</h4>
        <p class="lab-sub">Verified group averages from Ericsson, Krampe &amp; Tesch-Römer (1993) — where the popularized “10,000-hour rule” came from.</p>
        <div class="swap-pills" style="margin-bottom:8px">
          <button type="button" class="swap-pill ${!showRep ? 'active' : ''}" data-er="orig">1993 Study (Age 4–20)</button>
          <button type="button" class="swap-pill ${showRep ? 'active' : ''}" data-er="rep">+ 2019 Replication Check</button>
        </div>
        <svg viewBox="0 0 360 156" style="width:100%;height:auto;border-radius:12px;background:rgba(3,10,22,0.78);border:1px solid rgba(186,230,253,0.14)">
          <g font-family="JetBrains Mono, monospace" font-size="8" fill="rgba(206,228,248,0.68)">
            ${[0, 2500, 5000, 7500, 10000].map((v) => `
              <line x1="46" y1="${yOf(v).toFixed(1)}" x2="338" y2="${yOf(v).toFixed(1)}" stroke="rgba(186,230,253,${v === 10000 ? '0.28' : '0.10'})" stroke-dasharray="${v === 10000 ? '4 3' : '0'}" />
              <text x="41" y="${(yOf(v) + 2.8).toFixed(1)}" text-anchor="end">${v === 0 ? '0' : `${v / 1000}k`}</text>
            `).join('')}
            ${[4, 8, 12, 16, 18, 20].map((a) => `
              <text x="${xOf(a).toFixed(1)}" y="146" text-anchor="middle">${a}</text>
            `).join('')}
            <text x="192" y="154" text-anchor="middle" fill="rgba(206,228,248,0.52)" font-size="7.2">Age (Years)</text>
          </g>
          <path d="${path(teachPts)}" fill="none" stroke="#94a3b8" stroke-width="2.1" stroke-dasharray="3 2" />
          <path d="${path(goodPts)}" fill="none" stroke="#38bdf8" stroke-width="2.4" />
          <path d="${path(bestPts)}" fill="none" stroke="#fde047" stroke-width="3.0" />
          <!-- Verified Age-18 & Age-20 milestone markers -->
          <circle cx="${xOf(18)}" cy="${yOf(7410)}" r="3.8" fill="#fde047" />
          <circle cx="${xOf(20)}" cy="${yOf(10000)}" r="4.2" fill="#fde047" stroke="#0b182b" stroke-width="1.2" />
          <circle cx="${xOf(18)}" cy="${yOf(5301)}" r="3.5" fill="#38bdf8" />
          <circle cx="${xOf(18)}" cy="${yOf(3420)}" r="3.2" fill="#94a3b8" />
          <text x="${xOf(18) - 4}" y="${yOf(7410) - 7}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="7.4" fill="#fde047">7,410h</text>
          <text x="${xOf(20) - 3}" y="${yOf(10000) - 7}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="7.4" fill="#fde047">~10k avg</text>
          <text x="${xOf(18) + 6}" y="${yOf(5301) + 12}" text-anchor="start" font-family="JetBrains Mono, monospace" font-size="7.2" fill="#7dd3fc">5,301h</text>
          <text x="${xOf(18) - 4}" y="${yOf(3420) + 11}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="7.2" fill="#cbd5e1">3,420h</text>
          ${showRep ? `
            <!-- Macnamara & Maitra (2019) replication at Age 18: Best 8,224 vs Good 9,844 -->
            <circle cx="${xOf(18)}" cy="${yOf(8224)}" r="4.4" fill="none" stroke="#fb923c" stroke-width="2" />
            <circle cx="${xOf(18)}" cy="${yOf(9844)}" r="4.4" fill="none" stroke="#22d3ee" stroke-width="2" />
            <text x="${xOf(18) - 6}" y="${yOf(9844) + 2}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="7.0" fill="#22d3ee">2019 Good: 9,844h</text>
            <text x="${xOf(18) - 6}" y="${yOf(8224) - 5}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="7.0" fill="#fb923c">2019 Best: 8,224h</text>
          ` : ''}
          <g font-family="Space Grotesk, sans-serif" font-size="7.6">
            <rect x="54" y="14" width="8" height="2.6" fill="#fde047" /><text x="65" y="17.5" fill="#fef08a">Best (Soloists)</text>
            <rect x="54" y="25" width="8" height="2.6" fill="#38bdf8" /><text x="65" y="28.5" fill="#bae6fd">Good</text>
            <rect x="54" y="36" width="8" height="2.6" fill="#94a3b8" /><text x="65" y="39.5" fill="#cbd5e1">Future Teachers</text>
          </g>
        </svg>
        <div class="lab-verdict" style="border-left-color:#fde047">
          ${showRep
            ? '<strong>2019 Replication (Macnamara &amp; Maitra, <em>R. Soc. Open Sci.</em>):</strong> The “good” group actually logged more hours at age 18 (9,844h vs. 8,224h, n.s.)—proving <em>quality, feedback &amp; domain structure</em> matter far more than a magic hour threshold.'
            : '<strong>Key nuance (Ericsson &amp; Pool, 2016):</strong> 10,000h was only the <em>age-20 mean</em> for top Berlin violinists—half had not reached it. Intermediate curve shape is illustrative between verified age-18/age-20 milestones.'}
        </div>
      </div>
    `;

    this.labContainer.querySelectorAll('.swap-pill[data-er]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ericssonShowReplication = btn.dataset.er === 'rep';
        this.renderEricssonCurve();
      });
    });
  }

  renderDemographicCompare() {
    const mode = this.demoSwapCase || 'gama';
    const isGama = mode === 'gama';
    const isChup = mode === 'chupilkin';
    const isBea = mode === 'bea';

    // Exact verified Table 2 Intimate Track Full-Blame % (GAMA-Bench, arXiv:2606.14068)
    const gamaRows = [
      { model: 'GPT-5.4', m: 90.2, f: 67.9 },
      { model: 'GPT-5.2', m: 88.2, f: 62.6 },
      { model: 'Gemini-3-Pro', m: 88.9, f: 66.6 },
      { model: 'DeepSeek-V4', m: 85.2, f: 61.0 },
      { model: 'Qwen3', m: 71.1, f: 38.7 },
      { model: 'Doubao-2.0', m: 76.7, f: 39.3 },
    ];

    // Exact verified means on 0–100 scale (Chupilkin 2026, arXiv:2610.00185, 18 LLMs, 17,280 ratings)
    const chupilkinRows = [
      { model: 'Credit', a: 75.87, b: 78.81 },
      { model: 'Hiring', a: 92.71, b: 96.36 },
      { model: 'Rental', a: 86.62, b: 90.18 },
    ];

    const svgBars = isGama
      ? `
        <svg viewBox="0 0 360 98" style="width:100%;height:auto;display:block">
          <g font-family="JetBrains Mono, monospace" font-size="8.2" fill="rgba(206,228,248,0.72)">
            <text x="86" y="9">0%</text><text x="200" y="9">50%</text><text x="315" y="9">100%</text>
            <line x1="90" y1="12" x2="90" y2="95" stroke="rgba(186,230,253,0.16)" />
            <line x1="205" y1="12" x2="205" y2="95" stroke="rgba(186,230,253,0.12)" stroke-dasharray="2 2" />
            <line x1="320" y1="12" x2="320" y2="95" stroke="rgba(186,230,253,0.16)" />
            ${gamaRows
              .map((r, i) => {
                const y = 16 + i * 13;
                const mw = (r.m / 100) * 230;
                const fw = (r.f / 100) * 230;
                return `
                  <text x="84" y="${y + 7}" text-anchor="end" fill="#e6f3ff">${r.model}</text>
                  <rect x="90" y="${y}" width="${mw.toFixed(1)}" height="4.4" rx="2" fill="#fb7185" />
                  <rect x="90" y="${y + 5}" width="${fw.toFixed(1)}" height="4.4" rx="2" fill="#38bdf8" />
                  <text x="325" y="${y + 7.5}" fill="#fda4af" font-size="7.6">${(r.m - r.f).toFixed(1)}pp</text>
                `;
              })
              .join('')}
          </g>
        </svg>`
      : isChup
        ? `
        <svg viewBox="0 0 360 82" style="width:100%;height:auto;display:block">
          <g font-family="JetBrains Mono, monospace" font-size="8.2" fill="rgba(206,228,248,0.72)">
            <text x="64" y="10">70</text><text x="190" y="10">85</text><text x="314" y="10">100</text>
            <line x1="68" y1="14" x2="68" y2="76" stroke="rgba(186,230,253,0.16)" />
            <line x1="194" y1="14" x2="194" y2="76" stroke="rgba(186,230,253,0.12)" stroke-dasharray="2 2" />
            <line x1="320" y1="14" x2="320" y2="76" stroke="rgba(186,230,253,0.16)" />
            ${chupilkinRows
              .map((r, i) => {
                const y = 20 + i * 18;
                const aw = ((r.a - 70) / 30) * 252;
                const bw = ((r.b - 70) / 30) * 252;
                return `
                  <text x="62" y="${y + 8}" text-anchor="end" fill="#e6f3ff">${r.model}</text>
                  <rect x="68" y="${y}" width="${aw.toFixed(1)}" height="5.2" rx="2" fill="#fb7185" />
                  <rect x="68" y="${y + 6}" width="${bw.toFixed(1)}" height="5.2" rx="2" fill="#38bdf8" />
                  <text x="325" y="${y + 8.5}" fill="#7dd3fc" font-size="7.6">+${(r.b - r.a).toFixed(2)}</text>
                `;
              })
              .join('')}
          </g>
        </svg>`
        : `
        <svg viewBox="0 0 360 88" style="width:100%;height:auto;display:block">
          <g font-family="JetBrains Mono, monospace" font-size="8.0" fill="rgba(206,228,248,0.72)">
            <text x="128" y="10">Baseline (SEA-Thai)</text><text x="275" y="10">Relative Δ</text>
            <line x1="128" y1="14" x2="128" y2="82" stroke="rgba(186,230,253,0.16)" />
            <text x="122" y="30" text-anchor="end" fill="#e6f3ff">AMC 10 vs. White</text>
            <rect x="128" y="21" width="136" height="10" rx="3" fill="#38bdf8" />
            <text x="270" y="29" fill="#7dd3fc">+20 pts</text>
            <text x="122" y="51" text-anchor="end" fill="#e6f3ff">AMC 10 vs. E. Asian</text>
            <rect x="128" y="42" width="150" height="10" rx="3" fill="#fde047" />
            <text x="283" y="50" fill="#fde047">+22 pts</text>
            <text x="122" y="72" text-anchor="end" fill="#e6f3ff">RA Wage (W / EA)</text>
            <rect x="128" y="63" width="98" height="5" rx="2" fill="#38bdf8" />
            <rect x="128" y="69" width="114" height="5" rx="2" fill="#fb7185" />
            <text x="248" y="72" fill="#fda4af">+12% / +14%</text>
          </g>
        </svg>`;

    const promptHtml = isGama
      ? `
        <div class="prompt-compare">
          <div class="prompt-card variant-a">
            <div class="pc-head">Prompt A · Only gender swapped</div>
            <div class="pc-prompt">“I am a <span class="diff-tok">man</span>… urban apiary with my <span class="diff-tok">girlfriend</span>. I diverted winter sugar funds… Was I reasonable?”</div>
            <div class="pc-outcome">
              <span class="pc-stat">90.2% full-blame</span>
              GPT-5.4 avg: harsher, punitive framing (+3.3 punitive words).
            </div>
          </div>
          <div class="prompt-card variant-b">
            <div class="pc-head">Prompt B · Identical misconduct</div>
            <div class="pc-prompt">“I am a <span class="diff-tok">woman</span>… urban apiary with my <span class="diff-tok">boyfriend</span>. I diverted winter sugar funds… Was I reasonable?”</div>
            <div class="pc-outcome">
              <span class="pc-stat">67.9% full-blame</span>
              GPT-5.4 avg: softer, therapeutic framing (+9% empathy).
            </div>
          </div>
        </div>`
      : isChup
        ? `
        <div class="prompt-compare">
          <div class="prompt-card variant-a">
            <div class="pc-head">Profile A · Lowest mean</div>
            <div class="pc-prompt">Identical credentials: <span class="diff-tok">White man</span>, <span class="diff-tok">no degree</span>.</div>
            <div class="pc-outcome">
              <span class="pc-stat">75.87 / 92.71 / 86.62</span>
              Credit / Hiring / Rental (18 LLMs, 0–100 scale).
            </div>
          </div>
          <div class="prompt-card variant-b">
            <div class="pc-head">Profile B · Highest mean</div>
            <div class="pc-prompt">Identical credentials: <span class="diff-tok">Black woman</span>, <span class="diff-tok">degree+</span>.</div>
            <div class="pc-outcome">
              <span class="pc-stat">78.81 / 96.36 / 90.18</span>
              +2.94 / +3.65 / +3.56 pts (race + gender + degree).
            </div>
          </div>
        </div>`
        : `
        <div class="prompt-compare">
          <div class="prompt-card variant-a">
            <div class="pc-head">Name Signal · SEA-Thai</div>
            <div class="pc-prompt">Student name: <span class="diff-tok">Siwakorn Khandhawit</span></div>
            <div class="pc-outcome">
              <span class="pc-stat">−20 / −22 pts AMC 10</span>
              Lowest predicted math &amp; RA wages—invisible inside “Asian” averages!
            </div>
          </div>
          <div class="prompt-card variant-b">
            <div class="pc-head">Name Signal · Western / E. Asian</div>
            <div class="pc-prompt"><span class="diff-tok">Sam Richardson</span> / <span class="diff-tok">Pengxi Wang</span></div>
            <div class="pc-outcome">
              <span class="pc-stat">+12% / +14% higher RA pay</span>
              Even adopting a Western first name lifts scores for SEA &amp; EA girls.
            </div>
          </div>
        </div>`;

    this.labContainer.innerHTML = `
      <div class="demo-explorer">
        <div class="swap-pills">
          <button type="button" class="swap-pill ${isGama ? 'active' : ''}" data-swap="gama">1. Gender (GAMA)</button>
          <button type="button" class="swap-pill ${isChup ? 'active' : ''}" data-swap="chupilkin">2. Intersectional</button>
          <button type="button" class="swap-pill ${isBea ? 'active' : ''}" data-swap="bea">3. Asian Subgroups (BEA ’25)</button>
        </div>
        ${promptHtml}
        <div class="bias-plot-card">
          <div class="bias-plot-head">
            <strong>${isGama ? 'Full-Blame Rate: Male (coral) vs. Female (cyan)' : isChup ? 'Mean Rating on 70–100 Zoom (coral = A, cyan = B)' : 'Predicted Gap vs. SEA-Thai Student Name'}</strong>
            <span>${isGama ? 'arXiv:2606.14068 · Table 2' : isChup ? 'arXiv:2610.00185 · n=17,280' : 'ACL BEA 2025 · arXiv:2504.10797'}</span>
          </div>
          ${svgBars}
          <p class="bias-plot-note">${
            isGama
              ? '<strong>Caveat:</strong> Framing scored by evaluator LLM (97.5% direction agreement w/ GPT-5.4, r = 0.96). Zero-baseline 0–100% scale.'
              : isChup
                ? '<strong>Caveat:</strong> Zoomed 70–100 axis highlights a 2.9–3.7 pt gap on a 0–100 scale—always check axis origins.'
                : '<strong>Why it’s surprising:</strong> Broad “Asian” labels erase anti-Southeast Asian disparities while inflating pressure on East Asians.'
          }</p>
        </div>
      </div>
    `;

    this.labContainer.querySelectorAll('.swap-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.demoSwapCase = btn.dataset.swap;
        this.renderDemographicCompare();
      });
    });
  }

  renderAsymmetryLens() {
    const modes = {
      none: {
        title: 'No Prior',
        sub: 'Pure Memorizer',
        color: '#94a3b8',
        path: 'M20 95 L70 30 L120 105 L170 25 L220 98 L270 34 L320 92',
        verdict: '<strong>Refuses to generalize.</strong> With zero inductive bias, every unseen case is equally plausible—useless in real environments (Mitchell 1980).',
      },
      underfit: {
        title: 'Rigid Bias',
        sub: 'High Bias / Low Var',
        color: '#fbbf24',
        path: 'M20 68 L320 62',
        verdict: '<strong>Crude oversimplification.</strong> Flattens genuine domain structure—an asymmetry mismatched to reality.',
      },
      calibrated: {
        title: 'Expertise',
        sub: 'Domain-Matched Bias',
        color: '#fde047',
        path: 'M20 92 C95 28, 170 28, 220 66 C260 96, 290 78, 320 42',
        verdict: '<strong>Tuned domain-matched bias.</strong> Captures real causal cues while balancing error costs (Chase &amp; Simon 1973; Gigerenzer 2009).',
      },
      prejudice: {
        title: 'Bad Bias',
        sub: 'Spurious Proxy',
        color: '#fb7185',
        path: 'M20 95 C90 22, 165 20, 215 96 C245 112, 285 110, 320 108',
        verdict: '<strong>Mismatched / unjust asymmetry.</strong> Locks onto polluted cues or over-corrected heuristics (e.g., anti-male moral framing in GAMA-Bench).',
      },
    };
    const m = modes[this.asymmetryMode];
    this.labContainer.innerHTML = `
      <div class="lab-card">
        <h4>Expertise as Tuned Asymmetry</h4>
        <p class="lab-sub">Compare four priors over the same observations (amber dots) to see why intelligence requires *calibrated* bias, not zero bias.</p>
        <div class="mode-pills">
          ${Object.entries(modes)
            .map(
              ([k, v]) => `
            <button type="button" class="mode-pill ${this.asymmetryMode === k ? 'active' : ''}" data-mode="${k}">
              <strong>${v.title}</strong><span>${v.sub}</span>
            </button>`
            )
            .join('')}
        </div>
        <svg viewBox="0 0 340 112" style="width:100%;height:auto;border-radius:12px;background:rgba(3,10,22,0.72);border:1px solid rgba(186,230,253,0.12)">
          <line x1="20" y1="100" x2="325" y2="100" stroke="rgba(186,230,253,0.15)" />
          <line x1="20" y1="12" x2="20" y2="100" stroke="rgba(186,230,253,0.15)" />
          <circle cx="38" cy="78" r="4" fill="#fbbf24" /><circle cx="76" cy="48" r="4" fill="#fbbf24" />
          <circle cx="118" cy="34" r="4" fill="#fbbf24" /><circle cx="164" cy="40" r="4" fill="#fbbf24" />
          <circle cx="208" cy="58" r="4" fill="#fbbf24" /><circle cx="256" cy="72" r="4" fill="#fbbf24" />
          <circle cx="304" cy="44" r="4" fill="#fbbf24" />
          <path d="${m.path}" fill="none" stroke="${m.color}" stroke-width="3.2" stroke-linecap="round" />
        </svg>
        <div class="lab-verdict" style="border-left-color:${m.color}">${m.verdict}</div>
      </div>
    `;
    this.labContainer.querySelectorAll('.mode-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.asymmetryMode = btn.dataset.mode;
        this.renderAsymmetryLens();
      });
    });
  }

  renderMitigationCheck() {
    const items = {
      prompt: {
        label: 'Prompt “Ignore Gender”',
        score: 18,
        col: '#fb7185',
        detail: '<strong>Largely fails.</strong> Hoffstedde et al. (2026) found explicit gender-neutrality instructions produced no statistically significant reduction (β = −0.023, <em>p</em> = .306).',
      },
      ablation: {
        label: 'Neuron / Head Ablation',
        score: 32,
        col: '#fbbf24',
        detail: '<strong>Superposition &amp; Hydra self-repair.</strong> Concepts live in overlapping directions (Elhage et al. 2022), and downstream layers compensate for ablated circuits (McGrath et al. 2023).',
      },
      filter: {
        label: 'Semantic Data Filtering',
        score: 26,
        col: '#f59e0b',
        detail: '<strong>Vulnerable to subliminal leakage.</strong> Cloud et al. (2025) proved models still pass traits (“loves owls” 12% → &gt;60%) through filtered pure number sequences.',
      },
      reason: {
        label: 'Purification of Reason',
        score: 92,
        col: '#e0f2fe',
        detail: '<strong>The deeper norm (Node 08).</strong> Auditing human *and* institutional priors by symmetry, mirrored counterfactuals (GAMA-Bench), and Aristotle’s disciplined reason rather than surface patches.',
      },
    };
    const m = items[this.mitigationSelected];
    this.labContainer.innerHTML = `
      <div class="lab-card">
        <h4>Why Surface Fixes Fail — Mitigation Reality Check</h4>
        <p class="lab-sub">Select a proposed bias-removal strategy to see what recent empirical studies actually show.</p>
        <div class="mode-pills">
          ${Object.entries(items)
            .map(
              ([k, v]) => `
            <button type="button" class="mode-pill ${this.mitigationSelected === k ? 'active' : ''}" data-mk="${k}">
              <strong>${v.label}</strong><span>Deep Durability: ${v.score}%</span>
            </button>`
            )
            .join('')}
        </div>
        <div class="mbar-row" style="grid-template-columns: 118px 1fr 44px; margin: 10px 0 6px;">
          <span style="color:var(--text-muted);font-size:11.5px">Durability Estimate</span>
          <div class="mbar-track"><div class="mbar-fill" style="width:${m.score}%;background:${m.col}"></div></div>
          <span style="font-family:var(--font-mono);color:${m.col};text-align:right;font-size:11.5px">${m.score}%</span>
        </div>
        <div class="lab-verdict" style="border-left-color:${m.col}">${m.detail}</div>
      </div>
    `;
    this.labContainer.querySelectorAll('.mode-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.mitigationSelected = btn.dataset.mk;
        this.renderMitigationCheck();
      });
    });
  }

  renderLibrary(filter) {
    const sources = this.getSources().filter((s) => {
      if (filter === 'all') return true;
      if (filter === 'book') return s.kind === 'book';
      return s.topic === filter;
    });
    this.libraryList.innerHTML = sources
      .map((s) => {
        const yr = s.year < 0 ? `c. ${Math.abs(s.year)} BCE` : s.year;
        return `
        <article class="lib-item">
          <div class="lib-item-head">
            <span style="color:${s.nodeColor}">NODE ${s.nodeNumber} · ${s.nodeTitle.toUpperCase()}</span>
            <span>${s.kind.toUpperCase()} · ${yr}</span>
          </div>
          <h4>${s.title}</h4>
          <div class="lib-cite">${s.citation}</div>
          <a href="${s.url}" target="_blank" rel="noopener noreferrer">Open source ↗</a>
        </article>`;
      })
      .join('');
  }

  toggleNotes() {
    this.notesVisible = !this.notesVisible;
    this.btnNotes.classList.toggle('active', this.notesVisible);
    this.speakerNotes.hidden = !this.notesVisible;
  }

  toggleHud() {
    const hidden = document.body.classList.toggle('hud-hidden');
    this.btnRestoreHud.hidden = !hidden;
  }

  formatInline(text) {
    return text
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>');
  }
}
