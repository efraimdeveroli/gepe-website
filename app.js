/* ==========================================================================
   GEPE — 3-Act 2027 Scroll Choreography & PFP Maker Controller
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // =========================================================================
  // 1. PROMINENT 3-ACT 2027 SCROLL HERO ENGINE (GPU transform/opacity only)
  // =========================================================================

  const heroTrack = document.getElementById('hero-track');
  const progressBar = document.getElementById('scroll-progress-bar');
  const railFill = document.getElementById('rail-fill');
  const railPct = document.getElementById('rail-pct');
  const railSteps = document.querySelectorAll('.rail-step');
  const scrollBanner = document.getElementById('hero-scroll-banner');
  const actLabel = document.getElementById('hero-act-label');
  const copyStage = document.getElementById('hero-copy-stage');
  const speechBubble = document.getElementById('gepe-speech-bubble');
  const gepeWrap = document.getElementById('gepe-hero-wrap');

  const L = {
    sunsetWash: document.querySelector('[data-layer="sunset-wash"]'),
    sun: document.querySelector('[data-layer="sun"]'),
    cloudA: document.querySelector('[data-layer="cloud-a"]'),
    cloudB: document.querySelector('[data-layer="cloud-b"]'),
    cloudC: document.querySelector('[data-layer="cloud-c"]'),
    yearMonument: document.querySelector('[data-layer="year-monument"]'),
    hillsBack: document.querySelector('[data-layer="hills-back"]'),
    hillsFront: document.querySelector('[data-layer="hills-front"]'),
    stamp1: document.querySelector('[data-layer="stamp-1"]'),
    stamp2: document.querySelector('[data-layer="stamp-2"]'),
    stamp3: document.querySelector('[data-layer="stamp-3"]'),
    copyCard: document.querySelector('[data-layer="copy-card"]'),
  };

  let targetProgress = 0;
  let smoothProgress = 0;
  let pointerX = 0;
  let pointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;
  let lastAct = 1;

  function clamp01(v) {
    return Math.min(1, Math.max(0, v));
  }

  function computeScrollTargets() {
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const totalProgress = clamp01(scrollY / docHeight);

    if (progressBar) {
      progressBar.style.transform = `scaleX(${totalProgress.toFixed(4)})`;
    }

    if (!heroTrack) return;
    const rect = heroTrack.getBoundingClientRect();
    const scrollableHero = Math.max(1, heroTrack.offsetHeight * 0.85);
    targetProgress = clamp01(-rect.top / scrollableHero);
  }

  function tickHeroAnimation() {
    smoothProgress += (targetProgress - smoothProgress) * 0.11;
    smoothPointerX += (pointerX - smoothPointerX) * 0.08;
    smoothPointerY += (pointerY - smoothPointerY) * 0.08;

    const p = smoothProgress;

    if (!prefersReducedMotion) {
      // Sunset wash swells in during Act II (2027 rise)
      if (L.sunsetWash) {
        const wash = clamp01((p - 0.18) / 0.45);
        L.sunsetWash.style.opacity = (wash * 0.94).toFixed(3);
      }

      // Comic sun arcs dramatically across the sky
      if (L.sun) {
        L.sun.style.transform = `translate3d(${(-p * 110).toFixed(1)}px, ${(p * 65 - 10).toFixed(1)}px, 0) scale(${(1 + p * 0.22).toFixed(3)})`;
      }

      // Clouds part left and right
      if (L.cloudA) {
        L.cloudA.style.transform = `translate3d(${(-p * 190 + smoothPointerX * -8).toFixed(1)}px, ${(-p * 30).toFixed(1)}px, 0)`;
      }
      if (L.cloudB) {
        L.cloudB.style.transform = `translate3d(${(p * 140 + smoothPointerX * -12).toFixed(1)}px, ${(-p * 48).toFixed(1)}px, 0)`;
      }
      if (L.cloudC) {
        L.cloudC.style.transform = `translate3d(${(p * 210 + smoothPointerX * -6).toFixed(1)}px, ${(-p * 20).toFixed(1)}px, 0)`;
      }

      // COLOSSAL "2027" MONUMENT rises from behind the hills and zooms past
      if (L.yearMonument) {
        const rise = clamp01((p - 0.08) / 0.55);
        const yOff = 260 - rise * 285 - p * 45;
        const sc = 0.7 + rise * 0.42 + Math.max(0, p - 0.65) * 0.45;
        const op = clamp01((p - 0.05) / 0.22);
        L.yearMonument.style.transform = `translate3d(0, ${yOff.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;
        L.yearMonument.style.opacity = op.toFixed(3);
      }

      // Back & front rolling Pepe meadow hills move at distinct parallax depths
      if (L.hillsBack) {
        L.hillsBack.style.transform = `translate3d(${(smoothPointerX * -8).toFixed(1)}px, ${(36 - p * 68).toFixed(1)}px, 0) scale(${(1 + p * 0.06).toFixed(3)})`;
      }
      if (L.hillsFront) {
        L.hillsFront.style.transform = `translate3d(${(smoothPointerX * -18).toFixed(1)}px, ${(44 - p * 110).toFixed(1)}px, 0) scale(${(1 + p * 0.1).toFixed(3)})`;
      }

      // HERO GEPE surges dramatically forward with spring pointer tilt
      if (gepeWrap) {
        const gx = -p * 56 + smoothPointerX * 18;
        const gy = 18 - p * 54 + smoothPointerY * 14;
        const gScale = 0.94 + p * 0.3;
        const gRot = -2 + p * 6.5 + smoothPointerX * 3;
        gepeWrap.style.transform = `translate3d(${gx.toFixed(1)}px, ${gy.toFixed(1)}px, 0) scale(${gScale.toFixed(3)}) rotate(${gRot.toFixed(2)}deg)`;
      }

      // Flying comic stamps sweep in during Act II & III
      if (L.stamp1) {
        const s1 = clamp01((p - 0.24) / 0.28);
        L.stamp1.style.opacity = s1.toFixed(3);
        L.stamp1.style.transform = `translate3d(${((1 - s1) * -90).toFixed(1)}px, ${(-p * 32).toFixed(1)}px, 0) rotate(${(-6 + s1 * 3).toFixed(1)}deg)`;
      }
      if (L.stamp2) {
        const s2 = clamp01((p - 0.42) / 0.28);
        L.stamp2.style.opacity = s2.toFixed(3);
        L.stamp2.style.transform = `translate3d(${((1 - s2) * 90).toFixed(1)}px, ${(-p * 44).toFixed(1)}px, 0) rotate(${(5 - s2 * 8).toFixed(1)}deg)`;
      }
      if (L.stamp3) {
        const s3 = clamp01((p - 0.52) / 0.28);
        L.stamp3.style.opacity = s3.toFixed(3);
        L.stamp3.style.transform = `translate3d(${((1 - s3) * -60).toFixed(1)}px, ${(-p * 36).toFixed(1)}px, 0) rotate(${(3 - s3 * 5).toFixed(1)}deg)`;
      }

      if (L.copyCard && window.innerWidth > 960) {
        L.copyCard.style.transform = `translate3d(0, ${(-p * 24).toFixed(1)}px, 0)`;
      }
    }

    // Update prominent scroll rail & bottom scroll banner
    if (railFill) {
      railFill.style.transform = `scaleY(${p.toFixed(4)})`;
    }
    if (railPct) {
      railPct.textContent = `${Math.round(p * 100)}%`;
    }
    if (scrollBanner) {
      scrollBanner.classList.toggle('is-hidden', p > 0.22);
    }

    // 3-Act narrative progression
    const act = p < 0.33 ? 1 : p < 0.68 ? 2 : 3;
    if (act !== lastAct) {
      lastAct = act;
      if (copyStage) copyStage.setAttribute('data-act', String(act));
      if (actLabel) {
        actLabel.textContent =
          act === 1
            ? 'ACT 01 // FEELS GOAT MAN'
            : act === 2
              ? 'ACT 02 // 2027 IS OURS'
              : 'ACT 03 // DRESS THE GOAT';
      }
      if (speechBubble) {
        speechBubble.textContent =
          act === 1
            ? 'feels goat man.'
            : act === 2
              ? '2027 is my year.'
              : 'dress me up below.';
      }
      railSteps.forEach((step) => {
        const idx = Number(step.getAttribute('data-step'));
        step.classList.toggle('is-active', idx <= act);
      });
    }

    requestAnimationFrame(tickHeroAnimation);
  }

  window.addEventListener('scroll', computeScrollTargets, { passive: true });
  window.addEventListener('resize', computeScrollTargets, { passive: true });

  if (finePointer && !prefersReducedMotion) {
    window.addEventListener(
      'pointermove',
      (e) => {
        pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
        pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true }
    );
  }

  computeScrollTargets();
  requestAnimationFrame(tickHeroAnimation);

  // =========================================================================
  // 2. SCROLL-REVEAL INTERSECTION OBSERVER
  // =========================================================================

  const revealEls = document.querySelectorAll('.reveal-up');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // =========================================================================
  // 3. GEPE PFP MAKER STUDIO
  // =========================================================================

  const catalog = window.GEPE_CATALOG;
  const canvas = document.getElementById('pfp-canvas');
  const ctx = canvas.getContext('2d');
  const canvasMask = document.getElementById('canvas-mask');
  const tabsContainer = document.getElementById('category-tabs');
  const gridContainer = document.getElementById('accessory-grid');
  const equippedSummary = document.getElementById('equipped-summary');
  const layerCountBadge = document.getElementById('layer-count-badge');
  const toastEl = document.getElementById('toast');

  const bgCanvas = document.createElement('canvas');
  bgCanvas.width = 256;
  bgCanvas.height = 256;
  const bgCtx = bgCanvas.getContext('2d');

  const gearCanvas = document.createElement('canvas');
  gearCanvas.width = 256;
  gearCanvas.height = 256;
  const gearCtx = gearCanvas.getContext('2d');

  const state = {
    activeCategory: 'hats',
    flipped: false,
    equipped: {
      backgrounds: 'pepe-sky',
      hats: 'none',
      glasses: 'none',
      chains: 'none',
      horns: 'none',
      extras: 'none',
    },
  };

  const gepeImg = new Image();
  const heroImgEl = document.getElementById('gepe-hero-img');
  gepeImg.crossOrigin = 'anonymous';
  gepeImg.src = heroImgEl ? heroImgEl.src : './assets/gepe-cutout.png';
  gepeImg.onload = () => {
    renderPFP(false);
    renderCategoryGrid();
  };

  const frontHornImg = new Image();
  const frontHornEl = document.getElementById('gepe-front-horn-img');
  frontHornImg.crossOrigin = 'anonymous';
  frontHornImg.src = frontHornEl ? frontHornEl.src : './assets/gepe-front-horn.png';
  frontHornImg.onload = () => {
    renderPFP(false);
    renderCategoryGrid();
  };

  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-open'), 2200);
  }

  function findItem(catId, itemId) {
    const cat = catalog.CATEGORIES.find((c) => c.id === catId);
    if (!cat) return null;
    return cat.items.find((it) => it.id === itemId) || cat.items[0];
  }

  function renderPFP(animatePop = true) {
    ctx.clearRect(0, 0, 1024, 1024);
    ctx.imageSmoothingEnabled = false;

    // Layer 0: Background
    bgCtx.clearRect(0, 0, 256, 256);
    const bgItem = findItem('backgrounds', state.equipped.backgrounds);
    if (bgItem && bgItem.draw) bgItem.draw(bgCtx);
    ctx.drawImage(bgCanvas, 0, 0, 1024, 1024);
    if (canvasMask) {
      canvasMask.classList.toggle('is-transparent-bg', state.equipped.backgrounds === 'transparent');
    }

    ctx.save();
    ctx.translate(0, -88);
    if (state.flipped) {
      ctx.translate(1024, 0);
      ctx.scale(-1, 1);
    }

    // Layer 1: Base GEPE (head, neck, ears, and background/far horn)
    if (gepeImg.complete && gepeImg.naturalWidth > 0) {
      ctx.drawImage(gepeImg, 132, 340, 780, 624);
    }

    // Layer 2: Rear Horn Gear (attached to far horn, behind hats!) + Chains + Sandwiched Hats
    const hatItem = findItem('hats', state.equipped.hats);
    const chainItem = findItem('chains', state.equipped.chains);
    const hornItem = findItem('horns', state.equipped.horns);

    gearCtx.clearRect(0, 0, 256, 256);
    if (hornItem && hornItem.drawBack) {
      gearCtx.save();
      hornItem.drawBack(gearCtx);
      gearCtx.restore();
    }
    if (chainItem && chainItem.draw) {
      gearCtx.save();
      chainItem.draw(gearCtx);
      gearCtx.restore();
    }
    if (hatItem && hatItem.draw && !hatItem.overFrontHorn) {
      gearCtx.save();
      hatItem.draw(gearCtx);
      gearCtx.restore();
    }
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(gearCanvas, 0, 0, 1024, 1024);

    // Layer 3: GEPE Foreground Horn (overlaps cleanly in front of hats!)
    if (frontHornImg.complete && frontHornImg.naturalWidth > 0) {
      ctx.drawImage(frontHornImg, 132, 340, 780, 624);
    }

    // Layer 4: Front Horn Gear (attached to near horn, in front of hats!) + Over-horn Hats + Glasses + Mouth
    gearCtx.clearRect(0, 0, 256, 256);
    if (hornItem && hornItem.drawFront) {
      gearCtx.save();
      hornItem.drawFront(gearCtx);
      gearCtx.restore();
    }
    if (hatItem && hatItem.draw && hatItem.overFrontHorn) {
      gearCtx.save();
      hatItem.draw(gearCtx);
      gearCtx.restore();
    }
    ['glasses', 'extras'].forEach((catId) => {
      const item = findItem(catId, state.equipped[catId]);
      if (item && item.draw) {
        gearCtx.save();
        item.draw(gearCtx);
        gearCtx.restore();
      }
    });

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(gearCanvas, 0, 0, 1024, 1024);
    ctx.restore();

    if (animatePop && !prefersReducedMotion) {
      canvas.classList.remove('is-popping');
      void canvas.offsetWidth;
      canvas.classList.add('is-popping');
      setTimeout(() => canvas.classList.remove('is-popping'), 150);
    }

    updateEquippedSummary();
  }

  function updateEquippedSummary() {
    const gearCats = ['hats', 'glasses', 'chains', 'horns', 'extras'];
    const active = gearCats
      .map((catId) => ({ catId, item: findItem(catId, state.equipped[catId]) }))
      .filter((entry) => entry.item && entry.item.id !== 'none');

    if (layerCountBadge) {
      layerCountBadge.textContent = `${active.length} GEAR EQUIPPED`;
    }

    if (!equippedSummary) return;
    if (active.length === 0) {
      equippedSummary.innerHTML = '<span class="equipped-empty">Classic GEPE — pick accessories on the right.</span>';
      return;
    }

    equippedSummary.innerHTML = '';
    active.forEach(({ catId, item }) => {
      const tag = document.createElement('span');
      tag.className = 'equipped-tag';
      tag.innerHTML = `<span>${item.name}</span>`;
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.setAttribute('aria-label', `Remove ${item.name}`);
      removeBtn.textContent = '×';
      removeBtn.addEventListener('click', () => {
        state.equipped[catId] = 'none';
        renderPFP(true);
        if (state.activeCategory === catId) renderCategoryGrid();
      });
      tag.appendChild(removeBtn);
      equippedSummary.appendChild(tag);
    });
  }

  function renderTabs() {
    tabsContainer.innerHTML = '';
    catalog.CATEGORIES.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cat-tab';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', cat.id === state.activeCategory ? 'true' : 'false');
      btn.textContent = cat.label;
      btn.addEventListener('click', () => {
        state.activeCategory = cat.id;
        renderTabs();
        renderCategoryGrid();
      });
      tabsContainer.appendChild(btn);
    });
  }

  function renderThumbnail(thumbCanvas, cat, item) {
    const tctx = thumbCanvas.getContext('2d');
    tctx.clearRect(0, 0, 96, 96);
    tctx.imageSmoothingEnabled = false;

    const tmp = document.createElement('canvas');
    tmp.width = 256;
    tmp.height = 256;
    const tmpCtx = tmp.getContext('2d');
    tmpCtx.imageSmoothingEnabled = false;

    if (cat.id === 'backgrounds') {
      if (item.id === 'transparent') {
        for (let y = 0; y < 96; y += 12) {
          for (let x = 0; x < 96; x += 12) {
            tctx.fillStyle = ((x / 12 + y / 12) % 2 === 0) ? '#D7E5D0' : '#FFFFFF';
            tctx.fillRect(x, y, 12, 12);
          }
        }
      } else {
        item.draw(tmpCtx);
        tctx.drawImage(tmp, 0, 0, 256, 256, 0, 0, 96, 96);
      }
      return;
    }

    if (gepeImg.complete && gepeImg.naturalWidth > 0) {
      tmpCtx.save();
      tmpCtx.globalAlpha = item.id === 'none' ? 0.85 : 0.35;
      tmpCtx.drawImage(gepeImg, 33, 85, 195, 156);
      tmpCtx.restore();
    }

    if (item.id === 'none') {
      tmpCtx.fillStyle = '#E84838';
      for (let i = 0; i < 40; i++) {
        tmpCtx.fillRect(cat.crop[0] + 18 + i * 1.4, cat.crop[1] + 18 + i * 1.4, 3, 3);
      }
    } else if (cat.id === 'horns') {
      if (item.drawBack) item.drawBack(tmpCtx);
      if (frontHornImg.complete && frontHornImg.naturalWidth > 0) {
        tmpCtx.save();
        tmpCtx.globalAlpha = 0.5;
        tmpCtx.drawImage(frontHornImg, 33, 85, 195, 156);
        tmpCtx.restore();
      }
      if (item.drawFront) item.drawFront(tmpCtx);
    } else if (item.draw) {
      item.draw(tmpCtx);
      if (cat.id === 'hats' && !item.overFrontHorn && frontHornImg.complete && frontHornImg.naturalWidth > 0) {
        tmpCtx.save();
        tmpCtx.globalAlpha = 0.85;
        tmpCtx.drawImage(frontHornImg, 33, 85, 195, 156);
        tmpCtx.restore();
      }
    }

    const [sx, sy, sw, sh] = cat.crop;
    tctx.drawImage(tmp, sx, sy, sw, sh, 0, 0, 96, 96);
  }

  function renderCategoryGrid() {
    const cat = catalog.CATEGORIES.find((c) => c.id === state.activeCategory);
    if (!cat) return;
    gridContainer.innerHTML = '';

    cat.items.forEach((item) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'acc-card';
      if (state.equipped[cat.id] === item.id) {
        card.classList.add('is-selected');
      }

      const thumb = document.createElement('canvas');
      thumb.className = 'acc-thumb';
      thumb.width = 96;
      thumb.height = 96;
      renderThumbnail(thumb, cat, item);

      const label = document.createElement('span');
      label.className = 'acc-label';
      label.textContent = item.name;

      card.appendChild(thumb);
      card.appendChild(label);

      card.addEventListener('click', () => {
        state.equipped[cat.id] = item.id;
        renderPFP(true);
        renderCategoryGrid();
      });

      gridContainer.appendChild(card);
    });
  }

  function randomizeGoat() {
    catalog.CATEGORIES.forEach((cat) => {
      if (cat.id === 'backgrounds') {
        const nonTransparent = cat.items.filter((i) => i.id !== 'transparent');
        state.equipped.backgrounds = nonTransparent[Math.floor(Math.random() * nonTransparent.length)].id;
      } else {
        const realItems = cat.items.filter((i) => i.id !== 'none');
        if (Math.random() < 0.78) {
          state.equipped[cat.id] = realItems[Math.floor(Math.random() * realItems.length)].id;
        } else {
          state.equipped[cat.id] = 'none';
        }
      }
    });
    renderPFP(true);
    renderCategoryGrid();
    showToast('New 2027 GEPE loadout!');
  }

  const shapeSquare = document.getElementById('shape-square');
  const shapeCircle = document.getElementById('shape-circle');

  shapeSquare.addEventListener('click', () => {
    canvasMask.classList.remove('is-circle');
    shapeSquare.setAttribute('aria-pressed', 'true');
    shapeCircle.setAttribute('aria-pressed', 'false');
  });

  shapeCircle.addEventListener('click', () => {
    canvasMask.classList.add('is-circle');
    shapeCircle.setAttribute('aria-pressed', 'true');
    shapeSquare.setAttribute('aria-pressed', 'false');
  });

  // Comic confetti burst helper (for Randomize, Download, Post on X)
  function spawnComicBurst(anchorEl) {
    if (prefersReducedMotion || !anchorEl) return;
    const rect = anchorEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const colors = ['#3EB54A', '#FFD43B', '#E84838', '#4AA8FF', '#FFFFFF'];
    for (let i = 0; i < 14; i++) {
      const bit = document.createElement('span');
      bit.className = 'comic-confetti-bit';
      const angle = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.4;
      const dist = 48 + Math.random() * 58;
      bit.style.left = `${cx}px`;
      bit.style.top = `${cy}px`;
      bit.style.background = colors[i % colors.length];
      bit.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      bit.style.setProperty('--dy', `${Math.sin(angle) * dist - 22}px`);
      bit.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 320)}deg`);
      document.body.appendChild(bit);
      setTimeout(() => bit.remove(), 820);
    }
  }

  const randBtn = document.getElementById('btn-randomize');
  randBtn.addEventListener('click', () => {
    randomizeGoat();
    spawnComicBurst(randBtn);
  });

  document.getElementById('hero-random-jump').addEventListener('click', () => {
    randomizeGoat();
    document.getElementById('pfp-studio').scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });

  const flipBtn = document.getElementById('btn-flip');
  flipBtn.addEventListener('click', () => {
    state.flipped = !state.flipped;
    flipBtn.setAttribute('aria-pressed', state.flipped ? 'true' : 'false');
    renderPFP(true);
  });

  document.getElementById('btn-reset').addEventListener('click', () => {
    state.flipped = false;
    flipBtn.setAttribute('aria-pressed', 'false');
    state.equipped = {
      backgrounds: 'pepe-sky',
      hats: 'none',
      glasses: 'none',
      chains: 'none',
      horns: 'none',
      extras: 'none',
    };
    renderPFP(true);
    renderCategoryGrid();
    showToast('Reset to classic GEPE');
  });

  const dlBtn = document.getElementById('btn-download');
  dlBtn.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = state.equipped.backgrounds === 'transparent' ? 'gepe-2027-sticker.png' : 'gepe-2027-pfp.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
    spawnComicBurst(dlBtn);
    showToast(state.equipped.backgrounds === 'transparent' ? 'Downloaded transparent GEPE cutout!' : 'Downloaded gepe-2027-pfp.png');
  });

  const shareXBtn = document.getElementById('btn-share-x');
  if (shareXBtn) {
    shareXBtn.addEventListener('click', () => {
      spawnComicBurst(shareXBtn);
      const text = encodeURIComponent('feels goat man. 2027 is the year of the goat 🐐 @gepeworldsol $GEPE');
      window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank', 'noopener,noreferrer');
      showToast('Opening X — attach your GEPE PFP!');
    });
  }

  document.getElementById('btn-copy').addEventListener('click', async () => {
    if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
      showToast('Copy unsupported here — use Download PNG');
      return;
    }
    try {
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      showToast('Copied GEPE PFP to clipboard!');
    } catch {
      showToast('Copy blocked — use Download PNG instead');
    }
  });

  renderTabs();
  renderCategoryGrid();
  renderPFP(false);

  // =========================================================================
  // 5. RESPONSIVE MOBILE NAV DRAWER TOGGLE
  // =========================================================================
  const menuToggle = document.getElementById('nav-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-nav-drawer');
  const siteHeader = document.getElementById('site-header');

  if (menuToggle && mobileDrawer) {
    const closeDrawer = () => {
      mobileDrawer.hidden = true;
      menuToggle.setAttribute('aria-expanded', 'false');
    };

    menuToggle.addEventListener('click', () => {
      const nextOpen = mobileDrawer.hidden;
      mobileDrawer.hidden = !nextOpen;
      menuToggle.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileDrawer.hidden) closeDrawer();
    });

    document.addEventListener('click', (e) => {
      if (!mobileDrawer.hidden && siteHeader && !siteHeader.contains(e.target)) {
        closeDrawer();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 780 && !mobileDrawer.hidden) closeDrawer();
    });
  }

  // =========================================================================
  // 6. SCROLL-SPY ACTIVE STATE IN TOP NAV (#3)
  // =========================================================================
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const spySections = [
    { id: 'top', el: document.getElementById('hero-track') },
    { id: 'pfp-studio', el: document.getElementById('pfp-studio') },
    { id: 'gepe-game', el: document.getElementById('gepe-game') },
    { id: 'gepe-anatomy', el: document.getElementById('gepe-anatomy') },
    { id: 'ask-gepe', el: document.getElementById('ask-gepe') },
  ].filter((s) => s.el);

  function updateScrollSpy() {
    const scrollPos = (window.scrollY || window.pageYOffset) + 180;
    let activeId = 'top';
    for (const sec of spySections) {
      if (sec.el.offsetTop <= scrollPos) {
        activeId = sec.id;
      }
    }
    navLinks.forEach((a) => {
      a.classList.toggle('is-active', a.getAttribute('href') === `#${activeId}`);
    });
  }

  updateScrollSpy();
  window.addEventListener('scroll', updateScrollSpy, { passive: true });

  // =========================================================================
  // 7. BOOPABLE HERO GEPE WITH DEADPAN QUIPS + PLAYFUL BLOOP (#4)
  // =========================================================================
  const boopQuips = [
    "don't touch the snout.",
    'still not selling.',
    '2027 is mine.',
    'zero thoughts, just grass.',
    'booped. still unbothered.',
    'chewing tin cans rn.',
    'feels goat man.',
  ];
  let boopIdx = 0;
  let boopAudioCtx = null;

  function playBoopBloop() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!boopAudioCtx) boopAudioCtx = new AC();
      if (boopAudioCtx.state === 'suspended') boopAudioCtx.resume();
      const now = boopAudioCtx.currentTime;
      const osc = boopAudioCtx.createOscillator();
      const gain = boopAudioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.16);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(boopAudioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
    } catch {
      // Ignore audio autoplay blocks
    }
  }

  if (gepeWrap) {
    const triggerBoop = () => {
      gepeWrap.classList.remove('is-booped');
      void gepeWrap.offsetWidth;
      gepeWrap.classList.add('is-booped');

      if (speechBubble) {
        speechBubble.textContent = boopQuips[boopIdx % boopQuips.length];
        boopIdx += 1;
      }

      const hint = document.getElementById('boop-hint');
      if (hint) hint.classList.add('is-dismissed');

      const pop = document.createElement('span');
      pop.className = 'boop-pop';
      pop.textContent = '*boop*';
      gepeWrap.appendChild(pop);
      setTimeout(() => pop.remove(), 780);

      playBoopBloop();
    };

    gepeWrap.addEventListener('click', triggerBoop);
    gepeWrap.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerBoop();
      }
    });
  }

  // =========================================================================
  // 8. FLOATING "BACK TO TOP" MINI-GEPE BUTTON (#6)
  // =========================================================================
  const backToTopBtn = document.getElementById('back-to-top');
  if (backToTopBtn) {
    const updateTopBtn = () => {
      const show = (window.scrollY || window.pageYOffset) > 520;
      backToTopBtn.classList.toggle('is-visible', show);
    };
    updateTopBtn();
    window.addEventListener('scroll', updateTopBtn, { passive: true });
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }
})();
