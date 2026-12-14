/* ==========================================================================
   GEPE RUN: DODGE THE RED CANDLES — Playable Comic Arcade Mini-Game
   Starring skinny full-body GEPE on four wobbly toothpick legs.
   ========================================================================== */

(function () {
  'use strict';

  const canvas = document.getElementById('gepe-game-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const W = canvas.width; // 960
  const H = canvas.height; // 400
  const GROUND_Y = 326;

  const scoreEl = document.getElementById('game-score');
  const bestEl = document.getElementById('game-best');
  const overlayEl = document.getElementById('arcade-overlay');
  const kickerEl = document.getElementById('game-overlay-kicker');
  const titleEl = document.getElementById('game-overlay-title');
  const roastEl = document.getElementById('game-overlay-roast');
  const startBtn = document.getElementById('game-start-btn');
  const jumpBtn = document.getElementById('game-jump-btn');
  const soundBtn = document.getElementById('game-sound-btn');
  const stageEl = document.getElementById('arcade-stage');

  // Reuse skinny full-body GEPE image from the DOM (works in both standalone & bundled HTML!)
  const bodySrcEl = document.getElementById('gepe-full-body-img');
  const gepeSprite = new Image();
  gepeSprite.src = bodySrcEl ? bodySrcEl.src : './assets/gepe-full-body.png';

  // Slice GEPE into torso + 4 real twig legs in memory (zero extra assets!)
  // Coordinates calibrated to 464x394 sprite space (scales proportionally to any natural size)
  const gepeParts = { ready: false, torso: null, legs: [] };

  function buildGepeParts() {
    if (!gepeSprite.complete || !gepeSprite.naturalWidth) return;
    const sw = gepeSprite.naturalWidth;
    const sh = gepeSprite.naturalHeight;
    const sx = sw / 464;
    const sy = sh / 394;

    // 4 individual twig legs with exact bounding boxes & hip/shoulder pivot points
    const legSpecs = [
      { id: 'br', far: true,  pair: 'B', x0: 62,  y0: 252, x1: 108, y1: 382, px: 84,  py: 258 }, // far hind
      { id: 'fr', far: true,  pair: 'A', x0: 190, y0: 256, x1: 226, y1: 382, px: 198, py: 262 }, // far front
      { id: 'bl', far: false, pair: 'A', x0: 10,  y0: 262, x1: 64,  y1: 392, px: 48,  py: 268 }, // near hind
      { id: 'fl', far: false, pair: 'B', x0: 150, y0: 266, x1: 192, y1: 392, px: 168, py: 272 }, // near front
    ];

    // Build torso canvas (full sprite with lower leg regions cleanly cleared below joints)
    const torso = document.createElement('canvas');
    torso.width = sw;
    torso.height = sh;
    const tctx = torso.getContext('2d');
    tctx.drawImage(gepeSprite, 0, 0);
    // Erase the 4 lower legs cleanly below their joint overlap lines
    tctx.clearRect(0, Math.round(274 * sy), Math.round(64 * sx), sh);
    tctx.clearRect(Math.round(62 * sx), Math.round(268 * sy), Math.round(50 * sx), sh);
    tctx.clearRect(Math.round(148 * sx), Math.round(280 * sy), Math.round(44 * sx), sh);
    tctx.clearRect(Math.round(190 * sx), Math.round(270 * sy), Math.round(42 * sx), sh);

    gepeParts.torso = torso;
    gepeParts.legs = legSpecs.map((spec) => {
      const lx = Math.round(spec.x0 * sx);
      const ly = Math.round(spec.y0 * sy);
      const lw = Math.max(1, Math.round((spec.x1 - spec.x0) * sx));
      const lh = Math.max(1, Math.round((spec.y1 - spec.y0) * sy));
      const c = document.createElement('canvas');
      c.width = lw;
      c.height = lh;
      const lctx = c.getContext('2d');
      lctx.drawImage(gepeSprite, lx, ly, lw, lh, 0, 0, lw, lh);
      return {
        canvas: c,
        far: spec.far,
        pair: spec.pair,
        isFront: spec.id === 'fl' || spec.id === 'fr',
        // Pivot in normalized 0..1 sprite space & local offset inside leg canvas
        nx: spec.px / 464,
        ny: spec.py / 394,
        offX: (spec.x0 - spec.px) / 464,
        offY: (spec.y0 - spec.py) / 394,
        nw: (spec.x1 - spec.x0) / 464,
        nh: (spec.y1 - spec.y0) / 394,
      };
    });
    gepeParts.ready = true;
  }

  gepeSprite.onload = buildGepeParts;
  if (gepeSprite.complete && gepeSprite.naturalWidth) buildGepeParts();

  // =========================================================================
  // Retro Web Audio Synth SFX (Zero external files)
  // =========================================================================

  let soundEnabled = true;
  let audioCtx = null;

  function ensureAudio() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (Ctor) audioCtx = new Ctor();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freqStart, freqEnd, duration, type = 'square', gainVal = 0.08) {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  const sfx = {
    jump() { playTone(220, 520, 0.12, 'triangle', 0.11); },
    doubleJump() { playTone(360, 780, 0.14, 'square', 0.07); },
    coin() {
      playTone(660, 990, 0.09, 'square', 0.06);
      setTimeout(() => playTone(990, 1320, 0.1, 'square', 0.06), 65);
    },
    powerup() {
      playTone(330, 880, 0.14, 'sawtooth', 0.07);
      setTimeout(() => playTone(550, 1320, 0.2, 'square', 0.07), 90);
    },
    smash() { playTone(180, 90, 0.1, 'sawtooth', 0.09); },
    crash() {
      playTone(280, 95, 0.22, 'sawtooth', 0.1);
      setTimeout(() => playTone(160, 55, 0.3, 'sawtooth', 0.1), 160);
    },
  };

  soundBtn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundBtn.setAttribute('aria-pressed', soundEnabled ? 'true' : 'false');
    soundBtn.textContent = soundEnabled ? '🔊 SFX ON' : '🔇 SFX OFF';
  });

  // =========================================================================
  // Game State & Comedy Copy
  // =========================================================================

  let bestScore = 0;
  try {
    bestScore = Number(localStorage.getItem('gepe_run_best') || 0);
  } catch {
    bestScore = 0;
  }
  bestEl.textContent = String(bestScore).padStart(4, '0');

  const JUMP_QUIPS = ['boing.', 'twig legs!', 'higher.', 'wheee.', 'parkour.'];
  const MILESTONE_QUIPS = ['we are so back.', 'feels goat man.', '2027 is ours.', 'still standing.', 'unstoppable.'];
  const FUD_LABELS = ['SELL', 'FUD', 'NGMI', 'DUMP'];

  const game = {
    mode: 'idle', // 'idle' | 'playing' | 'gameover'
    score: 0,
    speed: 380,
    distance: 0,
    lastMilestone: 0,
    shakeTime: 0,
    fourAmTimer: 0,
    spawnTimer: 1.0,
    itemTimer: 1.4,
    bgOffset: 0,
    cloudOffset: 0,
    player: {
      x: 120,
      y: GROUND_Y,
      vy: 0,
      w: 112,
      h: 95,
      jumpsLeft: 2,
      runPhase: 0,
      rot: 0,
      speech: 'press space. no pressure.',
      speechTimer: 99,
    },
    obstacles: [],
    items: [],
    particles: [],
    popups: [],
  };

  function setSpeech(text, duration = 1.6) {
    game.player.speech = text;
    game.player.speechTimer = duration;
  }

  function spawnParticles(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 190;
      game.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd - 40,
        vy: Math.sin(a) * spd - 70,
        size: 4 + Math.random() * 6,
        color,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
      });
    }
  }

  function spawnPopup(x, y, text, color = '#121712') {
    game.popups.push({ x, y, text, color, life: 0.95 });
  }

  function startGame() {
    game.mode = 'playing';
    game.score = 0;
    game.speed = 390;
    game.distance = 0;
    game.lastMilestone = 0;
    game.shakeTime = 0;
    game.fourAmTimer = 0;
    game.spawnTimer = 0.95;
    game.itemTimer = 1.2;
    game.obstacles = [];
    game.items = [];
    game.particles = [];
    game.popups = [];

    const p = game.player;
    p.y = GROUND_Y;
    p.vy = 0;
    p.jumpsLeft = 2;
    p.rot = 0;
    setSpeech('feels goat man.', 1.5);

    scoreEl.textContent = '0000';
    overlayEl.classList.add('is-hidden');
    sfx.jump();
  }

  function triggerJump() {
    if (game.mode !== 'playing') {
      startGame();
      return;
    }
    const p = game.player;
    if (p.jumpsLeft > 0) {
      const isDouble = p.jumpsLeft === 1;
      p.vy = isDouble ? -590 : -650;
      p.jumpsLeft -= 1;
      if (isDouble) {
        sfx.doubleJump();
        spawnParticles(p.x + 36, p.y - 14, '#5CE066', 9);
        setSpeech(JUMP_QUIPS[Math.floor(Math.random() * JUMP_QUIPS.length)], 1.0);
      } else {
        sfx.jump();
        spawnParticles(p.x + 42, GROUND_Y, '#FFFFFF', 5);
      }
    }
  }

  function triggerGameOver(hitLabel) {
    game.mode = 'gameover';
    game.shakeTime = 0.35;
    sfx.crash();
    spawnParticles(game.player.x + 56, game.player.y - 44, '#E84838', 16);
    setSpeech("it's so over.", 99);

    const finalScore = Math.floor(game.score);
    if (finalScore > bestScore) {
      bestScore = finalScore;
      bestEl.textContent = String(bestScore).padStart(4, '0');
      try {
        localStorage.setItem('gepe_run_best', String(bestScore));
      } catch {}
    }

    let kicker = 'LIQUIDATED';
    let title = 'It Is So Over.';
    let roast = `You got taken out by ${hitLabel} at ${finalScore} pts. Absolute twig-leg tragedy.`;

    if (finalScore < 80) {
      kicker = 'INSTANT RUG // NGMI';
      title = 'Tripped Immediately.';
      roast = `Score: ${finalScore}. You didn't even clear ${hitLabel}. Gepe is judging you silently.`;
    } else if (finalScore < 250) {
      kicker = 'PAPER HOOVES';
      title = 'Clipped by a Red Candle.';
      roast = `Score: ${finalScore}. Survived a few candles before ${hitLabel} ended the run. Run it back.`;
    } else if (finalScore < 600) {
      kicker = 'CERTIFIED DEGEN RUN';
      title = 'Respectable Goat Energy.';
      roast = `Score: ${finalScore}. Four toothpicks carried you far before ${hitLabel} showed up. Feels goat man.`;
    } else {
      kicker = '2027 APEX GOAT';
      title = 'Unbothered. Legendary.';
      roast = `Score: ${finalScore}! You dodged half the timeline before ${hitLabel} finally got lucky.`;
    }

    kickerEl.textContent = kicker;
    titleEl.textContent = title;
    roastEl.textContent = roast;
    startBtn.textContent = '↻ Run It Back';
    overlayEl.classList.remove('is-hidden');
  }

  // =========================================================================
  // Spawning Obstacles & Collectibles
  // =========================================================================

  function spawnObstacle() {
    const roll = Math.random();
    if (game.score > 110 && roll < 0.24) {
      // Flying liquidation bomb hovering at mid-height
      game.obstacles.push({
        type: 'liq',
        x: W + 40,
        y: GROUND_Y - 82 - Math.random() * 42,
        w: 58,
        h: 36,
        label: 'LIQ',
        bobPhase: Math.random() * Math.PI * 2,
      });
    } else if (roll < 0.64) {
      // Giant Red Candle
      const tall = Math.random() < 0.45;
      const h = tall ? 84 : 58;
      game.obstacles.push({
        type: 'candle',
        x: W + 40,
        y: GROUND_Y - h,
        w: 36,
        h,
        label: tall ? '-99%' : '-42%',
      });
    } else {
      // Wooden FUD Sign
      const label = FUD_LABELS[Math.floor(Math.random() * FUD_LABELS.length)];
      game.obstacles.push({
        type: 'fud',
        x: W + 40,
        y: GROUND_Y - 64,
        w: 54,
        h: 64,
        label,
      });
    }
  }

  function spawnCollectible() {
    const roll = Math.random();
    const y = GROUND_Y - 76 - Math.random() * 105;
    if (roll < 0.15 && game.fourAmTimer <= 0) {
      game.items.push({ type: 'energy', x: W + 40, y, r: 20 });
    } else if (roll < 0.42) {
      game.items.push({ type: 'tendie', x: W + 40, y, r: 19 });
    } else if (roll < 0.72) {
      game.items.push({ type: 'boot', x: W + 40, y, r: 19 });
    } else {
      game.items.push({ type: 'can', x: W + 40, y, r: 18 });
    }
  }

  // =========================================================================
  // Update Loop
  // =========================================================================

  function update(dt) {
    game.cloudOffset = (game.cloudOffset + dt * 26) % W;

    if (game.shakeTime > 0) game.shakeTime = Math.max(0, game.shakeTime - dt);

    // Update particles & popups even on gameover for juicy crash feedback
    game.particles.forEach((pt) => {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 420 * dt;
      pt.life -= dt;
    });
    game.particles = game.particles.filter((pt) => pt.life > 0);

    game.popups.forEach((pop) => {
      pop.y -= 52 * dt;
      pop.life -= dt;
    });
    game.popups = game.popups.filter((pop) => pop.life > 0);

    if (game.mode !== 'playing') {
      if (game.mode === 'idle') {
        game.player.runPhase += dt * 4;
      }
      return;
    }

    // 4AM Mode timer
    const inFourAm = game.fourAmTimer > 0;
    if (inFourAm) {
      game.fourAmTimer = Math.max(0, game.fourAmTimer - dt);
    }

    const activeSpeed = game.speed * (inFourAm ? 1.32 : 1);
    game.speed = Math.min(720, game.speed + dt * 11);
    game.bgOffset = (game.bgOffset + activeSpeed * dt) % 160;
    game.score += dt * (inFourAm ? 24 : 15);
    scoreEl.textContent = String(Math.floor(game.score)).padStart(4, '0');

    // Milestone quips every 100 pts
    const milestone = Math.floor(game.score / 100);
    if (milestone > game.lastMilestone) {
      game.lastMilestone = milestone;
      setSpeech(MILESTONE_QUIPS[(milestone - 1) % MILESTONE_QUIPS.length], 1.8);
    }

    // Player physics
    const p = game.player;
    p.vy += 1720 * dt;
    p.y += p.vy * dt;
    if (p.y >= GROUND_Y) {
      p.y = GROUND_Y;
      p.vy = 0;
      p.jumpsLeft = 2;
      p.runPhase += dt * (activeSpeed / 26);
      p.rot = Math.sin(p.runPhase) * 0.08;
    } else {
      // Tilt nose up on rise, level out on fall
      p.rot = Math.max(-0.26, Math.min(0.22, p.vy * 0.00038));
    }

    if (p.speechTimer > 0) p.speechTimer -= dt;

    // Spawn obstacles
    game.spawnTimer -= dt;
    if (game.spawnTimer <= 0) {
      spawnObstacle();
      const minGap = Math.max(0.75, 1.48 - (game.speed - 390) * 0.0014);
      game.spawnTimer = minGap + Math.random() * 0.65;
    }

    // Spawn collectibles
    game.itemTimer -= dt;
    if (game.itemTimer <= 0) {
      spawnCollectible();
      game.itemTimer = 1.15 + Math.random() * 1.05;
    }

    // Forgiving player hitbox (centered on body, generous around twig legs & horns)
    const px = p.x + 24;
    const py = p.y - p.h + 18;
    const pw = p.w - 42;
    const ph = p.h - 24;

    // Update obstacles & check collisions
    for (let i = game.obstacles.length - 1; i >= 0; i--) {
      const ob = game.obstacles[i];
      ob.x -= activeSpeed * dt * (ob.type === 'liq' ? 1.12 : 1);
      if (ob.type === 'liq') {
        ob.bobPhase += dt * 6;
      }
      const oy = ob.type === 'liq' ? ob.y + Math.sin(ob.bobPhase) * 8 : ob.y;

      if (ob.x + ob.w < -40) {
        game.obstacles.splice(i, 1);
        continue;
      }

      // AABB collision check (with 5px forgiveness)
      if (
        px < ob.x + ob.w - 6 &&
        px + pw > ob.x + 6 &&
        py < oy + ob.h - 6 &&
        py + ph > oy + 6
      ) {
        if (inFourAm) {
          // Smash straight through obstacles in 4AM Mode!
          sfx.smash();
          game.score += 25;
          spawnParticles(ob.x + ob.w / 2, oy + ob.h / 2, '#FFD43B', 12);
          spawnPopup(ob.x, oy - 10, 'SMASHED +25', '#E84838');
          game.obstacles.splice(i, 1);
        } else {
          const hitName =
            ob.type === 'candle'
              ? `a ${ob.label} Red Candle`
              : ob.type === 'liq'
                ? 'a Liquidation Bomb'
                : `a "${ob.label}" FUD Sign`;
          triggerGameOver(hitName);
          return;
        }
      }
    }

    // Update collectibles
    for (let i = game.items.length - 1; i >= 0; i--) {
      const it = game.items[i];
      it.x -= activeSpeed * dt;
      if (it.x < -40) {
        game.items.splice(i, 1);
        continue;
      }

      const cx = px + pw / 2;
      const cy = py + ph / 2;
      if (Math.hypot(cx - it.x, cy - it.y) < it.r + 34) {
        if (it.type === 'can') {
          game.score += 15;
          sfx.coin();
          spawnParticles(it.x, it.y, '#C2CCD6', 7);
          spawnPopup(it.x, it.y - 12, 'CRUNCHY +15', '#33414D');
        } else if (it.type === 'boot') {
          game.score += 20;
          sfx.coin();
          spawnParticles(it.x, it.y, '#9C6631', 8);
          spawnPopup(it.x, it.y - 12, 'GOOD SOUP +20', '#6E3F14');
        } else if (it.type === 'tendie') {
          game.score += 30;
          sfx.coin();
          spawnParticles(it.x, it.y, '#F5A623', 10);
          spawnPopup(it.x, it.y - 12, 'TENDIES! +30', '#B35C00');
        } else if (it.type === 'energy') {
          game.score += 50;
          game.fourAmTimer = 4.6;
          sfx.powerup();
          spawnParticles(it.x, it.y, '#FF5412', 14);
          spawnPopup(it.x, it.y - 16, '4AM MODE!! +50', '#E84838');
          setSpeech('WE ARE SO BACK!!', 2.4);
        }
        game.items.splice(i, 1);
      }
    }
  }

  // =========================================================================
  // Render Loop (Classic Pepe Comic Canvas Style)
  // =========================================================================

  function drawCloud(x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#121712';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 18, Math.PI * 0.5, Math.PI * 1.5);
    ctx.arc(20, -10, 22, Math.PI, Math.PI * 2);
    ctx.arc(44, -4, 18, Math.PI * 1.2, Math.PI * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawObstacle(ob) {
    const oy = ob.type === 'liq' ? ob.y + Math.sin(ob.bobPhase) * 8 : ob.y;
    ctx.save();
    if (ob.type === 'candle') {
      // Top & bottom wick
      ctx.strokeStyle = '#121712';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(ob.x + ob.w / 2, oy - 16);
      ctx.lineTo(ob.x + ob.w / 2, oy + ob.h + 4);
      ctx.stroke();

      // Crimson candle body
      ctx.fillStyle = '#E84838';
      ctx.fillRect(ob.x, oy, ob.w, ob.h);
      ctx.fillStyle = '#FF7566';
      ctx.fillRect(ob.x + 4, oy + 4, 6, ob.h - 8);
      ctx.strokeStyle = '#121712';
      ctx.lineWidth = 3;
      ctx.strokeRect(ob.x, oy, ob.w, ob.h);

      // Label
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 11px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(ob.label, ob.x + ob.w / 2, oy + ob.h / 2 + 4);
    } else if (ob.type === 'fud') {
      // Wooden post
      ctx.fillStyle = '#9C6631';
      ctx.strokeStyle = '#121712';
      ctx.lineWidth = 3;
      ctx.fillRect(ob.x + ob.w / 2 - 5, oy + 30, 10, 34);
      ctx.strokeRect(ob.x + ob.w / 2 - 5, oy + 30, 10, 34);
      // Sign board
      ctx.fillStyle = '#FFD43B';
      ctx.fillRect(ob.x, oy, ob.w, 34);
      ctx.strokeRect(ob.x, oy, ob.w, 34);
      ctx.fillStyle = '#121712';
      ctx.font = 'bold 13px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(ob.label, ob.x + ob.w / 2, oy + 22);
    } else if (ob.type === 'liq') {
      // Flying red LIQ pill/bomb
      ctx.fillStyle = '#121712';
      ctx.beginPath();
      ctx.roundRect(ob.x, oy, ob.w, ob.h, 12);
      ctx.fill();
      ctx.fillStyle = '#E84838';
      ctx.beginPath();
      ctx.roundRect(ob.x + 3, oy + 3, ob.w - 6, ob.h - 6, 9);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 14px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('LIQ!', ob.x + ob.w / 2, oy + 23);
    }
    ctx.restore();
  }

  function drawItem(it) {
    ctx.save();
    ctx.translate(it.x, it.y);
    if (it.type === 'can') {
      // Classic cartoon Tin Can with curled open lid
      ctx.fillStyle = '#CFD8E0';
      ctx.strokeStyle = '#121712';
      ctx.lineWidth = 2.5;
      ctx.fillRect(-11, -12, 22, 26);
      ctx.strokeRect(-11, -12, 22, 26);
      // Red/white label band
      ctx.fillStyle = '#E84838';
      ctx.fillRect(-10, -4, 20, 11);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-10, 1, 20, 4);
      // Rib lines + popped lid
      ctx.fillStyle = '#99A8B5';
      ctx.beginPath();
      ctx.ellipse(0, -12, 11, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(-6, -18, 9, 4, -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (it.type === 'boot') {
      // Classic chunky brown Old Boot
      ctx.fillStyle = '#8F5626';
      ctx.strokeStyle = '#121712';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-10, -15);
      ctx.lineTo(3, -15);
      ctx.lineTo(3, 1);
      ctx.lineTo(15, 3);
      ctx.quadraticCurveTo(18, 12, 12, 14);
      ctx.lineTo(-12, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Thick dark sole
      ctx.fillStyle = '#2B1F16';
      ctx.fillRect(-12, 11, 26, 4);
      // Little yellow laces
      ctx.strokeStyle = '#FFD43B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-1, -9); ctx.lineTo(4, -9);
      ctx.moveTo(-1, -4); ctx.lineTo(4, -4);
      ctx.stroke();
    } else if (it.type === 'tendie') {
      // Golden crispy Chicken Tendie
      ctx.rotate(-0.25);
      ctx.fillStyle = '#E69A28';
      ctx.strokeStyle = '#121712';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-16, 4);
      ctx.bezierCurveTo(-18, -8, -4, -14, 6, -9);
      ctx.bezierCurveTo(18, -10, 20, 4, 12, 10);
      ctx.bezierCurveTo(4, 14, -12, 13, -16, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Crispy golden highlight + crumb dots
      ctx.fillStyle = '#FFD45E';
      ctx.fillRect(-9, -4, 9, 4);
      ctx.fillStyle = '#A85E08';
      ctx.fillRect(4, 1, 3, 3);
      ctx.fillRect(-3, 5, 3, 3);
      ctx.fillRect(8, -4, 3, 3);
    } else if (it.type === 'energy') {
      // Glowing Warm Energy Drink Can
      ctx.fillStyle = '#121712';
      ctx.fillRect(-11, -16, 22, 32);
      ctx.fillStyle = '#5CE066';
      ctx.fillRect(-8, -11, 16, 22);
      ctx.strokeStyle = '#FFD43B';
      ctx.lineWidth = 3;
      ctx.strokeRect(-12, -17, 24, 34);
      ctx.fillStyle = '#121712';
      ctx.font = 'bold 13px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('⚡', 0, 5);
    }
    ctx.restore();
  }

  function render() {
    ctx.save();
    if (game.shakeTime > 0) {
      const mag = game.shakeTime * 22;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    const inFourAm = game.fourAmTimer > 0;

    // Sky gradient (switches to electric 4AM sunset during energy drink boost!)
    const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    if (inFourAm) {
      skyGrad.addColorStop(0, '#FF6A33');
      skyGrad.addColorStop(0.55, '#FFB84D');
      skyGrad.addColorStop(1, '#FFF1A6');
    } else {
      skyGrad.addColorStop(0, '#4AA8FF');
      skyGrad.addColorStop(0.65, '#99D8FF');
      skyGrad.addColorStop(1, '#DEF4FF');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, H);

    // Sun
    ctx.fillStyle = '#FFD43B';
    ctx.strokeStyle = '#121712';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(840, 74, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Parallax comic clouds
    drawCloud(((180 - game.cloudOffset) + W) % W, 72, 0.9);
    drawCloud(((540 - game.cloudOffset * 0.7) + W) % W, 102, 0.75);
    drawCloud(((820 - game.cloudOffset * 1.1) + W) % W, 62, 0.8);

    // Rolling distant green hill
    ctx.fillStyle = '#5ED168';
    ctx.strokeStyle = '#121712';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.quadraticCurveTo(240, GROUND_Y - 54, 480, GROUND_Y - 12);
    ctx.quadraticCurveTo(720, GROUND_Y - 62, W, GROUND_Y - 18);
    ctx.lineTo(W, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ground meadow strip
    ctx.fillStyle = '#3EB54A';
    ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
    ctx.strokeStyle = '#121712';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.lineTo(W, GROUND_Y);
    ctx.stroke();

    // Scrolling meadow grass tufts
    ctx.strokeStyle = '#121712';
    ctx.lineWidth = 2.5;
    for (let x = -game.bgOffset; x < W + 160; x += 160) {
      ctx.beginPath();
      ctx.moveTo(x + 28, GROUND_Y + 24);
      ctx.lineTo(x + 23, GROUND_Y + 14);
      ctx.moveTo(x + 28, GROUND_Y + 24);
      ctx.lineTo(x + 30, GROUND_Y + 12);
      ctx.moveTo(x + 28, GROUND_Y + 24);
      ctx.lineTo(x + 36, GROUND_Y + 15);
      ctx.stroke();
    }

    // Collectibles & obstacles
    game.items.forEach(drawItem);
    game.obstacles.forEach(drawObstacle);

    // Draw Skinny Full-Body GEPE
    const p = game.player;
    ctx.save();
    const bob = p.y >= GROUND_Y && game.mode === 'playing' ? Math.abs(Math.sin(p.runPhase)) * -6 : 0;
    const cx = p.x + p.w / 2;
    const cy = p.y - p.h / 2 + bob;

    // Ground shadow
    const shadowScale = Math.max(0.35, 1 - (GROUND_Y - p.y) / 260);
    ctx.fillStyle = 'rgba(18, 23, 18, 0.24)';
    ctx.beginPath();
    ctx.ellipse(cx, GROUND_Y + 5, 38 * shadowScale, 8 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(cx, cy);
    if (game.mode === 'gameover') {
      ctx.rotate(Math.PI * 0.85);
    } else {
      ctx.rotate(p.rot);
    }

    // Golden aura in 4AM Mode
    if (inFourAm) {
      ctx.fillStyle = 'rgba(255, 212, 59, 0.42)';
      ctx.beginPath();
      ctx.arc(0, 0, 58, 0, Math.PI * 2);
      ctx.fill();
    }

    if (gepeParts.ready) {
      ctx.imageSmoothingEnabled = false;
      const inAir = p.y < GROUND_Y - 2;
      const isDoubleJumping = inAir && p.jumpsLeft === 0;
      const gallopRate = inFourAm ? 2.1 : 1.5;

      function getLegAngle(leg) {
        if (game.mode === 'idle') return 0;
        if (game.mode === 'gameover') return leg.isFront ? -0.45 : 0.45;
        if (isDoubleJumping) {
          // Frantic mid-air twig-leg scramble on double-jump!
          const kick = Math.sin(performance.now() * 0.028 + (leg.pair === 'A' ? 0 : Math.PI)) * 0.58;
          return kick + (leg.isFront ? -0.25 : 0.25);
        }
        if (inAir) {
          // Cartoon goat leap pose: front legs tucked forward, back legs kicked back
          return leg.isFront
            ? (leg.far ? -0.38 : -0.58)
            : (leg.far ? 0.36 : 0.56);
        }
        // Running gallop cycle!
        const phase = p.runPhase * gallopRate;
        const swing = Math.sin(phase) * (inFourAm ? 0.62 : 0.48);
        return leg.pair === 'A' ? swing : -swing;
      }

      function drawLeg(leg) {
        ctx.save();
        const px = -p.w / 2 + leg.nx * p.w;
        const py = -p.h / 2 + leg.ny * p.h;
        ctx.translate(px, py);
        ctx.rotate(getLegAngle(leg));
        ctx.drawImage(leg.canvas, leg.offX * p.w, leg.offY * p.h, leg.nw * p.w, leg.nh * p.h);
        ctx.restore();
      }

      // 1. Far legs behind torso
      gepeParts.legs.filter((l) => l.far).forEach(drawLeg);
      // 2. Torso + oversized head + tail
      ctx.drawImage(gepeParts.torso, -p.w / 2, -p.h / 2, p.w, p.h);
      // 3. Near legs on top
      gepeParts.legs.filter((l) => !l.far).forEach(drawLeg);
    } else if (gepeSprite.complete && gepeSprite.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(gepeSprite, -p.w / 2, -p.h / 2, p.w, p.h);
    }
    ctx.restore();

    // Comic speech bubble above GEPE
    if (p.speech && p.speechTimer > 0) {
      ctx.save();
      ctx.font = '700 13px "Fredoka", sans-serif';
      const tw = ctx.measureText(p.speech).width;
      const bw = tw + 22;
      const bh = 28;
      const bx = Math.min(W - bw - 12, Math.max(12, cx - bw / 2 + 24));
      const by = Math.max(12, p.y - p.h - 36 + bob);

      ctx.fillStyle = '#121712';
      ctx.beginPath();
      ctx.roundRect(bx + 3, by + 3, bw, bh, 12);
      ctx.fill();

      ctx.fillStyle = inFourAm ? '#FFD43B' : '#FFFFFF';
      ctx.strokeStyle = '#121712';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#121712';
      ctx.textAlign = 'center';
      ctx.fillText(p.speech, bx + bw / 2, by + 18);
      ctx.restore();
    }

    // 4AM Mode Banner
    if (inFourAm) {
      ctx.save();
      ctx.fillStyle = '#121712';
      ctx.font = 'bold 14px "Space Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`⚡ 4AM MODE (${game.fourAmTimer.toFixed(1)}s) — INVINCIBLE!`, 18, 30);
      ctx.restore();
    }

    // Particles
    game.particles.forEach((pt) => {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    });
    ctx.globalAlpha = 1;

    // Floating score popups
    game.popups.forEach((pop) => {
      ctx.save();
      ctx.globalAlpha = Math.min(1, pop.life * 1.4);
      ctx.font = 'bold 14px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(pop.text, pop.x + 1, pop.y + 1);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    });

    ctx.restore();
  }

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // =========================================================================
  // Input Handling (Keyboard Space/ArrowUp, Click/Tap, Dedicated Jump Button)
  // =========================================================================

  startBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    startGame();
  });

  jumpBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    triggerJump();
  });

  stageEl.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    triggerJump();
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') {
      // Only hijack Space/ArrowUp when the game section is in view or actively playing
      const rect = stageEl.getBoundingClientRect();
      const inView = rect.top < window.innerHeight && rect.bottom > 0;
      if (inView || game.mode === 'playing') {
        e.preventDefault();
        triggerJump();
      }
    }
  });
})();
