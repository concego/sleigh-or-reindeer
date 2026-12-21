// main.js — liga menu, jogo, som, entrada e tela. Só orquestra;
// regra é do logic.js, texto é do i18n.js.
import { createGame, endingFor } from "./logic.js?v=18";
import { detectLang, saveLang, makeT } from "./i18n.js?v=18";
import { createAudio } from "./audio.js?v=18";
import { createKeyboardInput } from "./input.js?v=18";
// Controles de celular por BOTÕES na tela (decisão do Anderson,
// 21/12/2026): gestos/deliszes morreram depois de uma tarde de testes —
// botão é botão, funciona com o dedo e com o TalkBack ligado.
import { loadSettings, saveSettings } from "./settings.js?v=18";
import { createTts } from "./tts.js?v=18";
import { createRenderer } from "./render.js?v=18";

let lang = detectLang();
let t = makeT(lang);

const $ = (id) => document.getElementById(id);
const els = {
  menu: $("menu"), game: $("game"), result: $("result"),
  title: $("title"), subtitle: $("subtitle"), tagline: $("tagline"),
  start: $("start-btn"), howTitle: $("how-title"), howBody: $("how-body"),
  score: $("hud-score"), sack: $("hud-sack"), lost: $("hud-lost"), alt: $("hud-alt"),
  crash: $("hud-crash"), seen: $("hud-seen"), camo: $("hud-camo"),
  announcer: $("announcer"), canvas: $("canvas"),
  finalText: $("final-text"), finalScore: $("final-score"),
  again: $("again-btn"), back: $("back-btn"),
  optionsBtn: $("options-btn"), options: $("options"),
  volMaster: $("vol-master"), volMusic: $("vol-music"), volSfx: $("vol-sfx"),
  ttsRate: $("tts-rate"), ttsSample: $("tts-sample"),
  prerace: $("prerace"), preraceTitle: $("prerace-title"), preraceBody: $("prerace-body"),
  ready: $("ready-btn"), cancel: $("cancel-btn"),
};

const audio = createAudio();
const game = createGame();
const renderer = createRenderer(els.canvas);
const settings = loadSettings();
const tts = createTts(() => lang, () => settings.ttsRate);
let input = null;
let touchUiShown = false;
let raf = null;
let lastTs = 0;

// Detecção de leitor de tela (heurística honesta): toque de verdade deixa
// touchstart na página; com TalkBack/VoiceOver ligado, o dedo explora e o
// toque duplo vira clique SEM touchstart nenhum. Se até o Começar nenhum
// touchstart apareceu num aparelho de toque, é leitor de tela.
// (A 1ª versão olhava pointerdown no botão — no aparelho do Anderson o
// TalkBack dispara pointer junto, e a detecção falhou no teste real.)
let sawTouch = false;
let srLikely = false;
document.addEventListener("touchstart", () => { sawTouch = true; }, { capture: true, passive: true });

// Fluxo pré-corrida em dois tempos (correção do Anderson, 21/12/2026):
// com o leitor ligado ele aperta "Estou pronto"; aí o jogo ESPERA — ele
// desliga o leitor do jeito dele e toca em QUALQUER lugar da tela pra
// começar. Pedir pra ele achar um botão já sem o leitor é impossível:
// operar o celular guiado só pelo TTS do jogo não existe.
let waitGo = null;
function showPrerace() {
  els.menu.hidden = true;
  els.result.hidden = true;
  els.prerace.hidden = false;
  els.preraceTitle.textContent = t("preraceTitle");
  els.preraceBody.textContent = t("preraceBody");
  els.ready.hidden = false;
  els.cancel.hidden = true;
  announceBoth(t("preraceBody"));
  els.ready.focus();
}
function exitWaiting() {
  if (waitGo) {
    document.removeEventListener("touchstart", waitGo);
    document.removeEventListener("mousedown", waitGo);
    waitGo = null;
  }
}
function enterWaiting() {
  if (waitGo) return; // toque duplo (hábito do TalkBack) não entra duas vezes
  // Apertou "Estou pronto": cala a explicação na hora. A mensagem de
  // espera sai SÓ pelo leitor de tela (aria-live): ele ainda está ligado
  // neste momento, e falar pelo TTS logo depois de um cancel() faz o
  // Chrome engolir a fala no Android.
  tts.stop();
  els.preraceTitle.textContent = t("waitTitle");
  els.preraceBody.textContent = t("waitBody");
  els.ready.hidden = true;
  els.cancel.hidden = false;
  announceLive(t("waitBody"));
  els.cancel.focus();
  waitGo = () => { exitWaiting(); beginRace(); };
  document.addEventListener("touchstart", waitGo, { once: true });
  document.addEventListener("mousedown", waitGo, { once: true });
}
// Capacidade de toque pelo hardware (maxTouchPoints), não pelo
// matchMedia("(pointer: coarse)") — no navegador do aparelho do Anderson
// esse teste falhou e o painel pré-corrida nunca apareceu (teste real).
const isTouchDevice = () => (navigator.maxTouchPoints || 0) > 0 || "ontouchstart" in window;
const effAnnounce = () => settings.announce || (srLikely ? "tts" : "sr");

function announce(text) {
  if (effAnnounce() === "tts" && tts.available()) { tts.speak(text); return; }
  // Troca o conteúdo com um respiro pra o leitor de tela reler repetições.
  els.announcer.textContent = "";
  requestAnimationFrame(() => { els.announcer.textContent = text; });
}
// Aviso pré-corrida sai pelos dois canais: o leitor ainda está ligado
// (pra ler) e o TTS fala de amostra (pra mostrar a voz do jogo).
function announceBoth(text) {
  els.announcer.textContent = "";
  requestAnimationFrame(() => { els.announcer.textContent = text; });
  if (tts.available()) tts.speak(text);
}

function applyLang() {
  t = makeT(lang);
  document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
  els.title.textContent = t("title");
  els.subtitle.textContent = t("subtitle");
  els.tagline.textContent = t("tagline");
  els.start.textContent = t("start");
  els.howTitle.textContent = t("howTitle");
  els.howBody.textContent = t("howBody");
  els.again.textContent = t("playAgain");
  els.back.textContent = t("backMenu");
  els.optionsBtn.textContent = t("optionsBtn");
  $("options-title").textContent = t("optionsTitle");
  $("vol-master-label").textContent = t("volMaster");
  $("vol-music-label").textContent = t("volMusic");
  $("vol-sfx-label").textContent = t("volSfx");
  $("announce-label").textContent = t("announceOpt");
  $("announce-tts-label").textContent = t("announceTts");
  $("announce-sr-label").textContent = t("announceSr");
  $("tts-rate-label").textContent = t("ttsRate");
  els.ttsSample.textContent = t("ttsSampleBtn");
  $("tts-note").textContent = t("ttsNote");
  $("options-back").textContent = t("optionsBack");
  els.preraceTitle.textContent = t("preraceTitle");
  els.preraceBody.textContent = t("preraceBody");
  els.ready.textContent = t("readyBtn");
  els.cancel.textContent = t("cancelBtn");
  $("btn-left").textContent = t("btnLeft");
  $("btn-right").textContent = t("btnRight");
  $("btn-up").textContent = t("btnUp");
  $("btn-down").textContent = t("btnDown");
  $("btn-drop").textContent = t("btnDrop");
  updateHud();
  document.querySelectorAll("[data-lang]").forEach((b) =>
    b.classList.toggle("active", b.dataset.lang === lang));
}

function updateHud() {
  els.score.textContent = `${t("score")}: ${game.score}`;
  els.sack.textContent = `${t("sack")}: ${game.sack}`;
  els.lost.textContent = `${t("lost")}: ${game.lostStrikes}/3`;
  els.alt.textContent = `${t("altitude")}: ${Math.round(game.altitude * 100)}%`;
  els.crash.textContent = `${t("crashes")}: ${game.crashStrikes}/3`;
  els.seen.textContent = `${t("seenLabel")}: ${game.seenStrikes}/3`;
  els.camo.textContent = game.camoLeft > 0 ? `${t("camoLabel")}: ${Math.ceil(game.camoLeft)}s` : "";
}

const LANE_ANNOUNCE = ["houseLeft", "houseCenter", "houseRight"];
const OUTCOME_SOUND = { chimney: "chimney", roof: "roof", neighbor: "neighbor", lost: "lost" };
const OUTCOME_TEXT = { chimney: "chimney", roof: "roof", neighbor: "neighbor", lost: "lostPresent" };
const OUTCOME_FLASH = {
  chimney: ["+100", "#7dff8a"], roof: ["+50", "#ffd76a"],
  neighbor: ["+25", "#ffb27d"], lost: ["✕", "#ff7d7d"],
};

function handleEvents() {
  for (const ev of game.events) {
    switch (ev.type) {
      case "target":
        announce(t(LANE_ANNOUNCE[ev.lane]));
        break;
      case "cue":
        audio.play(ev.stage >= 3 ? "cueNear" : "cue", {
          pan: Math.max(-0.8, Math.min(0.8, ev.laneOffset * 0.55)),
          gain: 0.55 + ev.stage * 0.13,
        });
        break;
      case "lane": audio.play("lane", { gain: 1, pan: (ev.lane - 1) * 0.65 }); break;
      case "altStart": audio.play(ev.dir > 0 ? "climb" : "descend", { gain: 0.9 }); break;
      case "altTick": audio.play(ev.dir > 0 ? "climb" : "descend", { gain: 0.5 }); break;
      case "altLimit": audio.play("limit", { gain: 0.85 }); break;
      case "window": audio.play("window", { gain: 0.8, pan: (ev.lane - 1) * 0.65 }); break;
      case "roofWarn": audio.play("roofwarn", { gain: 0.45 + ev.stage * 0.14 }); break;
      case "crash":
        audio.play("crash", { gain: 1 });
        renderer.setShake();
        renderer.setFlash("✕", "#ff7d7d");
        announce(t("crashMsg", { n: ev.strikes }));
        updateHud();
        break;
      case "seen":
        audio.play("seen", { gain: 0.95 });
        announce(t("seenMsg", { n: ev.strikes }));
        updateHud();
        break;
      case "heliSpawn": audio.play("heli", { gain: 0.9, pan: (ev.lane - 1) * 0.65 }); break;
      case "heli":
        audio.play("heli", { gain: 0.7, pan: (ev.lane - 1) * 0.65 });
        announce(t("heliShout"));
        break;
      case "heliCaught":
        audio.play("catchSnd", { gain: 0.95 });
        announce(t("heliCaught", { n: ev.strikes }));
        updateHud();
        break;
      case "heliMissed":
        audio.play("lost", { gain: 0.9 });
        announce(t("heliMissed"));
        break;
      case "pickupCue":
        audio.play(ev.kind === "star" ? "star" : "snow", {
          gain: 0.55 + ev.stage * 0.25, pan: (ev.lane - 1) * 0.65,
        });
        break;
      case "star":
        audio.play("starGet", { gain: 0.95 });
        announce(t("starMsg"));
        updateHud();
        break;
      case "snow":
        audio.play("camo", { gain: 0.9 });
        announce(t("snowMsg"));
        break;
      case "camoEnd":
        audio.play("camoEnd", { gain: 0.8 });
        announce(t("camoEndMsg"));
        break;
      case "drop": audio.play("drop", { gain: 0.8 }); break;
      case "outcome": {
        audio.play(OUTCOME_SOUND[ev.outcome], { gain: 0.95 });
        const [txt, color] = OUTCOME_FLASH[ev.outcome];
        renderer.setFlash(txt, color);
        let msg = t(OUTCOME_TEXT[ev.outcome]);
        if (ev.outcome === "lost") msg += " " + t("lostCount", { n: game.lostStrikes });
        announce(msg);
        updateHud();
        break;
      }
      case "end": showResult(ev); break;
    }
  }
}

function showResult(ev) {
  raceStarting = false;
  // Reavalia o leitor na próxima largada: se ele religou o TalkBack pra
  // navegar no resultado, nenhum toque real vai aparecer até o Começar.
  sawTouch = false;
  audio.stopAllLoops();
  audio.play(ev.ending === "high" ? "endHigh" : ev.ending === "mid" ? "endMid" : "endLow");
  const reasonKey = { sack: "nightOverSack", lost: "nightOverLost", crashes: "nightOverCrashes", seen: "nightOverSeen" }[ev.reason] || "nightOverSack";
  announce(t(reasonKey) + " " + t("finalScore", { n: ev.score }));
  els.finalScore.textContent = t("finalScore", { n: ev.score });
  els.finalText.textContent = t(ev.ending === "high" ? "endingHigh" : ev.ending === "mid" ? "endingMid" : "endingLow");
  els.game.hidden = true;
  els.result.hidden = false;
  els.again.focus();
}

function loop(ts) {
  if (game.phase !== "running") return;
  const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0);
  lastTs = ts;
  game.update(dt);
  handleEvents();
  game.events.length = 0;
  updateHud();
  renderer.draw(game, ts);
  if (game.phase === "running") raf = requestAnimationFrame(loop);
}

async function startGame() {
  // Detecção: num aparelho de toque, zero touchstart até aqui = leitor.
  if (isTouchDevice() && !sawTouch) srLikely = true;
  // Celular + TTS + nenhum toque real até aqui (leitor ligado): entra no
  // fluxo de desligar o leitor. Se já houve toque real (leitor desligado
  // ou quem enxerga), começa direto.
  if (isTouchDevice() && effAnnounce() === "tts" && !sawTouch) {
    showPrerace();
    return;
  }
  beginRace();
}

let raceStarting = false;
async function beginRace() {
  // Trava ANTES do await: toque duplo (hábito do TalkBack) disparava duas
  // largadas entrelaçadas — corrida e sons em dobro.
  if (raceStarting || !els.game.hidden) return;
  raceStarting = true;
  await audio.init();
  audio.setVolumes({ master: settings.volMaster, music: settings.volMusic, sfx: settings.volSfx });
  els.menu.hidden = true;
  els.result.hidden = true;
  els.prerace.hidden = true;
  els.game.hidden = false;
  game.start();
  updateHud();
  audio.startLoop("theme", 0.5);
  audio.startLoop("wind", 0.14);
  // Sem fala de largada (decisão do Anderson): longa e sobreporia o jogo.
  // O destrave do TTS fica só com o resume() antes de cada fala.
  const handlers = {
    onLane: (d) => game.moveLane(d),
    onDrop: () => game.drop(),
    onAltitude: (d) => game.stepAltitude(d),
  };
  if (input) input.dispose();
  input = createKeyboardInput(handlers);
  if (isTouchDevice() && !touchUiShown) {
    touchUiShown = true;
    $("touch-controls").hidden = false;
  }
  lastTs = performance.now();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(loop);
  els.canvas.focus();
}

els.start.addEventListener("click", startGame);
els.again.addEventListener("click", startGame);
els.ready.addEventListener("click", enterWaiting);

// Botões de voo do celular: mesmos comandos das setas e do Espaço.
// Valem com o dedo (leitor desligado, voz do jogo) e com o TalkBack
// ligado (navegação por foco + toque duplo, anúncios pelo leitor).
$("btn-left").addEventListener("click", () => { if (!els.game.hidden) game.moveLane(-1); });
$("btn-right").addEventListener("click", () => { if (!els.game.hidden) game.moveLane(1); });
$("btn-up").addEventListener("click", () => { if (!els.game.hidden) game.stepAltitude(1); });
$("btn-down").addEventListener("click", () => { if (!els.game.hidden) game.stepAltitude(-1); });
$("btn-drop").addEventListener("click", () => { if (!els.game.hidden) game.drop(); });
els.cancel.addEventListener("click", () => {
  exitWaiting();
  els.prerace.hidden = true;
  els.menu.hidden = false;
  els.start.focus();
});

// --- Menu de Opções ---
function syncOptionsUi() {
  els.volMaster.value = Math.round(settings.volMaster * 100);
  els.volMusic.value = Math.round(settings.volMusic * 100);
  els.volSfx.value = Math.round(settings.volSfx * 100);
  els.ttsRate.value = Math.round(settings.ttsRate * 100);
  const a = document.querySelector(`input[name="announce"][value="${effAnnounce()}"]`);
  if (a) a.checked = true;
  $("tts-note").hidden = effAnnounce() !== "tts";
}
function applyVolumes() {
  audio.setVolumes({ master: settings.volMaster, music: settings.volMusic, sfx: settings.volSfx });
}
els.optionsBtn.addEventListener("click", () => {
  syncOptionsUi();
  els.menu.hidden = true;
  els.options.hidden = false;
  $("options-back").focus();
});
$("options-back").addEventListener("click", () => {
  els.options.hidden = true;
  els.menu.hidden = false;
  els.optionsBtn.focus();
});
for (const [el, key] of [[els.volMaster, "volMaster"], [els.volMusic, "volMusic"], [els.volSfx, "volSfx"]]) {
  el.addEventListener("input", () => {
    settings[key] = Number(el.value) / 100;
    saveSettings(settings);
    applyVolumes();
  });
}
document.querySelectorAll('input[name="announce"]').forEach((r) =>
  r.addEventListener("change", () => {
    settings.announce = r.value;
    saveSettings(settings);
    $("tts-note").hidden = r.value !== "tts";
  }));
els.ttsRate.addEventListener("input", () => {
  settings.ttsRate = Number(els.ttsRate.value) / 100;
  saveSettings(settings);
});
// Amostra pelos dois canais: com o TalkBack ligado, o Chrome cala a voz
// da página (limitação da plataforma — a amostra "nunca funcionou" nas
// Opções por isso), então quem fala é o leitor; com o leitor desligado,
// quem fala é a voz do jogo, na velocidade escolhida.
els.ttsSample.addEventListener("click", () => announceBoth(t("ttsSample")));
els.back.addEventListener("click", () => {
  els.result.hidden = true;
  els.menu.hidden = false;
  els.start.focus();
});
document.querySelectorAll("[data-lang]").forEach((b) =>
  b.addEventListener("click", () => { lang = b.dataset.lang; saveLang(lang); applyLang(); }));

applyLang();
