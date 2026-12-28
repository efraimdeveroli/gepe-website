/* ==========================================================================
   GEPE EXTRAS — Ask GEPE 8-Ball, Transparent Reaction Stickers & Copy-CA Bar
   ========================================================================== */

(function () {
  'use strict';

  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-open'), 2200);
  }

  // =========================================================================
  // 1. ASK GEPE — UNHELPFUL DEGEN 8-BALL
  // =========================================================================

  const ANSWERS = [
    { verdict: 'VERDICT: SEND IT', text: '“Eat a tin can and think about it. Actually don’t think, just send it.”' },
    { verdict: 'VERDICT: BULLISH (PROBABLY)', text: '“Looks bullish. Full disclosure: I cannot read charts or numbers.”' },
    { verdict: 'VERDICT: WE ARE SO BACK', text: '“We are so back it’s legally concerning. Feels goat man.”' },
    { verdict: 'VERDICT: TOUCH GRASS', text: '“Close the 12 tabs, go chew some clover, check again in 4 minutes.”' },
    { verdict: 'VERDICT: 4AM ENERGY', text: '“Sleep is a psyop. Crack a warm energy drink and stare at the 1m candle.”' },
    { verdict: 'VERDICT: UNHINGED', text: '“My four toothpick legs say yes. My zero braincells also say yes.”' },
    { verdict: 'VERDICT: GOOD SOUP', text: '“Ask me again after one old leather boot and a plate of tendies.”' },
    { verdict: 'VERDICT: NGMI (UNLESS...)', text: '“Terrible idea. Honestly? I kind of respect it. Do it.”' },
    { verdict: 'VERDICT: 2027 LOCKED', text: '“2027 is the Year of the Goat. Everything else is just background noise.”' },
    { verdict: 'VERDICT: ZERO THOUGHTS', text: '“I wasn’t listening, I was chewing on a cardboard box. Yes.”' },
  ];

  const oracleInput = document.getElementById('oracle-input');
  const oracleAskBtn = document.getElementById('oracle-ask-btn');
  const oracleGepeBtn = document.getElementById('oracle-gepe-btn');
  const oracleGepeImg = document.getElementById('oracle-gepe-img');
  const oracleVerdict = document.getElementById('oracle-verdict');
  const oracleAnswer = document.getElementById('oracle-answer-text');
  const oracleBox = document.getElementById('oracle-answer-box');
  const presetBtns = document.querySelectorAll('.oracle-preset');

  let lastAnswerIdx = -1;

  function playOracleBloop() {
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      const ac = new Ctor();
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(280, ac.currentTime);
      osc.frequency.exponentialRampToValueAtTime(620, ac.currentTime + 0.14);
      gain.gain.setValueAtTime(0.07, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.16);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + 0.16);
    } catch {}
  }

  function askOracle() {
    let idx = Math.floor(Math.random() * ANSWERS.length);
    if (idx === lastAnswerIdx) idx = (idx + 1) % ANSWERS.length;
    lastAnswerIdx = idx;
    const pick = ANSWERS[idx];

    playOracleBloop();

    if (oracleGepeImg) {
      oracleGepeImg.classList.remove('is-shaking');
      void oracleGepeImg.offsetWidth;
      oracleGepeImg.classList.add('is-shaking');
    }

    if (oracleBox) {
      oracleBox.classList.add('is-popping');
      setTimeout(() => {
        oracleVerdict.textContent = pick.verdict;
        oracleAnswer.textContent = pick.text;
        oracleBox.classList.remove('is-popping');
      }, 110);
    }
  }

  if (oracleAskBtn) oracleAskBtn.addEventListener('click', askOracle);
  if (oracleGepeBtn) oracleGepeBtn.addEventListener('click', askOracle);
  if (oracleInput) {
    oracleInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        askOracle();
      }
    });
  }
  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (oracleInput) oracleInput.value = btn.textContent;
      askOracle();
    });
  });

  // =========================================================================
  // 2. JOIN THE HERD & COPY-CA BAR
  // =========================================================================

  const caCopyBtn = document.getElementById('ca-copy-btn');
  const caValEl = document.getElementById('ca-value');

  if (caCopyBtn && caValEl) {
    caCopyBtn.addEventListener('click', async () => {
      const text = caValEl.textContent.trim();
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        }
      } catch {}
      const orig = caCopyBtn.textContent;
      caCopyBtn.textContent = '✓ COPIED!';
      showToast('COPIED CA! FEELS GOAT MAN.');
      setTimeout(() => {
        caCopyBtn.textContent = orig;
      }, 1800);
    });
  }

  document.querySelectorAll('.herd-social-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const href = btn.getAttribute('href') || '';
      if (!href || href.startsWith('#')) {
        e.preventDefault();
        const name = btn.getAttribute('data-social') || 'Community';
        showToast(`${name} link ready — swap in your live URL!`);
      }
    });
  });
})();
