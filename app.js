/**
 * هدية نبأ ١/١ — Main Application Controller
 * Unites Stages 1–5 (Midnight Keepsake Storybook) + Stage 6 (6-Step Party Adventure)
 * with the 2.5D articulated puppet kitten, 5-track Web Audio engine, and trilingual UI.
 */

import { I18N, KITTEN_EXPRESSIONS, KITTEN_UI_STRINGS, TRACK_META, fmtDigits } from './i18n.js';
import { TRACK_DEFS, createAudioEngine } from './audio-engine.js';
import {
  BALLOON_THEMES_PAINTERLY,
  computeCoverRect,
  drawBreathingMoonCorona,
  drawNocturnalMist,
  createBokehParticles,
  updateAndDrawBokeh,
  drawLanternTulipReflection,
  drawPainterlyButterfly,
  drawPainterlyBalloon,
  drawSkyLantern,
  renderMidnightKeepsakeCard
} from './painterly-canvas.js';
import { createKittenRig25D } from './kitten-rig-25d.js';
import { createPartyGame } from './party-game.js';

const LANG_KEY = 'naba_gift_lang';
const STAGE_IDS = ['stage1-welcome', 'stage2-intro', 'stage3-room', 'stage4-table', 'stage5-finale', 'stage6-game'];
const MOON_NORM = { nx: 0.4968, ny: 0.2126, nr: 0.114 };

let currentLang = (() => {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    return I18N[saved] ? saved : 'ar';
  } catch {
    return 'ar';
  }
})();
let currentStage = 1;
let jarNoteIdx = 0;
let activeTulipIdx = 0;
let activeTableTab = 'letter';
let giftOpened = false;
let allTulipsShown = false;
let lastSavedWish = '';
let toastTimer = null;
let partyGame = null;
let partyGameStarted = false;

// Stage-scoped timer tracker (cancels stale speech/animations on stage transitions)
const stageTimers = new Set();
function scheduleStageTimer(fn, ms) {
  const id = setTimeout(() => {
    stageTimers.delete(id);
    fn();
  }, ms);
  stageTimers.add(id);
  return id;
}
function clearStageTimers() {
  stageTimers.forEach((id) => clearTimeout(id));
  stageTimers.clear();
}

function getExpr(key) {
  const bank = (KITTEN_EXPRESSIONS[currentLang] || KITTEN_EXPRESSIONS.ar)[key] || [];
  return bank[Math.floor(Math.random() * bank.length)] || '';
}

function showToast(msg) {
  const el = document.getElementById('toast-banner');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('visible');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('visible'), 3000);
}

// ---- Audio Engine ----
const audio = createAudioEngine(() => updateMusicUI(), 'warm');

// ---- Canvases (DPR <= 2, strictly dt-driven) ----
const nightCanvas = document.getElementById('night-canvas');
const nightCtx = nightCanvas.getContext('2d');
const fxCanvas = document.getElementById('fx-canvas');
const fxCtx = fxCanvas.getContext('2d');
const fieldBgImg = document.getElementById('field-bg-img');
const idleKittenImg = new Image();
idleKittenImg.src = 'assets/kitten.webp';

let nW = window.innerWidth;
let nH = window.innerHeight;
let bokehParticles = [];
let ambientButterflies = [];
let skyLanterns = [];
let fireworks = [];
let fxBalloons = [];
let fxConfetti = [];
let fxHearts = [];
let fxStardust = [];

function resizeCanvases() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  nW = window.innerWidth;
  nH = window.innerHeight;
  for (const [cv, ctx] of [[nightCanvas, nightCtx], [fxCanvas, fxCtx]]) {
    cv.width = Math.max(1, Math.floor(nW * dpr));
    cv.height = Math.max(1, Math.floor(nH * dpr));
    cv.style.width = `${nW}px`;
    cv.style.height = `${nH}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  bokehParticles = createBokehParticles(nW, nH);
  if (partyGame) partyGame.handleResize();
}

function initAmbientButterflies() {
  const cols = ['#6ec6ff', '#dceeff', '#f2c97d'];
  ambientButterflies = Array.from({ length: 6 }, (_, i) => ({
    x: (0.14 + Math.random() * 0.72) * nW,
    y: (0.28 + Math.random() * 0.48) * nH,
    vx: (Math.random() - 0.5) * 32,
    vy: (Math.random() - 0.5) * 18,
    phase: Math.random() * Math.PI * 2,
    size: 11 + (i % 3) * 3,
    color: cols[i % cols.length]
  }));
}

function spawnSkyLantern(wishText = '') {
  if (skyLanterns.length >= 10) skyLanterns.shift();
  skyLanterns.push({
    x: nW * (0.2 + Math.random() * 0.6),
    y: nH * 0.88,
    vy: -(36 + Math.random() * 18),
    swayPhase: Math.random() * Math.PI * 2,
    scale: 0.78 + Math.random() * 0.34,
    alpha: 1,
    text: wishText,
    seed: Math.random() * 100
  });
}

function spawnFireworkBurst(x, y) {
  const cols = ['#f2c97d', '#dceeff', '#e89bb0', '#6ec6ff'];
  const c = cols[Math.floor(Math.random() * cols.length)];
  for (let i = 0; i < 28; i++) {
    const a = (Math.PI * 2 * i) / 28 + Math.random() * 0.14;
    const sp = 55 + Math.random() * 105;
    fireworks.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 1,
      color: c,
      size: 2.0 + Math.random() * 1.4
    });
  }
}

function spawnFestiveBalloon(fromBottom = true, themeKey = 'rose') {
  if (fxBalloons.length >= 7) fxBalloons.shift();
  const pals = BALLOON_THEMES_PAINTERLY[themeKey] || BALLOON_THEMES_PAINTERLY.rose;
  const pal = pals[Math.floor(Math.random() * pals.length)];
  fxBalloons.push({
    x: 42 + Math.random() * Math.max(80, nW - 84),
    y: fromBottom ? nH + 46 : Math.random() * nH * 0.55,
    rx: 20 + Math.random() * 8,
    ry: 26 + Math.random() * 9,
    vy: -(44 + Math.random() * 24),
    swayPhase: Math.random() * Math.PI * 2,
    pal
  });
}

function spawnBalloonBurst(count = 4, themeKey = 'rose') {
  const n = Math.min(count, 6);
  for (let i = 0; i < n; i++) spawnFestiveBalloon(true, themeKey);
}

function clearBalloons() {
  fxBalloons.length = 0;
}

function launchConfetti(count = 64) {
  const cols = ['#f2c97d', '#d47488', '#6ec6ff', '#dceeff', '#c7b0e8'];
  for (let i = 0; i < count; i++) {
    fxConfetti.push({
      x: nW * (0.15 + Math.random() * 0.7),
      y: -12 - Math.random() * 60,
      vx: (Math.random() - 0.5) * 140,
      vy: 110 + Math.random() * 160,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 7,
      w: 6 + Math.random() * 5,
      h: 4 + Math.random() * 4,
      color: cols[i % cols.length],
      life: 1
    });
  }
}

function spawnFloatingHearts(x, y, count = 5) {
  for (let i = 0; i < count; i++) {
    fxHearts.push({
      x: x + (Math.random() - 0.5) * 30,
      y,
      vx: (Math.random() - 0.5) * 36,
      vy: -(52 + Math.random() * 46),
      size: 11 + Math.random() * 6,
      life: 1,
      color: i % 2 ? '#e89bb0' : '#f2c97d'
    });
  }
}

function spawnStardust(x, y, count = 10) {
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 25 + Math.random() * 80;
    fxStardust.push({
      x, y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      life: 1,
      size: 1.8 + Math.random() * 2.2,
      color: i % 3 === 0 ? '#f2c97d' : '#dceeff'
    });
  }
}

const fxApi = {
  spawnFestiveBalloon,
  spawnBalloonBurst,
  clearBalloons,
  launchConfetti,
  spawnFloatingHearts,
  spawnStardust
};

// ---- 2.5D Puppet Kitten ----
const kitten = createKittenRig25D({
  mount: document.body,
  atlasUrl: 'assets/kitten_atlas.webp',
  audioEngine: audio,
  scale: window.innerWidth <= 480 ? 0.25 : 0.30,
  x: 78,
  y: window.innerHeight - 16,
  strings: KITTEN_UI_STRINGS[currentLang],
  lighting: 'moonlit',
  autoRoam: true
});
kitten.setVisible(false);

function getActiveSafeZoneSelectors() {
  if (currentStage === 2) return ['#top-nav-bar', '.intro-center'];
  if (currentStage === 3) return ['#top-nav-bar', '.room-banner', '#cake-stage-area', '#stage3-room .controls-card'];
  if (currentStage === 4) return ['#top-nav-bar', '#table-tablist', '.table-center', '#table-cake-share-btn'];
  if (currentStage === 5) return ['#top-nav-bar', '#wish-sheet:not(.hidden)', '.finale-dock'];
  if (currentStage === 6) {
    return [
      '#top-nav-bar',
      '#game-steps-nav',
      '.guide-banner',
      '#gstep-1:not(.hidden)',
      '#gstep-2:not(.hidden)',
      '#gstep-3:not(.hidden)',
      '#gstep-4:not(.hidden) .basket-bar',
      '#gstep-5:not(.hidden)'
    ];
  }
  return ['#top-nav-bar'];
}

function syncSafeZones() {
  kitten.updateBounds();
  kitten.setSafeZones(getActiveSafeZoneSelectors());
}

// ---- Native <dialog> Safari light-dismiss fallback ----
function setupDialogDismiss(dialog) {
  if (!dialog) return;
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside = (
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width
      );
      if (!inside) dialog.close();
    });
  }
}
const hintDialog = document.getElementById('hint-dialog');
const musicDialog = document.getElementById('music-dialog');
setupDialogDismiss(hintDialog);
setupDialogDismiss(musicDialog);

// ---- Music UI ----
function updateMusicUI() {
  const t = I18N[currentLang] || I18N.ar;
  const activeId = audio.activeTrackId;
  const labelEl = document.getElementById('current-track-label');
  const shortTxt = t.shortTracks[activeId] || t.shortTracks.warm;
  labelEl.textContent = shortTxt;
  labelEl.dir = TRACK_META[activeId]?.isLtr ? 'ltr' : t.dir;

  document.getElementById('music-play-icon').innerHTML = audio.isPlaying
    ? '<use href="#ic-pause" />'
    : '<use href="#ic-play" />';
  document.getElementById('eq-indicator').classList.toggle('eq-paused', !audio.isPlaying || audio.isMuted);

  const muteBtn = document.getElementById('audio-mute-btn');
  muteBtn.setAttribute('aria-pressed', String(audio.isMuted));
  document.getElementById('audio-mute-icon').innerHTML = audio.isMuted
    ? '<use href="#ic-volume-off" />'
    : '<use href="#ic-volume-on" />';

  const autoBtn = document.getElementById('music-auto-btn');
  autoBtn.textContent = t.autoMode;
  autoBtn.classList.toggle('selected', !audio.manualTrackLock);
  document.getElementById('playlist-header').textContent = t.playlistHeader;

  const list = document.getElementById('playlist-items');
  list.textContent = '';
  TRACK_DEFS.forEach((tr) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const isAct = activeId === tr.id;
    btn.className = `track-btn${isAct ? ' active' : ''}`;
    const span = document.createElement('span');
    if (TRACK_META[tr.id]?.isLtr) {
      const bdi = document.createElement('bdi');
      bdi.dir = 'ltr';
      bdi.textContent = t.tracks[tr.id];
      span.appendChild(bdi);
    } else {
      span.textContent = t.tracks[tr.id];
    }
    const badge = document.createElement('span');
    badge.textContent = isAct && audio.isPlaying ? '●' : '♪';
    btn.append(span, badge);
    btn.addEventListener('click', () => {
      audio.switchTrack(tr.id, true);
      musicDialog.close();
    });
    list.appendChild(btn);
  });
}

function syncSceneMusic(stageNum) {
  if (stageNum === 3 || stageNum === 4 || stageNum === 6) audio.syncSceneAutoMusic('joy');
  else audio.syncSceneAutoMusic('warm');
}

// ---- Language Application ----
function updateBecauseText() {
  const t = I18N[currentLang] || I18N.ar;
  const el = document.getElementById('because-active-line');
  if (!el) return;
  el.textContent = allTulipsShown
    ? t.becauseLines.join('\n')
    : t.becauseLines[activeTulipIdx] || t.becauseLines[0];
}

function applyLanguage(lang) {
  currentLang = I18N[lang] ? lang : 'ar';
  try { localStorage.setItem(LANG_KEY, currentLang); } catch {}
  const t = I18N[currentLang];

  document.documentElement.lang = t.langCode;
  document.documentElement.dir = t.dir;
  document.body.setAttribute('data-lang', currentLang);
  document.title = t.pageTitle;

  document.getElementById('quick-lang-label').textContent = t.langChip;
  document.getElementById('nav-back-label').textContent = t.back;
  document.getElementById('nav-back-btn').setAttribute('aria-label', t.a11y.back);
  document.getElementById('stage-dots-nav').setAttribute('aria-label', t.a11y.navStages);
  document.querySelectorAll('.stage-dot').forEach((d) => {
    d.setAttribute('aria-label', t.a11y.stageLabels[Number(d.dataset.jumpStage)] || '');
  });
  document.getElementById('quick-lang-btn').setAttribute('aria-label', t.a11y.lang);
  document.getElementById('audio-mute-btn').setAttribute('aria-label', t.a11y.mute);
  document.getElementById('music-play-btn').setAttribute('aria-label', t.a11y.playPause);
  document.getElementById('music-drawer-toggle').setAttribute('aria-label', t.a11y.playlist);
  document.getElementById('music-close-btn').setAttribute('aria-label', t.a11y.close);

  document.getElementById('hint-title').textContent = t.hintTitle;
  document.getElementById('hint-text').textContent = t.hint;
  document.getElementById('hint-ok-btn').textContent = t.hintOk;

  document.getElementById('intro-date-badge').textContent = t.dateBadge;
  document.getElementById('intro-welcome-sub').textContent = t.welcomeSub;
  document.getElementById('enter-room-btn').textContent = t.name;
  document.getElementById('intro-tap-sub').textContent = t.introTapSub;

  document.getElementById('room-banner-text').textContent = t.roomBanner;
  document.getElementById('mic-blow-text').textContent = t.micBlow;
  document.getElementById('mic-meter-label').textContent = t.micListening;
  document.getElementById('blow-btn-text').textContent = t.tapBlow;
  document.getElementById('knife-instruction').textContent = t.knifeHint;
  document.getElementById('feed-kitten-room-text').textContent = t.feedKitten;
  document.getElementById('to-table-btn').textContent = t.toTable;
  document.getElementById('relight-btn').textContent = t.relight;
  document.getElementById('birthday-cake-hit').setAttribute('aria-label', t.a11y.cakeHit);
  document.getElementById('luxury-cake-img').alt = t.a11y.altCake;
  document.getElementById('draggable-knife').setAttribute('aria-label', t.a11y.knife);

  document.getElementById('table-tablist').setAttribute('aria-label', t.a11y.tableTabs);
  document.getElementById('tab-letter-lbl').textContent = t.tabLetter;
  document.getElementById('tab-jar-lbl').textContent = t.tabJar;
  document.getElementById('tab-gift-lbl').textContent = t.tabGift;
  document.getElementById('envelope-wrap').setAttribute('aria-label', t.a11y.envelope);
  document.getElementById('envelope-img').alt = t.a11y.altEnvelope;
  document.getElementById('envelope-label').textContent = t.envelopeLabel;
  document.getElementById('card-date-seal').textContent = t.dateBadge;
  document.getElementById('card-title').textContent = t.cardTitle;
  document.getElementById('card-body').textContent = t.cardBody;
  document.getElementById('close-card-btn').textContent = t.closeCard;
  document.getElementById('jar-tap-btn').setAttribute('aria-label', t.a11y.jar);
  document.getElementById('jar-img').alt = t.a11y.altJar;
  document.getElementById('jar-hint').textContent = t.jarHint;
  document.getElementById('jar-note-text').textContent = t.jarNotes[jarNoteIdx % t.jarNotes.length];
  document.getElementById('gift-box-wrap').setAttribute('aria-label', t.a11y.gift);
  document.getElementById('gift-box-img').alt = t.a11y.altGift;
  document.getElementById('gift-label').textContent = t.giftLabel;
  document.getElementById('tulips-tap-prompt').textContent = t.tulipsTapPrompt;
  document.querySelectorAll('.secret-tulip-btn').forEach((b) => {
    b.setAttribute('aria-label', t.a11y.tulip(Number(b.dataset.tulipIdx) + 1));
  });
  document.getElementById('because-title').textContent = t.becauseTitle;
  updateBecauseText();
  document.getElementById('reveal-all-tulips-btn').textContent = t.revealAll;
  document.getElementById('to-finale-btn').textContent = t.toFinale;
  document.getElementById('table-cake-badge').textContent = t.tableCakeBadge;

  document.getElementById('finale-title').textContent = t.finaleTitle;
  document.getElementById('wish-input-label').textContent = t.wishLabel;
  document.getElementById('wish-input').placeholder = t.wishPlaceholder;
  document.getElementById('close-wish-sheet-btn').setAttribute('aria-label', t.a11y.close);
  document.getElementById('launch-lantern-btn').textContent = t.launchLantern;
  document.getElementById('enter-party-game-text').textContent = t.enterPartyGame;
  document.getElementById('open-wish-sheet-text').textContent = t.openWishBtn;
  document.getElementById('play-butterflies-text').textContent = t.playButterflies;
  document.getElementById('save-keepsake-text').textContent = t.saveKeepsake;

  document.querySelector('.welcome-kitten').alt = t.a11y.altKitten;
  document.getElementById('game-steps-nav').setAttribute('aria-label', t.a11y.navStages);

  kitten.setStrings(KITTEN_UI_STRINGS[currentLang]);
  kitten.clearSpeech();
  updateMusicUI();
  if (partyGame) partyGame.syncTexts();
  syncSafeZones();
}

// ---- Stage Navigation ----
function goToStage(stageNum) {
  clearStageTimers();
  stopMicListening();
  kitten.clearSpeech();
  if (stageNum !== 6 && partyGame) partyGame.stopButterflyGame();
  if (stageNum !== 3 && stageNum !== 4 && stageNum !== 6) clearBalloons();
  if (stageNum !== 5) {
    skyLanterns.length = 0;
    document.getElementById('wish-sheet').classList.add('hidden');
  }

  currentStage = stageNum;
  STAGE_IDS.forEach((id, idx) => {
    const el = document.getElementById(id);
    if (!el) return;
    const active = idx + 1 === stageNum;
    el.classList.toggle('layer-visible', active);
    el.classList.toggle('layer-hidden', !active);
    el.inert = !active;
  });

  const topBar = document.getElementById('top-nav-bar');
  topBar.classList.toggle('nav-hidden', stageNum === 1);

  document.querySelectorAll('.stage-dot').forEach((d) => {
    const active = Number(d.dataset.jumpStage) === stageNum;
    d.classList.toggle('active', active);
    if (active) d.setAttribute('aria-current', 'step');
    else d.removeAttribute('aria-current');
  });

  if (stageNum === 1) {
    kitten.setVisible(false);
  } else {
    kitten.setVisible(true);
    kitten.setScale(window.innerWidth <= 480 ? 0.25 : 0.30);
    kitten.setStageLighting(stageNum === 3 || stageNum === 4 ? 'candlelit' : (stageNum === 6 ? 'daylight' : 'moonlit'));
    kitten.placeInstant(window.innerWidth > 640 ? 96 : 64, window.innerHeight - 16);
    syncSceneMusic(stageNum);

    if (stageNum === 2) {
      const line = (I18N[currentLang].kittenTalk[2] || [])[0];
      scheduleStageTimer(() => {
        syncSafeZones();
        kitten.say(line, 3400);
      }, 420);
    } else if (stageNum === 3) {
      spawnBalloonBurst(3, 'rose');
      // Only cakeSurprised fires here (never overwritten by generic introLine!)
      scheduleStageTimer(() => {
        syncSafeZones();
        audio.playCatSurprised();
        kitten.setEmotion('surprised', 2400);
        kitten.say(getExpr('cakeSurprised'), 4200);
      }, 480);
    } else if (stageNum === 4) {
      spawnBalloonBurst(3, 'peach');
      const line = (I18N[currentLang].kittenTalk[4] || [])[0];
      scheduleStageTimer(() => {
        syncSafeZones();
        kitten.say(line, 3400);
      }, 480);
    } else if (stageNum === 5) {
      spawnFireworkBurst(nW * 0.32, nH * 0.24);
      scheduleStageTimer(() => spawnFireworkBurst(nW * 0.68, nH * 0.20), 420);
      const line = (I18N[currentLang].kittenTalk[5] || [])[0];
      scheduleStageTimer(() => {
        syncSafeZones();
        kitten.say(line, 3400);
      }, 500);
    } else if (stageNum === 6) {
      if (!partyGameStarted) {
        partyGameStarted = true;
        partyGame.reset();
      }
      partyGame.enterStep(1);
    }
  }

  requestAnimationFrame(syncSafeZones);
}

// ---- Stage 3: Candles, Mic & Cake Slice ----
let candlesBlown = false;
let cakeSliced = false;
let micStream = null;
let micSource = null;
let micAnalyser = null;
let micRaf = null;
let micStarting = false;
let blowAccum = 0;
let lastMicTime = 0;
let isDraggingKnife = false;

const micMeterWrap = document.getElementById('mic-meter-wrap');
const micMeterFill = document.getElementById('mic-meter-fill');
const windSwoosh = document.getElementById('wind-swoosh');
const candleControls = document.getElementById('candle-controls');
const knifeEl = document.getElementById('draggable-knife');
const knifeInstr = document.getElementById('knife-instruction');
const postSliceControls = document.getElementById('post-slice-controls');
const slicedPlateBadge = document.getElementById('sliced-plate-badge');
const relightBtn = document.getElementById('relight-btn');

function stopMicListening() {
  if (micRaf) { cancelAnimationFrame(micRaf); micRaf = null; }
  if (micSource) { try { micSource.disconnect(); } catch {} micSource = null; }
  if (micAnalyser) { try { micAnalyser.disconnect(); } catch {} micAnalyser = null; }
  if (micStream) { micStream.getTracks().forEach((tr) => tr.stop()); micStream = null; }
  micStarting = false;
  micMeterWrap.classList.add('hidden');
  micMeterFill.style.width = '0%';
  blowAccum = 0;
  if (!candlesBlown) {
    document.querySelectorAll('.candle-flame').forEach((fl) => { fl.style.transform = ''; });
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopMicListening();
});

function extinguishCandles() {
  if (candlesBlown) return;
  candlesBlown = true;
  stopMicListening();
  audio.playBreathSound();
  windSwoosh.classList.remove('active');
  void windSwoosh.offsetWidth;
  windSwoosh.classList.add('active');

  scheduleStageTimer(() => {
    document.body.classList.add('stage3-candles-out');
    document.querySelectorAll('.candle-flame').forEach((fl) => {
      fl.style.opacity = '0';
      fl.style.transform = 'scale(0.1)';
    });
    document.querySelectorAll('.candle-smoke').forEach((sm) => sm.classList.add('smoke-rise'));
    launchConfetti(84);
    spawnBalloonBurst(4, 'lavender');
    audio.playCatWindWhee();
    kitten.setEmotion('wind', 2400);
    kitten.say(getExpr('windBlow'), 3800);
  }, 240);

  scheduleStageTimer(() => {
    candleControls.classList.add('hidden');
    knifeInstr.classList.remove('hidden');
    knifeEl.classList.remove('hidden');
    relightBtn.classList.remove('hidden');
    syncSafeZones();
  }, 1020);
}

function resetCandlesAndCake() {
  candlesBlown = false;
  cakeSliced = false;
  stopMicListening();
  document.body.classList.remove('stage3-candles-out');
  document.querySelectorAll('.candle-flame').forEach((fl) => {
    fl.style.opacity = '1';
    fl.style.transform = '';
  });
  document.querySelectorAll('.candle-smoke').forEach((sm) => sm.classList.remove('smoke-rise'));
  slicedPlateBadge.classList.add('hidden');
  knifeEl.classList.add('hidden');
  knifeEl.style.left = '';
  knifeEl.style.right = '';
  knifeEl.style.top = '44%';
  knifeEl.classList.add('knife-bob');
  knifeInstr.classList.add('hidden');
  postSliceControls.classList.add('hidden');
  candleControls.classList.remove('hidden');
  relightBtn.classList.add('hidden');
  syncSafeZones();
}

function completeCakeSlice() {
  if (cakeSliced) return;
  cakeSliced = true;
  audio.playGlassChime();
  knifeEl.classList.add('hidden');
  knifeInstr.classList.add('hidden');
  slicedPlateBadge.classList.remove('hidden');
  launchConfetti(42);
  postSliceControls.classList.remove('hidden');
  audio.playCatSurprised();
  kitten.setEmotion('surprised', 2200);
  kitten.say(getExpr('cakeSliced'), 3600);
  syncSafeZones();
}

document.getElementById('blow-btn').addEventListener('click', extinguishCandles);
relightBtn.addEventListener('click', () => { audio.playSoftChime(); resetCandlesAndCake(); });

document.getElementById('mic-blow-btn').addEventListener('click', async () => {
  if (candlesBlown || micStarting || micStream) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast(I18N[currentLang].toastMicDenied);
    return;
  }
  micStarting = true;
  try {
    audio.ensureContext();
    const ctx = audio.audioCtx;
    if (!ctx) throw new Error('no-ctx');
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (candlesBlown || currentStage !== 3) {
      stream.getTracks().forEach((tr) => tr.stop());
      micStarting = false;
      return;
    }
    micStream = stream;
    micSource = ctx.createMediaStreamSource(stream);
    micAnalyser = ctx.createAnalyser();
    micAnalyser.fftSize = 256;
    micSource.connect(micAnalyser);
    audio.duckMusic(2200, -5);
    const dataArr = new Uint8Array(micAnalyser.frequencyBinCount);
    micMeterWrap.classList.remove('hidden');
    blowAccum = 0;
    lastMicTime = performance.now();

    const detect = (now) => {
      if (!micStream || candlesBlown) return;
      const dt = Math.min(0.08, Math.max(0.008, (now - lastMicTime) / 1000));
      lastMicTime = now;
      micAnalyser.getByteFrequencyData(dataArr);
      let sum = 0;
      for (let i = 0; i < 36; i++) sum += dataArr[i];
      const avg = sum / 36;
      micMeterFill.style.width = `${Math.min(100, Math.round((avg / 92) * 100))}%`;
      const skew = Math.min(28, avg * 0.35);
      const scaleY = Math.max(0.55, 1 - avg * 0.004);
      document.querySelectorAll('.candle-flame').forEach((fl) => {
        fl.style.transform = `skewX(${skew.toFixed(1)}deg) scaleY(${scaleY.toFixed(2)})`;
      });
      if (avg > 40) {
        blowAccum += dt;
        if (blowAccum >= 0.42) { extinguishCandles(); return; }
      } else {
        blowAccum = Math.max(0, blowAccum - dt * 0.55);
      }
      micRaf = requestAnimationFrame(detect);
    };
    micRaf = requestAnimationFrame(detect);
  } catch {
    showToast(I18N[currentLang].toastMicDenied);
  } finally {
    micStarting = false;
  }
});

knifeEl.addEventListener('pointerdown', (e) => {
  if (cakeSliced) return;
  e.stopPropagation();
  isDraggingKnife = true;
  knifeEl.classList.remove('knife-bob');
  knifeEl.setPointerCapture(e.pointerId);
});
knifeEl.addEventListener('pointermove', (e) => {
  if (!isDraggingKnife || cakeSliced) return;
  const stageRect = document.getElementById('cake-stage-area').getBoundingClientRect();
  knifeEl.style.left = `${e.clientX - stageRect.left - knifeEl.offsetWidth * 0.5}px`;
  knifeEl.style.right = 'auto';
  knifeEl.style.top = `${e.clientY - stageRect.top - knifeEl.offsetHeight * 0.5}px`;
  const cakeRect = document.getElementById('birthday-cake-hit').getBoundingClientRect();
  if (e.clientX > cakeRect.left + cakeRect.width * 0.2 && e.clientX < cakeRect.right - cakeRect.width * 0.2 &&
      e.clientY > cakeRect.top + cakeRect.height * 0.2 && e.clientY < cakeRect.bottom - cakeRect.height * 0.15) {
    isDraggingKnife = false;
    completeCakeSlice();
  }
});
const endKnife = () => { isDraggingKnife = false; };
knifeEl.addEventListener('pointerup', endKnife);
knifeEl.addEventListener('pointercancel', endKnife);
document.getElementById('birthday-cake-hit').addEventListener('click', () => {
  if (candlesBlown && !cakeSliced) completeCakeSlice();
});
document.getElementById('feed-kitten-room-btn').addEventListener('click', () => {
  audio.playCatEatSound();
  kitten.setEmotion('eat', 3000);
  kitten.say((I18N[currentLang].kittenTalk.eat || [])[0] || getExpr('eatMore'), 3200);
  const p = kitten.getPosition();
  spawnFloatingHearts(p.x, p.y - 70, 5);
});
document.getElementById('to-table-btn').addEventListener('click', () => { audio.playSoftChime(); goToStage(4); });

// ---- Stage 4: WAI-ARIA Tabs (Letter, Joy Jar, Gift) ----
const tabOrder = ['letter', 'jar', 'gift'];
function setTableTab(name, focusTab = false) {
  activeTableTab = name;
  tabOrder.forEach((key) => {
    const tab = document.getElementById(`tab-${key}`);
    const panel = document.getElementById(`panel-${key}`);
    const active = key === name;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    panel.classList.toggle('hidden', !active);
    if (active && focusTab) tab.focus();
  });
  if (name === 'gift') {
    document.getElementById('gift-box-wrap').classList.toggle('hidden', giftOpened);
    document.getElementById('bouquet-reveal').classList.toggle('hidden', !giftOpened);
  }
  syncSafeZones();
}

tabOrder.forEach((key) => {
  const tab = document.getElementById(`tab-${key}`);
  tab.addEventListener('click', () => { audio.playSoftChime(); setTableTab(key, false); });
  tab.addEventListener('keydown', (e) => {
    const isRtl = document.documentElement.dir === 'rtl';
    const idx = tabOrder.indexOf(key);
    let nextIdx = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + (isRtl ? -1 : 1) + 3) % 3;
    else if (e.key === 'ArrowLeft') nextIdx = (idx + (isRtl ? 1 : -1) + 3) % 3;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = 2;
    if (nextIdx !== null) {
      e.preventDefault();
      audio.playSoftChime();
      setTableTab(tabOrder[nextIdx], true);
    }
  });
});

document.getElementById('envelope-wrap').addEventListener('click', () => {
  audio.playGlassChime();
  document.getElementById('envelope-wrap').classList.add('hidden');
  document.getElementById('birthday-card-modal').classList.remove('hidden');
  syncSafeZones();
  scheduleStageTimer(() => {
    audio.playCatJealousPout();
    kitten.setEmotion('jealous', 3200);
    kitten.say(getExpr('jealousLetter'), 3600);
  }, 420);
});
document.getElementById('close-card-btn').addEventListener('click', () => { audio.playSoftChime(); setTableTab('gift'); });

document.getElementById('jar-tap-btn').addEventListener('click', () => {
  audio.playButterflyChime();
  const notes = I18N[currentLang].jarNotes;
  jarNoteIdx = (jarNoteIdx + 1) % notes.length;
  const txt = document.getElementById('jar-note-text');
  txt.style.opacity = '0';
  scheduleStageTimer(() => { txt.textContent = notes[jarNoteIdx]; txt.style.opacity = '1'; }, 140);
  spawnStardust(nW / 2, nH * 0.42, 12);
  if (jarNoteIdx % 2 === 1) {
    audio.playCatJealousPout();
    kitten.setEmotion('jealous', 2600);
  } else {
    audio.playCatPurr(1400);
    kitten.setEmotion('surprised', 2000);
  }
  kitten.say(getExpr('happyJar'), 3000);
});

document.getElementById('gift-box-wrap').addEventListener('click', () => {
  giftOpened = true;
  audio.playSoftChime();
  launchConfetti(56);
  document.getElementById('gift-box-wrap').classList.add('hidden');
  document.getElementById('bouquet-reveal').classList.remove('hidden');
  document.querySelectorAll('.secret-tulip-btn')[0].classList.add('bloomed');
  updateBecauseText();
  spawnBalloonBurst(3, 'lavender');
  audio.playCatSurprised();
  kitten.setEmotion('surprised', 2600);
  kitten.say(getExpr('giftSurprised'), 3400);
  syncSafeZones();
});

document.querySelectorAll('.secret-tulip-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    allTulipsShown = false;
    activeTulipIdx = Number(btn.dataset.tulipIdx);
    audio.playButterflyChime();
    btn.classList.add('bloomed');
    updateBecauseText();
    const r = btn.getBoundingClientRect();
    spawnFloatingHearts(r.left + r.width / 2, r.top, 4);
  });
});

document.getElementById('reveal-all-tulips-btn').addEventListener('click', () => {
  allTulipsShown = true;
  audio.playSoftChime();
  document.querySelectorAll('.secret-tulip-btn').forEach((b) => b.classList.add('bloomed'));
  updateBecauseText();
  syncSafeZones();
});

document.getElementById('table-cake-share-btn').addEventListener('click', () => {
  audio.playCatEatSound();
  kitten.setEmotion('eat', 2800);
  kitten.say(getExpr('eatMore'), 3200);
});

document.getElementById('to-finale-btn').addEventListener('click', () => {
  audio.playSoftChime();
  goToStage(5);
});

// ---- Stage 5: Finale Wish Sheet, Lanterns & Keepsake Card ----
const wishSheet = document.getElementById('wish-sheet');
const wishInput = document.getElementById('wish-input');

function syncWishSheetVisibility(open) {
  wishSheet.classList.toggle('hidden', !open);
  if (open) {
    kitten.clearSpeech();
    if (window.innerWidth < 640) kitten.setVisible(false);
    wishInput.focus();
  } else if (currentStage === 5) {
    kitten.setVisible(true);
  }
  syncSafeZones();
}

function submitWishLantern() {
  const t = I18N[currentLang];
  const raw = wishInput.value.trim();
  if (raw) lastSavedWish = raw;
  audio.playButterflyChime();
  spawnSkyLantern(raw || t.dateBadge);
  spawnFireworkBurst(nW * (0.24 + Math.random() * 0.52), nH * (0.16 + Math.random() * 0.24));
  wishInput.value = '';
  syncWishSheetVisibility(false);
  audio.playCatCuriousJump();
  kitten.setEmotion('jump', 2000);
  kitten.say(getExpr('jumpLantern'), 3600);
}

document.getElementById('open-wish-sheet-btn').addEventListener('click', () => {
  audio.playSoftChime();
  syncWishSheetVisibility(wishSheet.classList.contains('hidden'));
});
document.getElementById('close-wish-sheet-btn').addEventListener('click', () => {
  syncWishSheetVisibility(false);
});
document.getElementById('launch-lantern-btn').addEventListener('click', submitWishLantern);
wishInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); submitWishLantern(); }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !wishSheet.classList.contains('hidden')) {
    syncWishSheetVisibility(false);
  }
});

document.getElementById('play-butterflies-btn').addEventListener('click', () => {
  audio.playButterflyChime();
  spawnStardust(nW * 0.5, nH * 0.52, 16);
  kitten.setEmotion('dance', 2200);
  kitten.say((I18N[currentLang].kittenTalk.butterfly || [])[0] || '', 2800);
});

document.getElementById('save-keepsake-btn').addEventListener('click', () => {
  audio.playSoftChime();
  const t = I18N[currentLang];
  const canvas = renderMidnightKeepsakeCard({
    fieldBgImg,
    moonPos: MOON_NORM,
    idleKittenImg,
    lang: t.langCode,
    dir: t.dir,
    name: t.name,
    roomBanner: t.roomBanner,
    wishText: lastSavedWish || t.defaultWish,
    dateSeal: t.dateBadge,
    returnCanvas: true
  });
  const triggerDownload = (href, revokeLater = false) => {
    try {
      const link = document.createElement('a');
      link.download = 'Naba-Birthday-1-1.png';
      link.href = href;
      link.click();
      if (revokeLater) setTimeout(() => URL.revokeObjectURL(href), 5000);
    } catch {}
    showToast(t.toastKeepsake);
  };
  if (canvas && typeof canvas.toBlob === 'function') {
    canvas.toBlob((blob) => {
      if (blob) triggerDownload(URL.createObjectURL(blob), true);
      else triggerDownload(canvas.toDataURL('image/png'), false);
    }, 'image/png');
  } else if (canvas) {
    triggerDownload(canvas.toDataURL('image/png'), false);
  }
});

document.getElementById('enter-party-game-btn').addEventListener('click', () => {
  audio.playSoftChime();
  goToStage(6);
});

// ---- Top Bar & Entry Controls ----
document.getElementById('nav-back-btn').addEventListener('click', () => {
  audio.playSoftChime();
  if (currentStage === 6 && partyGame) partyGame.stepBack();
  else if (currentStage > 1) goToStage(currentStage - 1);
});

document.querySelectorAll('.stage-dot').forEach((d) => {
  d.addEventListener('click', () => {
    audio.playSoftChime();
    goToStage(Number(d.dataset.jumpStage));
  });
});

document.getElementById('quick-lang-btn').addEventListener('click', () => {
  const order = ['ar', 'ckb', 'en'];
  audio.playSoftChime();
  applyLanguage(order[(order.indexOf(currentLang) + 1) % order.length]);
});

document.getElementById('audio-mute-btn').addEventListener('click', () => audio.toggleMute());
document.getElementById('music-play-btn').addEventListener('click', () => audio.togglePlayPause());
document.getElementById('music-drawer-toggle').addEventListener('click', () => musicDialog.showModal());
document.getElementById('music-close-btn').addEventListener('click', () => musicDialog.close());
document.getElementById('music-auto-btn').addEventListener('click', () => {
  audio.setAutoMusic();
  syncSceneMusic(currentStage);
  musicDialog.close();
});

document.querySelectorAll('[data-select-lang]').forEach((btn) => {
  btn.addEventListener('click', () => {
    audio.ensureContext();
    audio.playSoftChime();
    applyLanguage(btn.dataset.selectLang);
    audio.switchTrack('warm', false);
    spawnStardust(nW / 2, nH / 2, 16);
    hintDialog.showModal();
  });
});

document.getElementById('hint-ok-btn').addEventListener('click', () => {
  hintDialog.close();
  audio.playSoftChime();
  goToStage(2);
});

document.getElementById('enter-room-btn').addEventListener('click', () => {
  audio.playSoftChime();
  goToStage(3);
});

// Tap on empty background pops floating balloons (playBalloonPop ONLY here!) or spawns gentle stardust
document.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button, a, input, dialog, .glass-card, .glass-pill, .k-actor')) return;
  if (currentStage === 6 && partyGame && partyGame.getState().step === 6) return;
  for (let i = fxBalloons.length - 1; i >= 0; i--) {
    const b = fxBalloons[i];
    if (Math.hypot(e.clientX - b.x, e.clientY - b.y) <= b.ry + 10) {
      fxBalloons.splice(i, 1);
      audio.playBalloonPop();
      spawnStardust(b.x, b.y, 10);
      kitten.say(getExpr('balloonPop'), 2200);
      return;
    }
  }
  if (currentStage === 2 || currentStage === 5) {
    spawnStardust(e.clientX, e.clientY, 8);
  }
});

// ---- Main dt-driven Animation Loop ----
const prefersReduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let lastFrameTime = performance.now();

function renderMainLoop(now) {
  const dt = Math.min(Math.max((now - lastFrameTime) / 1000, 0.001), 0.05);
  lastFrameTime = now;
  const reduced = prefersReduced();

  // Night atmospheric canvas (Stages 1, 2, 5)
  nightCtx.clearRect(0, 0, nW, nH);
  if (currentStage === 1 || currentStage === 2 || currentStage === 5) {
    if (fieldBgImg.complete && fieldBgImg.naturalWidth > 0) {
      const cover = computeCoverRect(fieldBgImg.naturalWidth, fieldBgImg.naturalHeight, nW, nH);
      const mx = cover.offsetX + MOON_NORM.nx * fieldBgImg.naturalWidth * cover.scale;
      const my = cover.offsetY + MOON_NORM.ny * fieldBgImg.naturalHeight * cover.scale;
      const mr = MOON_NORM.nr * fieldBgImg.naturalWidth * cover.scale;
      drawBreathingMoonCorona(nightCtx, mx, my, mr, reduced ? 0 : now);
    }
    drawNocturnalMist(nightCtx, nW, nH, reduced ? 0 : now);
    updateAndDrawBokeh(nightCtx, bokehParticles, nW, nH, now, reduced ? dt * 0.15 : dt);

    if (skyLanterns.length) {
      drawLanternTulipReflection(nightCtx, skyLanterns, nW, nH);
      for (let i = skyLanterns.length - 1; i >= 0; i--) {
        const l = skyLanterns[i];
        l.y += l.vy * dt;
        l.x += Math.sin(now * 0.0012 + l.swayPhase) * 14 * dt;
        drawSkyLantern(nightCtx, l, document.body.dataset.lang === 'en' ? '"Plus Jakarta Sans", sans-serif' : '"Readex Pro", sans-serif');
        if (l.y < -120) skyLanterns.splice(i, 1);
      }
    }

    for (const b of ambientButterflies) {
      b.phase += dt * 7;
      if (!reduced) {
        b.x += b.vx * dt;
        b.y += (b.vy + Math.sin(b.phase * 0.35) * 12) * dt;
        if (b.x < 20 || b.x > nW - 20) b.vx *= -1;
        if (b.y < nH * 0.22 || b.y > nH * 0.84) b.vy *= -1;
      }
      drawPainterlyButterfly(nightCtx, b.x, b.y, b.size, b.phase, b.color, 0.86, 0);
    }

    for (let i = fireworks.length - 1; i >= 0; i--) {
      const f = fireworks[i];
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vy += 45 * dt;
      f.life -= dt * 0.92;
      if (f.life <= 0) { fireworks.splice(i, 1); continue; }
      nightCtx.save();
      nightCtx.globalAlpha = f.life;
      nightCtx.fillStyle = f.color;
      nightCtx.beginPath();
      nightCtx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
      nightCtx.fill();
      nightCtx.restore();
    }
  }

  // FX canvas (balloons, confetti, hearts, stardust)
  fxCtx.clearRect(0, 0, nW, nH);
  for (let i = fxBalloons.length - 1; i >= 0; i--) {
    const b = fxBalloons[i];
    b.y += b.vy * dt;
    b.x += Math.sin(now * 0.0016 + b.swayPhase) * 16 * dt;
    drawPainterlyBalloon(fxCtx, b, now);
    if (b.y < -120) fxBalloons.splice(i, 1);
  }
  for (let i = fxConfetti.length - 1; i >= 0; i--) {
    const cf = fxConfetti[i];
    cf.x += cf.vx * dt;
    cf.y += cf.vy * dt;
    cf.rot += cf.vrot * dt;
    cf.life -= dt * 0.34;
    if (cf.y > nH + 30 || cf.life <= 0) { fxConfetti.splice(i, 1); continue; }
    fxCtx.save();
    fxCtx.globalAlpha = Math.max(0, cf.life);
    fxCtx.translate(cf.x, cf.y);
    fxCtx.rotate(cf.rot);
    fxCtx.fillStyle = cf.color;
    fxCtx.fillRect(-cf.w / 2, -cf.h / 2, cf.w, cf.h);
    fxCtx.restore();
  }
  for (let i = fxHearts.length - 1; i >= 0; i--) {
    const h = fxHearts[i];
    h.x += h.vx * dt;
    h.y += h.vy * dt;
    h.life -= dt * 0.85;
    if (h.life <= 0) { fxHearts.splice(i, 1); continue; }
    fxCtx.save();
    fxCtx.globalAlpha = h.life;
    fxCtx.fillStyle = h.color;
    fxCtx.translate(h.x, h.y);
    const s = h.size * 0.06;
    fxCtx.scale(s, s);
    fxCtx.beginPath();
    fxCtx.moveTo(0, 6);
    fxCtx.bezierCurveTo(-12, -4, -12, -16, 0, -6);
    fxCtx.bezierCurveTo(12, -16, 12, -4, 0, 6);
    fxCtx.fill();
    fxCtx.restore();
  }
  for (let i = fxStardust.length - 1; i >= 0; i--) {
    const sd = fxStardust[i];
    sd.x += sd.vx * dt;
    sd.y += sd.vy * dt;
    sd.life -= dt * 1.4;
    if (sd.life <= 0) { fxStardust.splice(i, 1); continue; }
    fxCtx.save();
    fxCtx.globalAlpha = sd.life;
    fxCtx.fillStyle = sd.color;
    fxCtx.beginPath();
    fxCtx.arc(sd.x, sd.y, sd.size, 0, Math.PI * 2);
    fxCtx.fill();
    fxCtx.restore();
  }

  requestAnimationFrame(renderMainLoop);
}

// ---- Boot ----
partyGame = createPartyGame({
  audio,
  kitten,
  fx: fxApi,
  getLang: () => currentLang,
  showToast,
  onExitToFinale: () => goToStage(5),
  onSyncSafeZones: syncSafeZones
});

let resizeTimer = null;
window.addEventListener('resize', () => {
  if (resizeTimer) clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    resizeCanvases();
    kitten.setScale(window.innerWidth <= 480 ? 0.25 : 0.30);
    kitten.handleResize();
    syncSafeZones();
  }, 120);
});

resizeCanvases();
initAmbientButterflies();
applyLanguage(currentLang);
goToStage(1);
requestAnimationFrame(renderMainLoop);
