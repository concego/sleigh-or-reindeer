// main.js — liga menu, jogo, som, entrada e tela. Só orquestra;
// regra é do logic.js, texto é do i18n.js.
import { createGame, endingFor } from "./logic.js?v=44";
import { detectLang, saveLang, makeT } from "./i18n.js?v=44";
import { createAudio } from "./audio.js?v=44";
import { createKeyboardInput } from "./input.js?v=44";
import { createGamepadInput } from "./input-gamepad.js?v=44";
// Jogo só de PC (decisão do Anderson, 21/12/2026, fim da tarde):
// celular foi cortado depois de uma tarde inteira de testes —
// inclinação, gestos, TTS próprio e botões na tela, um por um, não
// chegaram num controle bom pra quem joga ouvindo. Anúncios pelo
// leitor de tela, como em todo jogo acessível.
import { loadSettings, saveSettings } from "./settings.js?v=44";
import { createRenderer } from "./render.js?v=44";
import { createScenePlayer } from "./scenes.js?v=44";
import { createSceneRenderer } from "./scene-render.js?v=44";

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
  scene: $("scene"), sceneSpeaker: $("scene-speaker"), sceneText: $("scene-text"),
  sceneSkip: $("scene-skip"), sceneMode: $("scene-mode"),
  galleryBtn: $("gallery-btn"), gallery: $("gallery"), galleryBack: $("gallery-back"),
};

const audio = createAudio();
const stage = createSceneRenderer(els.canvas);
const scenePlayer = createScenePlayer({
  section: els.scene, speakerEl: els.sceneSpeaker, textEl: els.sceneText,
  skipBtn: els.sceneSkip, audio,
  announce: (text) => announce(text),
  getT: () => t, getLang: () => lang, getMode: () => settings.sceneMode,
  onLine: (scene, i) => stage.setScene(scene, i),
});

// Palco da cutscene: mostra o canvas (sem o HUD da corrida), a caixa de
// diálogo embaixo, o tema baixinho por baixo e o palco animando.
let sceneRaf = null;
async function playScene(name) {
  els.menu.hidden = true;
  els.result.hidden = true;
  els.game.hidden = false;
  $("hud").style.visibility = "hidden";
  audio.startLoop("theme", 0.16);
  const tick = (ts) => {
    stage.draw(ts);
    if (!els.scene.hidden || !els.game.hidden) sceneRaf = requestAnimationFrame(tick);
  };
  sceneRaf = requestAnimationFrame(tick);
  await scenePlayer.play(name);
  cancelAnimationFrame(sceneRaf);
  audio.stopLoop("theme");
  els.game.hidden = true;
  $("hud").style.visibility = "";
}
const game = createGame();
const gamepad = createGamepadInput({
  onLane: (d) => game.moveLane(d),
  onDrop: () => game.drop(),
  onAltitude: (d) => game.stepAltitude(d),
});
const renderer = createRenderer(els.canvas);
const settings = loadSettings();
let input = null;
let raf = null;
let lastTs = 0;

function announce(text) {
  // Troca o conteúdo com um respiro pra o leitor de tela reler repetições.
  els.announcer.textContent = "";
  requestAnimationFrame(() => { els.announcer.textContent = text; });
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
  $("scene-mode-label").textContent = t("sceneMode");
  els.sceneMode.options[0].textContent = t("sceneModeSubs");
  els.sceneMode.options[1].textContent = t("sceneModeDesc");
  els.sceneMode.options[2].textContent = t("sceneModeOff");
  els.galleryBtn.textContent = t("galleryBtn");
  $("gallery-title").textContent = t("galleryTitle");
  document.querySelectorAll("[data-scene]").forEach((b) => {
    b.textContent = t("gallery" + b.dataset.scene[0].toUpperCase() + b.dataset.scene.slice(1));
  });
  els.galleryBack.textContent = t("backMenu");
  $("options-back").textContent = t("optionsBack");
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
        // Voz das crianças na janela ("Papai Noel!" / "It's Santa!"),
        // no idioma do jogo, com pan pra faixa da janela. Sem anúncio
        // de texto: a voz carrega o momento (decisão do Anderson).
        audio.play(lang === "pt" ? "kidsPt" : "kidsEn", { gain: 1, pan: (ev.lane - 1) * 0.65 });
        updateHud();
        break;
      case "heli":
        // O som do helicóptero (rotor) JUNTO com o grito da Patrulha
        // com voz de verdade ("Ei, Noel!" / "Hey, Santa!", efeito de
        // rádio), no idioma do jogo — a voz por cima do rotor.
        // Sem anúncio de texto: a voz carrega o momento.
        audio.play("heli", { gain: 0.5, pan: (ev.lane - 1) * 0.65 });
        audio.play(lang === "pt" ? "patrolPt" : "patrolEn", { gain: 1, pan: (ev.lane - 1) * 0.65 });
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

async function showResult(ev) {
  audio.stopAllLoops();
  audio.play(ev.ending === "high" ? "endHigh" : ev.ending === "mid" ? "endMid" : "endLow");
  // Cena do final (roteiro do Anderson) antes da tela de resultados —
  // só com as cenas ligadas.
  if (settings.sceneMode !== "off") await playScene(ev.ending);
  raceStarting = false;
  const reasonKey = { sack: "nightOverSack", lost: "nightOverLost", crashes: "nightOverCrashes", seen: "nightOverSeen" }[ev.reason] || "nightOverSack";
  announce(t(reasonKey) + " " + t("finalScore", { n: ev.score }));
  els.finalScore.textContent = t("finalScore", { n: ev.score });
  els.finalText.textContent = t(ev.ending === "high" ? "endingHigh" : ev.ending === "mid" ? "endingMid" : "endingLow");
  els.result.hidden = false;
  els.again.focus();
}

function loop(ts) {
  if (game.phase !== "running") return;
  gamepad.poll();
  const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0);
  lastTs = ts;
  game.update(dt);
  handleEvents();
  game.events.length = 0;
  updateHud();
  renderer.draw(game, ts);
  if (game.phase === "running") raf = requestAnimationFrame(loop);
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
  // Cena de abertura (o trenó quebrou) antes de decolar — só com as
  // cenas ligadas; desativadas, vai direto pra ponte.
  if (settings.sceneMode !== "off") await playScene("opening");
  // Transição sem corte: o mundo rola, o Noel entra voando e estabiliza
  // na posição da corrida, com o galope por baixo.
  els.game.hidden = false;
  $("hud").style.visibility = "hidden";
  audio.play("gallop", { gain: 0.9 });
  // Na audiodescrição, a ponte (que não tem fala) ganha o texto do que
  // acontece, exibido e anunciado durante a travessia.
  if (settings.sceneMode === "desc") {
    els.sceneSpeaker.textContent = "";
    els.sceneText.textContent = t("descBridge");
    els.scene.hidden = false;
    announce(t("descBridge"));
  }
  await stage.playBridge();
  els.scene.hidden = true;
  $("hud").style.visibility = "";
  game.start();
  updateHud();
  audio.startLoop("theme", 0.5);
  audio.startLoop("wind", 0.14);
  const handlers = {
    onLane: (d) => game.moveLane(d),
    onDrop: () => game.drop(),
    onAltitude: (d) => game.stepAltitude(d),
  };
  if (input) input.dispose();
  input = createKeyboardInput(handlers);
  lastTs = performance.now();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(loop);
  els.canvas.focus();
}

els.start.addEventListener("click", beginRace);
els.again.addEventListener("click", beginRace);

// Durante uma cena: Enter avança a fala, Esc pula a cena. (Com o foco
// no botão Pular, Enter/Espaço acionam o próprio botão = pular.)
document.addEventListener("keydown", (e) => {
  if (els.scene.hidden) return;
  if (e.key === "Escape") { e.preventDefault(); scenePlayer.skip(); }
  else if (e.key === "Enter" && document.activeElement !== els.sceneSkip) {
    e.preventDefault(); scenePlayer.advance();
  }
});

// --- Menu de Opções (só volumes) ---
function syncOptionsUi() {
  els.volMaster.value = Math.round(settings.volMaster * 100);
  els.volMusic.value = Math.round(settings.volMusic * 100);
  els.volSfx.value = Math.round(settings.volSfx * 100);
  els.sceneMode.value = settings.sceneMode;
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
els.sceneMode.addEventListener("change", () => {
  settings.sceneMode = ["desc", "off"].includes(els.sceneMode.value) ? els.sceneMode.value : "subs";
  saveSettings(settings);
});

// --- Galeria de cenas: assistir a qualquer cena fora da corrida, pra
// rever ou mostrar pra alguém. Funciona mesmo com as cenas desativadas
// nas corridas (aí as falas vão com legenda) — é a sala de exibição.
els.galleryBtn.addEventListener("click", () => {
  els.menu.hidden = true;
  els.gallery.hidden = false;
  els.gallery.querySelector("[data-scene]").focus();
});
els.galleryBack.addEventListener("click", () => {
  els.gallery.hidden = true;
  els.menu.hidden = false;
  els.galleryBtn.focus();
});
document.querySelectorAll("[data-scene]").forEach((b) =>
  b.addEventListener("click", async () => {
    els.gallery.hidden = true;
    await audio.init();
    await playScene(b.dataset.scene);
    els.gallery.hidden = false;
    b.focus();
  }));
els.back.addEventListener("click", () => {
  els.result.hidden = true;
  els.menu.hidden = false;
  els.start.focus();
});
document.querySelectorAll("[data-lang]").forEach((b) =>
  b.addEventListener("click", () => { lang = b.dataset.lang; saveLang(lang); applyLang(); }));

applyLang();
