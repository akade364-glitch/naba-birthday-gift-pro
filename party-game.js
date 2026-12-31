/**
 * Stage 6 — 6-Step Birthday Party Adventure Engine
 * 1) Shop (guided 3 ingredients + balloon theme + candle style + kitten 2.5D accessory)
 * 2) Kitchen (pour 3 -> mix/knead -> bake, language-reactive mixState)
 * 3) Decorate (data-ck SVG cake with zero duplicate IDs on clone)
 * 4) Meadow (pick 5 tulips with BiDi-safe ratio counter)
 * 5) Party Room (custom cake + tulip vase + themed balloon inflation with inflate SFX)
 * 6) Butterfly Arena (DPR + dt moonlit canvas, parabolic gravity jump arc, zero leaked balloons)
 */

import { GAME_I18N, I18N, fmtDigits, formatRatio } from './i18n.js';
import {
  TULIP_PALETTES,
  BALLOON_THEMES,
  createPainterlyMoonCanvas,
  drawPainterlyMoon,
  drawPainterlyTulip,
  drawPainterlyButterfly
} from './painterly-canvas.js';
import { ATLAS_META } from './kitten-rig-25d.js';

const FLAVOR_COLORS = {
  pink: { b: '#d99aa6', t: '#c97d8d', s: '#a66170', d: '#fbf6ee' },
  vanilla: { b: '#f3dfb4', t: '#e8ca8e', s: '#c09854', d: '#fffdf7' },
  lavender: { b: '#c7b8e6', t: '#b39ed9', s: '#7d69a8', d: '#f7f4fc' },
  choco: { b: '#7c503c', t: '#613c2c', s: '#472a1d', d: '#f2e1d5' }
};

const CANDLE_STYLES = {
  gold: ['#f2c97d', '#e5b254', '#f2c97d'],
  pink: ['#f2bcc9', '#d47488', '#f2bcc9'],
  pastel: ['#e89bb0', '#f2c97d', '#9ec9f2']
};

const ACC_ATLAS_MAP = {
  crown: { layer: 'acc_crown', w: 38, dy: -45, rot: -0.14 },
  bow: { layer: 'acc_bow', w: 32, dy: -42, rot: -0.10 },
  hat: { layer: 'acc_hat', w: 34, dy: -52, rot: -0.08 }
};

export function createPartyGame({
  audio,
  kitten,
  fx,
  getLang,
  showToast,
  onExitToFinale,
  onSyncSafeZones
}) {
  const gState = {
    step: 1,
    maxReachedStep: 1,
    boughtIngs: new Set(),
    pouredIngs: new Set(),
    mixPct: 0,
    mixState: 'prompt', // 'prompt' | 'done' | 'baking' | 'ready'
    baked: false,
    accessory: 'none',
    candleStyle: 'gold',
    flavor: 'pink',
    toppings: new Set(),
    balloonTheme: 'rose',
    balloonsInflated: 0,
    pickedTulips: new Set()
  };

  let bakeTimer = null;
  let whiskTimer = null;
  let bfRaf = null;
  let bfTimerInt = null;
  let bfRunning = false;
  let bfLastTime = 0;
  let bfScore = 0;
  let bfTimeLeft = 30;
  let bfTargets = [];
  let bfSparkles = [];
  let bfStars = [];
  let bfMoonCanvas = null;
  let bfW = 390;
  let bfH = 700;
  const bfCat = {
    x: 200, y: 480,
    startX: 200, startY: 480,
    targetX: 200, targetY: 480,
    arcActive: false,
    arcT: 0,
    arcDur: 0.34,
    peakH: 76,
    jumpY: 0,
    squashX: 1,
    squashY: 1,
    facingLeft: false
  };

  const bfCanvasEl = document.getElementById('butterfly-game-canvas');
  const bfCtx = bfCanvasEl ? bfCanvasEl.getContext('2d') : null;

  // Load clean single kitten sprite + atlas for Step 6 butterfly arena
  const arenaKittenImg = new Image();
  arenaKittenImg.src = 'assets/kitten.webp';
  const arenaAtlasImg = new Image();
  arenaAtlasImg.src = 'assets/kitten_atlas.webp';

  function getGt() {
    return GAME_I18N[getLang()] || GAME_I18N.ar;
  }

  function pulseElements(selector) {
    document.querySelectorAll(selector).forEach((el) => {
      el.classList.remove('needs-pulse');
      void el.offsetWidth;
      el.classList.add('needs-pulse');
    });
  }

  function applyCakeVisuals() {
    const svg = document.getElementById('custom-cake-svg');
    if (!svg) return;
    const fl = FLAVOR_COLORS[gState.flavor] || FLAVOR_COLORS.pink;
    const bottom = svg.querySelector('[data-ck="bottom-tier"]');
    const top = svg.querySelector('[data-ck="top-tier"]');
    const bDrip = svg.querySelector('[data-ck="bottom-drip"]');
    const tDrip = svg.querySelector('[data-ck="top-drip"]');
    if (bottom) { bottom.setAttribute('fill', fl.b); bottom.setAttribute('stroke', fl.s); }
    if (top) { top.setAttribute('fill', fl.t); top.setAttribute('stroke', fl.s); }
    if (bDrip) bDrip.setAttribute('fill', fl.d);
    if (tDrip) tDrip.setAttribute('fill', fl.d);

    ['strawberries', 'macarons', 'flowers', 'gold', 'candles'].forEach((tp) => {
      const layer = svg.querySelector(`[data-ck="layer-${tp}"]`);
      if (layer) layer.setAttribute('opacity', gState.toppings.has(tp) ? '1' : '0');
    });

    const cols = CANDLE_STYLES[gState.candleStyle] || CANDLE_STYLES.gold;
    ['c1', 'c2', 'c3'].forEach((ck, i) => {
      const c = svg.querySelector(`[data-ck="${ck}"]`);
      if (c) c.setAttribute('fill', cols[i]);
    });
  }

  function setHtmlRatio(el, prefix, cur, max, suffix = '') {
    if (!el) return;
    const lang = getLang();
    el.textContent = '';
    if (prefix) el.append(`${prefix} `);
    const span = document.createElement('span');
    span.className = 'tabular-nums';
    if (lang === 'en') span.dir = 'ltr';
    span.textContent = formatRatio(cur, max, lang);
    el.append(span);
    if (suffix) el.append(` ${suffix}`);
  }

  function syncMixLabel() {
    const gt = getGt();
    const lbl = document.getElementById('kitchen-mix-label');
    if (!lbl) return;
    if (gState.mixState === 'done') lbl.textContent = gt.kitchen.mixDone;
    else if (gState.mixState === 'baking') lbl.textContent = gt.kitchen.bakingText;
    else if (gState.mixState === 'ready') lbl.textContent = gt.kitchen.bakedReady;
    else lbl.textContent = gt.kitchen.mixPrompt;
  }

  function syncStepPills() {
    const gt = getGt();
    document.querySelectorAll('.game-step-pill').forEach((pill) => {
      const s = Number(pill.dataset.gstep);
      pill.classList.toggle('active', s === gState.step);
      pill.classList.toggle('done', s < gState.step || (s <= gState.maxReachedStep && s !== gState.step));
      pill.disabled = s > gState.maxReachedStep;
      pill.setAttribute('aria-label', gt.stepLabels[s] || '');
      if (s === gState.step) pill.setAttribute('aria-current', 'step');
      else pill.removeAttribute('aria-current');
    });
  }

  function syncTexts() {
    const lang = getLang();
    const gt = getGt();
    const t = I18N[lang] || I18N.ar;

    document.getElementById('game-guide-text').textContent = gt.guides[gState.step] || gt.guides[1];
    syncStepPills();

    // Step 1: Shop
    document.getElementById('ing-flour-lbl').textContent = gt.shop.flour;
    document.getElementById('ing-cream-lbl').textContent = gt.shop.cream;
    document.getElementById('ing-vanilla-lbl').textContent = gt.shop.vanilla;
    document.getElementById('sh-balloons-lbl').textContent = gt.shop.balloonsLbl;
    document.getElementById('bt-rose').textContent = gt.shop.balloonRose;
    document.getElementById('bt-lavender').textContent = gt.shop.balloonLavender;
    document.getElementById('bt-peach').textContent = gt.shop.balloonPeach;
    document.getElementById('sh-candles-lbl').textContent = gt.shop.candlesLbl;
    document.getElementById('cs-gold').textContent = gt.shop.candleGold;
    document.getElementById('cs-pink').textContent = gt.shop.candlePink;
    document.getElementById('cs-pastel').textContent = gt.shop.candlePastel;
    document.getElementById('sh-outfit-lbl').textContent = gt.shop.outfitLbl;
    document.getElementById('acc-crown-lbl').textContent = gt.shop.accCrown;
    document.getElementById('acc-bow-lbl').textContent = gt.shop.accBow;
    document.getElementById('acc-hat-lbl').textContent = gt.shop.accHat;
    setHtmlRatio(document.getElementById('shop-basket-status'), gt.shop.basketPrefix, gState.boughtIngs.size, 3, gt.shop.basketSuffix);

    // Step 2: Kitchen
    document.getElementById('pour-flour-btn').textContent = gt.kitchen.pourFlour;
    document.getElementById('pour-cream-btn').textContent = gt.kitchen.pourCream;
    document.getElementById('pour-vanilla-btn').textContent = gt.kitchen.pourVanilla;
    document.getElementById('kitchen-stir-btn').textContent = gt.kitchen.stirBtn;
    document.getElementById('kitchen-bake-btn').textContent = gt.kitchen.bakeBtn;
    document.getElementById('kitchen-mix-pct').textContent = `${fmtDigits(gState.mixPct, lang)}%`;
    document.getElementById('mixing-bowl-zone').setAttribute('aria-label', t.a11y.mixingBowl);
    syncMixLabel();

    // Step 3: Decorate
    document.getElementById('custom-cake-svg').setAttribute('aria-label', t.a11y.customCake);
    document.getElementById('fl-pink').textContent = gt.decorate.flavorPink;
    document.getElementById('fl-vanilla').textContent = gt.decorate.flavorVanilla;
    document.getElementById('fl-lavender').textContent = gt.decorate.flavorLavender;
    document.getElementById('fl-choco').textContent = gt.decorate.flavorChoco;
    document.getElementById('tp-strawberries').textContent = gt.decorate.topStrawberries;
    document.getElementById('tp-macarons').textContent = gt.decorate.topMacarons;
    document.getElementById('tp-flowers').textContent = gt.decorate.topFlowers;
    document.getElementById('tp-gold').textContent = gt.decorate.topGold;
    document.getElementById('tp-candles').textContent = gt.decorate.topCandles;

    // Step 4: Meadow
    setHtmlRatio(document.getElementById('meadow-basket-lbl'), gt.meadow.pickedLbl, gState.pickedTulips.size, 5);
    document.querySelectorAll('[data-pick-tulip]').forEach((btn) => {
      const idx = Number(btn.getAttribute('data-pick-tulip')) + 1;
      btn.setAttribute('aria-label', t.a11y.tulip(idx));
    });

    // Step 5: Party Room
    document.getElementById('party-tulip-vase-img').alt = t.a11y.altVase;
    const inflateTextEl = document.getElementById('inflate-balloon-text');
    inflateTextEl.textContent = '';
    inflateTextEl.append(`${gt.party.inflatePrefix} (`);
    const spanB = document.createElement('span');
    spanB.className = 'tabular-nums';
    if (lang === 'en') spanB.dir = 'ltr';
    spanB.textContent = formatRatio(gState.balloonsInflated, 5, lang);
    inflateTextEl.append(spanB, ')');
    document.getElementById('g-party-cheer-text').textContent = gt.party.cheerBtn;

    // Navigation & Step 6 overlay
    document.getElementById('g-next-1').textContent = gt.next1;
    document.getElementById('g-next-2').textContent = gt.next2;
    document.getElementById('g-next-3').textContent = gt.next3;
    document.getElementById('g-next-4').textContent = gt.next4;
    document.getElementById('g-next-5').textContent = gt.next5;

    document.getElementById('butterfly-game-canvas').setAttribute('aria-label', t.a11y.butterflyCanvas);
    document.getElementById('bf-score-num').textContent = fmtDigits(bfScore, lang);
    document.getElementById('bf-timer-label').textContent = `${fmtDigits(bfTimeLeft, lang)} ${gt.timerUnit}`;
    document.getElementById('bf-replay-btn').textContent = gt.replayBtn;
    document.getElementById('bf-finish-btn').textContent = gt.finishBtn;
    if (!document.getElementById('bf-result-overlay').classList.contains('hidden')) {
      document.getElementById('bf-win-title').textContent = gt.winTitle;
      document.getElementById('bf-win-sub').textContent = gt.winSub(bfScore);
    }
  }

  function renderCustomPartyScene() {
    applyCakeVisuals();
    const slot = document.getElementById('party-cake-slot');
    const sourceSvg = document.getElementById('custom-cake-svg');
    if (!slot || !sourceSvg) return;
    // Zero duplicate IDs: source cake uses data-ck attributes exclusively
    const clone = sourceSvg.cloneNode(true);
    clone.removeAttribute('id');
    clone.setAttribute('class', 'custom-cake-clone');
    clone.setAttribute('aria-hidden', 'true');
    slot.innerHTML = '';
    slot.appendChild(clone);
    fx.spawnBalloonBurst(3, gState.balloonTheme);
  }

  function resizeButterflyCanvas() {
    if (!bfCanvasEl || !bfCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    bfW = window.innerWidth;
    bfH = window.innerHeight;
    bfCanvasEl.width = Math.max(1, Math.floor(bfW * dpr));
    bfCanvasEl.height = Math.max(1, Math.floor(bfH * dpr));
    bfCanvasEl.style.width = `${bfW}px`;
    bfCanvasEl.style.height = `${bfH}px`;
    bfCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bfCat.x = Math.max(48, Math.min(bfW - 48, bfCat.x));
    bfCat.y = Math.max(140, Math.min(bfH - 72, bfCat.y));
  }

  function spawnMiniButterfly() {
    const cols = ['#6ec6ff', '#dceeff', '#f2c97d', '#e89bb0', '#c7b0e8'];
    return {
      x: 34 + Math.random() * Math.max(60, bfW - 68),
      y: 132 + Math.random() * Math.max(90, bfH - 250),
      vx: (Math.random() - 0.5) * 92,
      vy: (Math.random() - 0.5) * 66,
      phase: Math.random() * Math.PI * 2,
      color: cols[Math.floor(Math.random() * cols.length)],
      size: 13 + Math.random() * 5
    };
  }

  function spawnCatchSparkles(x, y, color, count = 12) {
    for (let k = 0; k < count; k++) {
      const ang = (Math.PI * 2 * k) / count + Math.random() * 0.4;
      const spd = 45 + Math.random() * 110;
      bfSparkles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        life: 1,
        color
      });
    }
  }

  function catchButterflyAtIndex(i) {
    const b = bfTargets[i];
    if (!b) return;
    bfScore++;
    audio.playButterflyChime();
    spawnCatchSparkles(b.x, b.y, b.color, 12);
    bfTargets.splice(i, 1);
    bfTargets.push(spawnMiniButterfly());
    document.getElementById('bf-score-num').textContent = fmtDigits(bfScore, getLang());
  }

  function stopButterflyGame() {
    bfRunning = false;
    if (bfRaf) { cancelAnimationFrame(bfRaf); bfRaf = null; }
    if (bfTimerInt) { clearInterval(bfTimerInt); bfTimerInt = null; }
  }

  function finishButterflyGame() {
    stopButterflyGame();
    const gt = getGt();
    document.getElementById('bf-win-title').textContent = gt.winTitle;
    document.getElementById('bf-win-sub').textContent = gt.winSub(bfScore);
    document.getElementById('bf-result-overlay').classList.remove('hidden');
    fx.launchConfetti(80);
    audio.playCatPurr(1800);
  }

  function startButterflyGame() {
    if (!bfCanvasEl || !bfCtx) return;
    stopButterflyGame();
    fx.clearBalloons();
    kitten.setVisible(false);
    resizeButterflyCanvas();

    if (!bfMoonCanvas) bfMoonCanvas = createPainterlyMoonCanvas(192);
    bfRunning = true;
    bfScore = 0;
    bfTimeLeft = 30;
    bfCat.x = bfW * 0.5;
    bfCat.y = bfH * 0.76;
    bfCat.targetX = bfCat.x;
    bfCat.targetY = bfCat.y;
    bfCat.arcActive = false;
    bfCat.jumpY = 0;
    bfCat.squashX = 1;
    bfCat.squashY = 1;

    bfTargets = Array.from({ length: 8 }, spawnMiniButterfly);
    bfStars = Array.from({ length: 82 }, () => ({
      x: Math.random() * bfW,
      y: Math.random() * bfH * 0.68,
      r: 0.75 + Math.random() * 1.4,
      p: Math.random() * Math.PI * 2
    }));
    bfSparkles = [];

    document.getElementById('bf-result-overlay').classList.add('hidden');
    syncTexts();

    bfTimerInt = setInterval(() => {
      if (!bfRunning) return;
      bfTimeLeft = Math.max(0, bfTimeLeft - 1);
      document.getElementById('bf-timer-label').textContent = `${fmtDigits(bfTimeLeft, getLang())} ${getGt().timerUnit}`;
      if (bfTimeLeft <= 0) finishButterflyGame();
    }, 1000);

    bfLastTime = performance.now();

    function loop(now) {
      if (!bfRunning) return;
      const dt = Math.min(Math.max((now - bfLastTime) / 1000, 0.001), 0.05);
      bfLastTime = now;

      const sky = bfCtx.createLinearGradient(0, 0, 0, bfH);
      sky.addColorStop(0, '#040b1a');
      sky.addColorStop(0.58, '#0b2246');
      sky.addColorStop(1, '#081e28');
      bfCtx.fillStyle = sky;
      bfCtx.fillRect(0, 0, bfW, bfH);

      // Twinkling stars
      for (const st of bfStars) {
        const a = 0.32 + 0.58 * Math.abs(Math.sin(now * 0.0018 + st.p));
        bfCtx.fillStyle = `rgba(220, 238, 255, ${a.toFixed(3)})`;
        bfCtx.beginPath();
        bfCtx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        bfCtx.fill();
      }

      // Moon
      drawPainterlyMoon(bfCtx, bfMoonCanvas, bfW * 0.78, bfH * 0.24, Math.min(36, bfW * 0.09));

      // Painterly midnight tulips across bottom meadow
      const tc = Math.max(12, Math.floor(bfW / 32));
      for (let i = 0; i < tc; i++) {
        const tx = (i + 0.5) * (bfW / tc);
        const h = 48 + (i % 4) * 18;
        const sway = Math.sin(now * 0.0018 + i * 0.7) * 5;
        drawPainterlyTulip(bfCtx, tx, bfH + 6, h, 0.92 + (i % 3) * 0.14, TULIP_PALETTES[i % TULIP_PALETTES.length], sway, 0.08);
      }

      // Parabolic gravity jump arc for dressed-up kitten
      if (bfCat.arcActive) {
        bfCat.arcT += dt / bfCat.arcDur;
        const u = Math.min(1, bfCat.arcT);
        bfCat.x = bfCat.startX + (bfCat.targetX - bfCat.startX) * u;
        bfCat.y = bfCat.startY + (bfCat.targetY - bfCat.startY) * u;
        bfCat.jumpY = 4 * bfCat.peakH * u * (1 - u);
        bfCat.squashX = 0.93;
        bfCat.squashY = 1.09;
        if (u >= 1) {
          bfCat.arcActive = false;
          bfCat.jumpY = 0;
          bfCat.squashX = 1.15;
          bfCat.squashY = 0.86;
          spawnCatchSparkles(bfCat.x, bfCat.y + 30, '#f2c97d', 6);
        }
      } else {
        bfCat.squashX += (1 - bfCat.squashX) * Math.min(1, dt * 11);
        bfCat.squashY += (1 - bfCat.squashY) * Math.min(1, dt * 11);
      }

      // Butterflies update + draw + collision against kitten center
      const catchR = 68;
      for (let i = bfTargets.length - 1; i >= 0; i--) {
        const b = bfTargets[i];
        b.phase += dt * 11;
        b.x += b.vx * dt;
        b.y += (b.vy + Math.sin(b.phase * 0.45) * 28) * dt;
        if (b.x < 24) { b.x = 24; b.vx = Math.abs(b.vx); }
        if (b.x > bfW - 24) { b.x = bfW - 24; b.vx = -Math.abs(b.vx); }
        if (b.y < 126) { b.y = 126; b.vy = Math.abs(b.vy); }
        if (b.y > bfH - 86) { b.y = bfH - 86; b.vy = -Math.abs(b.vy); }
        drawPainterlyButterfly(bfCtx, b.x, b.y, b.size, b.phase, b.color, 0.96, 0);

        const kx = bfCat.x;
        const ky = bfCat.y - bfCat.jumpY;
        if (Math.hypot(b.x - kx, b.y - ky) < catchR) {
          catchButterflyAtIndex(i);
        }
      }

      // Ground shadow under kitten
      const shadowScale = Math.max(0.45, 1 - bfCat.jumpY / 180);
      bfCtx.save();
      bfCtx.fillStyle = `rgba(2, 6, 18, ${(0.45 * shadowScale).toFixed(3)})`;
      bfCtx.beginPath();
      bfCtx.ellipse(bfCat.x, bfCat.y + 34, 34 * shadowScale, 8 * shadowScale, 0, 0, Math.PI * 2);
      bfCtx.fill();
      bfCtx.restore();

      // Draw single dressed-up kitten sprite + chosen painted accessory from atlas
      bfCtx.save();
      bfCtx.translate(bfCat.x, bfCat.y - bfCat.jumpY);
      if (bfCat.facingLeft) bfCtx.scale(-1, 1);
      bfCtx.scale(bfCat.squashX, bfCat.squashY);
      if (arenaKittenImg.complete && arenaKittenImg.naturalWidth > 0) {
        bfCtx.drawImage(arenaKittenImg, -46, -46, 92, 92);
      }
      const accCfg = ACC_ATLAS_MAP[gState.accessory];
      if (accCfg && arenaAtlasImg.complete && arenaAtlasImg.naturalWidth > 0) {
        const meta = ATLAS_META.layers[accCfg.layer];
        const dw = accCfg.w;
        const dh = dw * (meta.ah / meta.aw);
        bfCtx.save();
        bfCtx.rotate(accCfg.rot);
        bfCtx.drawImage(arenaAtlasImg, meta.ax, meta.ay, meta.aw, meta.ah, -dw / 2, accCfg.dy, dw, dh);
        bfCtx.restore();
      }
      bfCtx.restore();

      // Sparkles
      for (let i = bfSparkles.length - 1; i >= 0; i--) {
        const sp = bfSparkles[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 120 * dt;
        sp.life -= dt * 1.9;
        if (sp.life <= 0) { bfSparkles.splice(i, 1); continue; }
        bfCtx.save();
        bfCtx.globalAlpha = Math.max(0, sp.life);
        bfCtx.fillStyle = sp.color;
        bfCtx.beginPath();
        bfCtx.arc(sp.x, sp.y, 3.2, 0, Math.PI * 2);
        bfCtx.fill();
        bfCtx.restore();
      }

      bfRaf = requestAnimationFrame(loop);
    }
    bfRaf = requestAnimationFrame(loop);
  }

  function launchCatTo(clientX, clientY, allowDirectCatch = false) {
    if (!bfRunning) return;
    const tx = Math.max(46, Math.min(bfW - 46, clientX));
    const ty = Math.max(132, Math.min(bfH - 76, clientY));
    if (Math.abs(tx - bfCat.x) > 4) bfCat.facingLeft = tx < bfCat.x;
    bfCat.startX = bfCat.x;
    bfCat.startY = bfCat.y;
    bfCat.targetX = tx;
    bfCat.targetY = ty;
    bfCat.arcT = 0;
    bfCat.arcActive = true;
    bfCat.peakH = Math.min(92, Math.max(46, Math.hypot(tx - bfCat.x, ty - bfCat.y) * 0.32));
    bfCat.arcDur = Math.min(0.42, Math.max(0.24, Math.hypot(tx - bfCat.x, ty - bfCat.y) / 680));
    audio.playCatCuriousJump();

    // Direct tap near a butterfly rewards responsive taps immediately on touchscreens
    if (allowDirectCatch) {
      for (let i = bfTargets.length - 1; i >= 0; i--) {
        if (Math.hypot(bfTargets[i].x - clientX, bfTargets[i].y - clientY) < 72) {
          catchButterflyAtIndex(i);
          break;
        }
      }
    }
  }

  if (bfCanvasEl) {
    bfCanvasEl.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      launchCatTo(e.clientX, e.clientY, true);
    });
    bfCanvasEl.addEventListener('pointermove', (e) => {
      if ((e.buttons || e.pointerType === 'touch') && !bfCat.arcActive) {
        e.stopPropagation();
        launchCatTo(e.clientX, e.clientY, false);
      }
    });
  }

  function enterStep(stepNum) {
    gState.step = stepNum;
    if (stepNum > gState.maxReachedStep) gState.maxReachedStep = stepNum;
    kitten.clearSpeech();

    const s6Bg = document.getElementById('stage6-bg');
    if (s6Bg) {
      s6Bg.classList.remove('shop-scene-bg', 'kitchen-scene-bg', 'meadow-scene-bg', 'room-scene-bg', 'field-scene-bg');
      if (stepNum === 1) s6Bg.classList.add('shop-scene-bg');
      else if (stepNum === 2 || stepNum === 3) s6Bg.classList.add('kitchen-scene-bg');
      else if (stepNum === 4) s6Bg.classList.add('meadow-scene-bg');
      else if (stepNum === 5) s6Bg.classList.add('room-scene-bg');
      else s6Bg.classList.add('field-scene-bg');
    }

    for (let i = 1; i <= 6; i++) {
      const panel = document.getElementById(`gstep-${i}`);
      if (panel) panel.classList.toggle('hidden', i !== stepNum);
    }

    const bfHud = document.getElementById('bf-live-hud');
    if (stepNum === 6) {
      fx.clearBalloons();
      bfCanvasEl.classList.remove('hidden');
      bfHud.classList.remove('hidden');
      startButterflyGame();
    } else {
      stopButterflyGame();
      bfCanvasEl.classList.add('hidden');
      bfHud.classList.add('hidden');
      document.getElementById('bf-result-overlay').classList.add('hidden');
      kitten.setVisible(true);
      kitten.setStageLighting(stepNum === 5 ? 'candlelit' : 'daylight');
      kitten.placeInstant(window.innerWidth > 640 ? 96 : 64, window.innerHeight - 16);
      if (stepNum === 5) renderCustomPartyScene();
      if (stepNum === 3) applyCakeVisuals();
      const quip = getGt().kittenQuips[stepNum];
      if (quip) kitten.say(quip, 3200);
    }

    syncTexts();
    onSyncSafeZones();
  }

  function reset() {
    stopButterflyGame();
    if (bakeTimer) { clearTimeout(bakeTimer); bakeTimer = null; }
    if (whiskTimer) { clearTimeout(whiskTimer); whiskTimer = null; }

    gState.step = 1;
    gState.maxReachedStep = 1;
    gState.boughtIngs.clear();
    gState.pouredIngs.clear();
    gState.mixPct = 0;
    gState.mixState = 'prompt';
    gState.baked = false;
    gState.candleStyle = 'gold';
    gState.flavor = 'pink';
    gState.toppings.clear();
    gState.balloonTheme = 'rose';
    gState.balloonsInflated = 0;
    gState.pickedTulips.clear();
    gState.accessory = 'none';
    kitten.setAccessory('none');

    document.querySelectorAll('[data-shop-ing]').forEach((b) => b.classList.remove('bought', 'needs-pulse'));
    document.querySelectorAll('[data-pour]').forEach((b) => b.classList.remove('poured', 'needs-pulse'));
    document.querySelectorAll('[data-pick-tulip]').forEach((b) => b.classList.remove('picked'));
    document.querySelectorAll('[data-btheme]').forEach((b) => b.classList.toggle('selected', b.dataset.btheme === 'rose'));
    document.querySelectorAll('[data-candle-style]').forEach((b) => b.classList.toggle('selected', b.dataset.candleStyle === 'gold'));
    document.querySelectorAll('[data-acc]').forEach((b) => b.classList.remove('selected'));
    document.querySelectorAll('[data-flavor]').forEach((b) => b.classList.toggle('selected', b.dataset.flavor === 'pink'));
    document.querySelectorAll('[data-topping]').forEach((b) => b.classList.remove('selected'));

    const batter = document.getElementById('bowl-batter');
    if (batter) { batter.setAttribute('opacity', '0.28'); batter.setAttribute('fill', '#f6e7c8'); }
    document.getElementById('kitchen-mix-fill').style.width = '0%';
    document.getElementById('kitchen-stir-btn').classList.remove('hidden');
    document.getElementById('kitchen-bake-btn').classList.add('hidden');
    document.getElementById('g-next-2').classList.add('hidden');
    document.getElementById('party-cake-slot').innerHTML = '';
    applyCakeVisuals();
    syncTexts();
  }

  function stepBack() {
    if (gState.step > 1) enterStep(gState.step - 1);
    else onExitToFinale();
  }

  // ---- Wire Controls ----
  document.querySelectorAll('.game-step-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      const target = Number(pill.dataset.gstep);
      if (target <= gState.maxReachedStep && target !== gState.step) {
        audio.playSoftChime();
        enterStep(target);
      }
    });
  });

  // Step 1: Shop
  document.querySelectorAll('[data-shop-ing]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.shopIng;
      gState.boughtIngs.add(id);
      btn.classList.add('bought');
      btn.classList.remove('needs-pulse');
      audio.playButterflyChime();
      const r = btn.getBoundingClientRect();
      fx.spawnFloatingHearts(r.left + r.width / 2, r.top, 4);
      syncTexts();
      kitten.setEmotion('surprised', 1400);
    });
  });

  document.querySelectorAll('[data-btheme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-btheme]').forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
      gState.balloonTheme = btn.dataset.btheme;
      fx.spawnFestiveBalloon(true, gState.balloonTheme);
      audio.playSoftChime();
    });
  });

  document.querySelectorAll('[data-candle-style]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-candle-style]').forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
      gState.candleStyle = btn.dataset.candleStyle;
      applyCakeVisuals();
      audio.playSoftChime();
    });
  });

  document.querySelectorAll('[data-acc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const acc = btn.dataset.acc;
      const nextAcc = gState.accessory === acc ? 'none' : acc;
      gState.accessory = nextAcc;
      document.querySelectorAll('[data-acc]').forEach((b) => b.classList.toggle('selected', b.dataset.acc === nextAcc));
      kitten.setAccessory(nextAcc);
      audio.playCatPurr(1100);
      kitten.setEmotion('surprised', 1500);
    });
  });

  document.getElementById('g-next-1').addEventListener('click', () => {
    if (gState.boughtIngs.size < 3) {
      showToast(getGt().shop.needIngredients);
      pulseElements('[data-shop-ing]:not(.bought)');
      return;
    }
    audio.playSoftChime();
    enterStep(2);
  });

  // Step 2: Kitchen
  document.querySelectorAll('[data-pour]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.pour;
      if (gState.pouredIngs.has(id)) return;
      gState.pouredIngs.add(id);
      btn.classList.add('poured');
      btn.classList.remove('needs-pulse');
      audio.playButterflyChime();
      const batter = document.getElementById('bowl-batter');
      batter.setAttribute('opacity', String(0.32 + gState.pouredIngs.size * 0.22));
      if (id === 'cream') batter.setAttribute('fill', '#f4c7d2');
      const r = btn.getBoundingClientRect();
      fx.spawnFloatingHearts(r.left + r.width / 2, r.top, 4);
    });
  });

  function doMixStep() {
    if (gState.baked || gState.mixPct >= 100) return;
    if (gState.pouredIngs.size < 3) {
      showToast(getGt().kitchen.needPour);
      pulseElements('[data-pour]:not(.poured)');
      return;
    }
    gState.mixPct = Math.min(100, gState.mixPct + 10);
    document.getElementById('kitchen-mix-pct').textContent = `${fmtDigits(gState.mixPct, getLang())}%`;
    document.getElementById('kitchen-mix-fill').style.width = `${gState.mixPct}%`;
    const whisk = document.getElementById('kitchen-whisk');
    whisk.classList.remove('whisk-active');
    void whisk.offsetWidth;
    whisk.classList.add('whisk-active');
    if (whiskTimer) clearTimeout(whiskTimer);
    whiskTimer = setTimeout(() => whisk.classList.remove('whisk-active'), 400);
    audio.playSoftChime();
    if (gState.mixPct >= 100) {
      gState.mixState = 'done';
      syncMixLabel();
      document.getElementById('kitchen-stir-btn').classList.add('hidden');
      document.getElementById('kitchen-bake-btn').classList.remove('hidden');
      kitten.setEmotion('surprised', 1600);
    }
  }

  document.getElementById('kitchen-stir-btn').addEventListener('click', doMixStep);
  const bowlZone = document.getElementById('mixing-bowl-zone');
  let lastBowlMix = 0;
  bowlZone.addEventListener('pointerdown', (e) => { e.stopPropagation(); doMixStep(); });
  bowlZone.addEventListener('pointermove', (e) => {
    if (!e.buttons && e.pointerType !== 'touch') return;
    e.stopPropagation();
    const now = performance.now();
    if (now - lastBowlMix > 160) { lastBowlMix = now; doMixStep(); }
  });
  bowlZone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); doMixStep(); }
  });

  document.getElementById('kitchen-bake-btn').addEventListener('click', () => {
    if (gState.baked) return;
    gState.baked = true;
    gState.mixState = 'baking';
    document.getElementById('kitchen-bake-btn').classList.add('hidden');
    syncMixLabel();
    audio.playBreathSound();
    bakeTimer = setTimeout(() => {
      bakeTimer = null;
      gState.mixState = 'ready';
      audio.playButterflyChime();
      fx.launchConfetti(52);
      syncMixLabel();
      document.getElementById('g-next-2').classList.remove('hidden');
      kitten.setEmotion('dance', 2000);
    }, 1050);
  });

  document.getElementById('g-next-2').addEventListener('click', () => {
    audio.playSoftChime();
    enterStep(3);
  });

  // Step 3: Decorate
  document.querySelectorAll('[data-flavor]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-flavor]').forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
      gState.flavor = btn.dataset.flavor;
      applyCakeVisuals();
      audio.playSoftChime();
    });
  });

  document.querySelectorAll('[data-topping]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tp = btn.dataset.topping;
      if (gState.toppings.has(tp)) {
        gState.toppings.delete(tp);
        btn.classList.remove('selected');
      } else {
        gState.toppings.add(tp);
        btn.classList.add('selected');
        audio.playButterflyChime();
        kitten.setEmotion('surprised', 1300);
      }
      applyCakeVisuals();
    });
  });

  document.getElementById('g-next-3').addEventListener('click', () => {
    audio.playSoftChime();
    enterStep(4);
  });

  // Step 4: Meadow Tulip Picking
  document.querySelectorAll('[data-pick-tulip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.pickTulip;
      if (gState.pickedTulips.has(id)) return;
      gState.pickedTulips.add(id);
      btn.classList.add('picked');
      audio.playButterflyChime();
      const r = btn.getBoundingClientRect();
      fx.spawnFloatingHearts(r.left + r.width / 2, r.top, 5);
      kitten.walkTo(r.left + r.width / 2, window.innerHeight - 18);
      syncTexts();
      if (gState.pickedTulips.size >= 5) {
        fx.launchConfetti(48);
        kitten.setEmotion('dance', 2000);
      }
    });
  });

  document.getElementById('g-next-4').addEventListener('click', () => {
    if (gState.pickedTulips.size < 5) {
      showToast(getGt().meadow.needTulips);
      return;
    }
    audio.playSoftChime();
    enterStep(5);
  });

  // Step 5: Party Room
  document.getElementById('inflate-balloon-btn').addEventListener('click', () => {
    audio.playBalloonInflate();
    gState.balloonsInflated = Math.min(5, gState.balloonsInflated + 1);
    fx.spawnFestiveBalloon(true, gState.balloonTheme);
    syncTexts();
    kitten.setEmotion('jump', 1000);
  });

  document.getElementById('g-party-cheer-btn').addEventListener('click', () => {
    fx.launchConfetti(56);
    fx.spawnBalloonBurst(3, gState.balloonTheme);
    audio.playCatEatSound();
    kitten.setEmotion('eat', 2800);
  });

  document.getElementById('g-next-5').addEventListener('click', () => {
    audio.playSoftChime();
    enterStep(6);
  });

  // Step 6: Butterfly Arena controls
  document.getElementById('bf-replay-btn').addEventListener('click', () => {
    audio.playSoftChime();
    startButterflyGame();
  });
  document.getElementById('bf-finish-btn').addEventListener('click', () => {
    audio.playSoftChime();
    stopButterflyGame();
    onExitToFinale();
  });

  // Exported swatch reader verifies BALLOON_THEMES usage cleanly
  function getThemeSwatches(key) {
    return BALLOON_THEMES[key] || BALLOON_THEMES.rose;
  }

  return {
    reset,
    enterStep,
    stepBack,
    stopButterflyGame,
    syncTexts,
    handleResize: resizeButterflyCanvas,
    getThemeSwatches,
    getState: () => ({ ...gState, boughtCount: gState.boughtIngs.size, pouredCount: gState.pouredIngs.size, pickedCount: gState.pickedTulips.size, bfScore })
  };
}
