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

    this.cacheDom();
    this.buildDock();
    this.renderLibrary('all');
    this.bindEvents();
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

    LECTURE_NODES.forEach((node, idx) => {
      // Visual split divider between Half I (warm) and Half II (cool) right inside the bottom dock!
      if (idx === 4) {
        const sep = document.createElement('span');
        sep.className = 'dock-half-sep';
        sep.title = 'Half I (Warm: Expertise & Creativity) | Half II (Cool: AI Bias & Pure Reason)';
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

    this.libraryCount.textContent = String(getAllSources().length);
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
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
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
    const node = LECTURE_NODES[idx];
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

    this.panelIndex.textContent = `${node.number} / ${String(LECTURE_NODES.length).padStart(2, '0')}`;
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
    this.panelPoints.innerHTML = node.points
      .map(
        (pt) => `
        <article class="point-card">
          <h4>${pt.label}</h4>
          <p>${this.formatInline(pt.body)}</p>
        </article>
      `
      )
      .join('');

    // Modular 3D paper/excerpt deck for ANY node registered in PAPER_DECKS
    const deck = PAPER_DECKS[node.id] || null;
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

    // Media tab
    this.mediaPoster.src = node.media.poster;
    this.mediaPoster.alt = node.media.title;
    this.reelTitle.textContent = node.media.title;
    this.reelDesc.textContent = node.media.desc;
    this.reelDuration.textContent = node.media.duration;
    this.mediaNote.innerHTML = this.formatInline(node.media.note);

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

    this.speakerNotesText.innerHTML = this.formatInline(PRESENTER_NOTES[node.id] || '');
    this.speakerNotes.hidden = !this.notesVisible;
    const nextNode = LECTURE_NODES[(idx + 1) % LECTURE_NODES.length];
    this.panelNextHint.textContent =
      idx === LECTURE_NODES.length - 1
        ? 'Loop → Half I: Expertise'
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
      this.openNode(delta > 0 ? 0 : LECTURE_NODES.length - 1, true);
      return;
    }
    const next = (this.currentIndex + delta + LECTURE_NODES.length) % LECTURE_NODES.length;
    this.openNode(next, true);
  }

  switchTab(tabId) {
    if (tabId === 'lab' && this.tabLabBtn.hidden) tabId = 'brief';
    if (tabId === 'pdf' && this.tabPdfBtn.hidden) tabId = 'brief';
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

  openPdfLightbox() {
    this.renderPdfPage(this.currentPdfPage, false);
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
          <p class="pc-claim">${this.formatInline(p.claim)}</p>
          <div class="pc-hook"><strong>Lecture Hook:</strong> ${this.formatInline(p.hook)}</div>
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
    const node = LECTURE_NODES[this.currentIndex];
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
    if (type === 'asymmetry-lens') this.renderAsymmetryLens();
    else if (type === 'demographic-compare') this.renderDemographicCompare();
    else if (type === 'mitigation-check') this.renderMitigationCheck();
  }

  renderDemographicCompare() {
    const isGama = this.demoSwapCase === 'gama';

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
      : `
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
      : `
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
        </div>`;

    this.labContainer.innerHTML = `
      <div class="demo-explorer">
        <div class="swap-pills">
          <button type="button" class="swap-pill ${isGama ? 'active' : ''}" data-swap="gama">1. Gender Swap (GAMA-Bench)</button>
          <button type="button" class="swap-pill ${!isGama ? 'active' : ''}" data-swap="chupilkin">2. Intersectional (Oxford 2026)</button>
        </div>
        ${promptHtml}
        <div class="bias-plot-card">
          <div class="bias-plot-head">
            <strong>${isGama ? 'Full-Blame Rate: Male (coral) vs. Female (cyan)' : 'Mean Rating on 70–100 Zoom (coral = A, cyan = B)'}</strong>
            <span>${isGama ? 'arXiv:2606.14068 · Table 2' : 'arXiv:2610.00185 · n=17,280'}</span>
          </div>
          ${svgBars}
          <p class="bias-plot-note">${
            isGama
              ? '<strong>Caveat:</strong> Framing scored by evaluator LLM (97.5% direction agreement w/ GPT-5.4, r = 0.96). Zero-baseline 0–100% scale.'
              : '<strong>Caveat:</strong> Zoomed 70–100 axis highlights a 2.9–3.7 pt gap on a 0–100 scale—always check axis origins.'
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
    const sources = getAllSources().filter((s) => {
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
