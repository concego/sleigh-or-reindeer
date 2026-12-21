// main.js — liga menu, jogo, som, entrada e tela. Só orquestra;
// regra é do logic.js, texto é do i18n.js.
import { createGame, endingFor } from "./logic.js";
import { detectLang, saveLang, makeT } from "./i18n.js";
import { createAudio } from "./audio.js";
import { createKeyboardInput } from "./input.js";
import { createTiltInput, requestTiltPermission } from "./input-tilt.js";
import { createRenderer } from "./render.js";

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
};

const audio = createAudio();
const game = createGame();
const renderer = createRenderer(els.canvas);
let input = null;
let tilt = null;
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
  // Fim da corrida: descarta a inclinação/toque — navegação normal de volta.
  if (tilt) { tilt.dispose(); tilt = null; }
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
  const kbDir = input ? input.altitudeDir() : 0;
  game.setAltitudeDir(kbDir !== 0 ? kbDir : (tilt ? tilt.altitudeDir() : 0));
  game.update(dt);
  handleEvents();
  game.events.length = 0;
  updateHud();
  renderer.draw(game, ts);
  if (game.phase === "running") raf = requestAnimationFrame(loop);
}

async function startGame() {
  // Permissão do sensor (iOS) precisa sair dentro do gesto do toque:
  // pedir antes de qualquer outra espera.
  const tiltOk = requestTiltPermission();
  await audio.init();
  await tiltOk;
  els.menu.hidden = true;
  els.result.hidden = true;
  els.game.hidden = false;
  game.start();
  updateHud();
  audio.startLoop("theme", 0.5);
  audio.startLoop("wind", 0.14);
  if (input) input.dispose();
  input = createKeyboardInput({
    onLane: (d) => game.moveLane(d),
    onDrop: () => game.drop(),
  });
  if (tilt) tilt.dispose();
  tilt = createTiltInput({
    onLane: (d) => game.moveLane(d),
    onDrop: () => game.drop(),
    surface: els.canvas,
  });
  tilt.calibrate(); // a posição atual do celular vira o neutro
  lastTs = performance.now();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(loop);
  els.canvas.focus();
}

els.start.addEventListener("click", startGame);
els.again.addEventListener("click", startGame);
els.back.addEventListener("click", () => {
  els.result.hidden = true;
  els.menu.hidden = false;
  els.start.focus();
});
document.querySelectorAll("[data-lang]").forEach((b) =>
  b.addEventListener("click", () => { lang = b.dataset.lang; saveLang(lang); applyLang(); }));

applyLang();
