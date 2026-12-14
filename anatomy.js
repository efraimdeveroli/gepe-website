/* ==========================================================================
   ANATOMY OF GEPE — Interactive Clickable Lore Breakdown Controller
   ========================================================================== */

(function () {
  'use strict';

  const PARTS = [
    {
      id: 'horns',
      kicker: '01 // THE HORNS',
      title: 'Antennas for Bad Decisions',
      desc: 'Dual-curved organic Wi-Fi receivers tuned exclusively to 4am chart alerts and questionable advice. Never been used for self-defense; mostly just poke through beanies.',
      stat: 'SIGNAL: 5G DEGEN',
      bubble: 'touch the horns, get the vibes.',
    },
    {
      id: 'eye',
      kicker: '02 // THE STARE',
      title: 'Thousand-Yard Candle Gaze',
      desc: 'Half-lidded, completely unimpressed, has watched -99% red wicks without blinking once. Scientists still cannot confirm if he is zen or asleep with his eyes open.',
      stat: 'BLINKS/HR: 0.4',
      bubble: 'i have seen things.',
    },
    {
      id: 'snout',
      kicker: '03 // THE SNOUT',
      title: 'Industrial Tin-Can Radar',
      desc: 'Highly calibrated meme-grade snoot capable of detecting a crushed aluminum can, a lost leather boot, or a fresh plate of warm chicken tendies from three hills away.',
      stat: 'SNIFF RANGE: 3 HILLS',
      bubble: 'smells like tendies.',
    },
    {
      id: 'goatee',
      kicker: '04 // THE GOATEE',
      title: 'Wisdom Beard (Unverified)',
      desc: 'Adds +400% aura and zero actual wisdom. Permanently smells faintly of meadow clover, wet cardboard, and warm energy drinks.',
      stat: 'AURA: +400%',
      bubble: 'respect the beard.',
    },
    {
      id: 'torso',
      kicker: '05 // THE CHASSIS',
      title: 'Zero-Calorie Aerodynamic Frame',
      desc: 'Built like a wet pipe cleaner that refuses to fold. Zero body fat, zero gym memberships, 100% hollow space reserved exclusively for unhinged conviction.',
      stat: 'BUILD: WET PIPE CLEANER',
      bubble: 'peak physique.',
    },
    {
      id: 'legs',
      kicker: '06 // THE TOOTHPICKS',
      title: 'Physics-Defying Twig Suspension',
      desc: 'Skipped leg day since 1967 and somehow still standing. Capable of double-jumping over giant red candles purely out of spite.',
      stat: 'LEG DAY: SKIPPED',
      bubble: "don't zoom in on the legs.",
    },
  ];

  const pins = document.querySelectorAll('.anatomy-pin');
  const miniPills = document.querySelectorAll('.anatomy-mini-pill');
  const cardBody = document.getElementById('anatomy-card');
  const kickerEl = document.getElementById('anatomy-kicker');
  const titleEl = document.getElementById('anatomy-title');
  const descEl = document.getElementById('anatomy-desc');
  const statEl = document.getElementById('anatomy-stat');
  const bubbleEl = document.getElementById('anatomy-bubble');
  const prevBtn = document.getElementById('anatomy-prev');
  const nextBtn = document.getElementById('anatomy-next');

  if (!pins.length || !cardBody) return;

  let activeIdx = 0;
  let swapTimer = null;

  function selectPart(idx) {
    activeIdx = (idx + PARTS.length) % PARTS.length;
    const part = PARTS[activeIdx];

    pins.forEach((btn) => {
      const isMatch = btn.getAttribute('data-part') === part.id;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });

    miniPills.forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-part') === part.id);
    });

    cardBody.classList.add('is-swapping');
    clearTimeout(swapTimer);
    swapTimer = setTimeout(() => {
      kickerEl.textContent = part.kicker;
      titleEl.textContent = part.title;
      descEl.textContent = part.desc;
      statEl.textContent = part.stat;
      cardBody.classList.remove('is-swapping');
    }, 90);

    if (bubbleEl) {
      bubbleEl.textContent = part.bubble;
      bubbleEl.classList.remove('is-popping');
      void bubbleEl.offsetWidth;
      bubbleEl.classList.add('is-popping');
      setTimeout(() => bubbleEl.classList.remove('is-popping'), 180);
    }
  }

  pins.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-part');
      const idx = PARTS.findIndex((p) => p.id === id);
      if (idx !== -1) selectPart(idx);
    });
  });

  miniPills.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-part');
      const idx = PARTS.findIndex((p) => p.id === id);
      if (idx !== -1) selectPart(idx);
    });
  });

  if (prevBtn) prevBtn.addEventListener('click', () => selectPart(activeIdx - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => selectPart(activeIdx + 1));
})();
