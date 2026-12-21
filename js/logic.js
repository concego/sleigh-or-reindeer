// logic.js — regras puras do Trenó ou Rena? / Sleigh or Reindeer?
// Sem DOM, sem áudio, sem canvas: dá pra testar headless (Node) e o
// jogo só consome o estado daqui.
//
// Modelo (do desenho aprovado):
// - 3 faixas; as casas vêm em fileiras, uma casa-alvo por fileira
//   (as outras duas faixas têm a casa do vizinho).
// - O presente cai em queda livre: quanto maior a altitude, mais longa
//   a queda e maior a dispersão — jogar de cima é mirar pior.
// - O resultado se decide onde o presente pousa em relação à fileira:
//   chaminé (centro justo da casa-alvo), telhado (resto da casa-alvo),
//   vizinho (casa ao lado), nem perto (perdido, 1 strike).

export const CONFIG = {
  lanes: 3,
  sackSize: 20,
  points: { chimney: 100, roof: 50, neighbor: 25, lost: 0 },
  bands: { mid: 750, high: 1400 },
  maxLost: 3,
  startSpeed: 150,      // unidades/s
  speedGainPerRow: 2.5, // acelera devagar
  maxSpeed: 235,
  rowSpacing: 300,      // distância entre fileiras
  firstRowDistance: 420,
  chimneyHalf: 15,      // metade da zona da chaminé (unidades longitudinais)
  roofHalf: 48,         // metade da zona do telhado
  fallBase: 0.35,       // queda mínima (s), no nível do telhado
  fallPerAltitude: 0.95, // queda extra na altitude máxima
  dispersionPerAltitude: 60, // dispersão longitudinal máx. (unidades)
  altitudeRate: 0.9,    // altitude/s segurando a seta
};

export function endingFor(score) {
  if (score >= CONFIG.bands.high) return "high";
  if (score >= CONFIG.bands.mid) return "mid";
  return "low";
}

// rng injetável pra teste determinístico.
export function createGame(rng = Math.random) {
  const g = {
    phase: "menu", // menu | running | ended
    score: 0,
    sack: CONFIG.sackSize,
    lostStrikes: 0,
    lane: 1,          // 0 esq, 1 centro, 2 dir
    altitude: 0.45,   // 0 = rente ao telhado, 1 = bem alto
    speed: CONFIG.startSpeed,
    rowsPassed: 0,
    spawnIn: CONFIG.firstRowDistance,
    rows: [],         // {dist, targetLane, cued: [bool...]}
    present: null,    // {fallLeft, fallTotal, lane}
    endReason: null,  // sack | lost
    events: [],       // eventos do frame pra som/anúncio/render
  };

  function emit(type, data = {}) { g.events.push({ type, ...data }); }

  const SPAWN_DIST = 470;
  function spawnRow() {
    const targetLane = Math.floor(rng() * CONFIG.lanes);
    g.rows.push({ dist: SPAWN_DIST, targetLane, announced: false, cueStage: 0 });
    g.speed = Math.min(CONFIG.maxSpeed, g.speed + CONFIG.speedGainPerRow);
  }

  g.start = () => {
    g.phase = "running";
    g.score = 0; g.sack = CONFIG.sackSize; g.lostStrikes = 0;
    g.lane = 1; g.altitude = 0.45; g.speed = CONFIG.startSpeed;
    g.rowsPassed = 0; g.spawnIn = CONFIG.firstRowDistance;
    g.rows = []; g.present = null; g.endReason = null;
    g._prevAltDir = 0; g._altTickIn = 0;
    spawnRow();
  };

  g.setAltitudeDir = (dir) => { g._altDir = dir; }; // -1 desce, 0 para, 1 sobe
  g._altDir = 0;

  g.moveLane = (delta) => {
    if (g.phase !== "running") return;
    const nl = Math.min(CONFIG.lanes - 1, Math.max(0, g.lane + delta));
    if (nl !== g.lane) { g.lane = nl; emit("lane", { lane: nl }); }
  };

  g.drop = () => {
    if (g.phase !== "running" || g.present || g.sack <= 0) return false;
    g.sack -= 1;
    const fallTotal = CONFIG.fallBase + g.altitude * CONFIG.fallPerAltitude;
    // Dispersão: erro longitudinal sorteado na soltura, escala com a altitude.
    const spread = (rng() * 2 - 1) * CONFIG.dispersionPerAltitude * g.altitude;
    g.present = { fallLeft: fallTotal, fallTotal, lane: g.lane, spread };
    emit("drop", {});
    return true;
  };

  function resolvePresent() {
    const p = g.present; g.present = null;
    // Fileira mais perto do ponto de pouso (distância restante + dispersão).
    let best = null;
    for (const r of g.rows) {
      const off = r.dist + p.spread;
      if (!best || Math.abs(off) < Math.abs(best.off)) best = { row: r, off };
    }
    let outcome = "lost";
    if (best) {
      const a = Math.abs(best.off);
      if (p.lane === best.row.targetLane && a <= CONFIG.chimneyHalf) outcome = "chimney";
      else if (p.lane === best.row.targetLane && a <= CONFIG.roofHalf) outcome = "roof";
      else if (p.lane !== best.row.targetLane && a <= CONFIG.roofHalf) outcome = "neighbor";
    }
    g.score += CONFIG.points[outcome];
    if (outcome === "lost") g.lostStrikes += 1;
    emit("outcome", { outcome, points: CONFIG.points[outcome], lane: p.lane });
    if (g.lostStrikes >= CONFIG.maxLost) return endGame("lost");
    if (g.sack <= 0) return endGame("sack");
  }

  function endGame(reason) {
    g.phase = "ended"; g.endReason = reason;
    emit("end", { reason, score: g.score, ending: endingFor(g.score) });
  }

  const CUE_DISTANCES = [300, 215, 140, 80];
  // Os eventos NÃO são limpos aqui: moveLane/drop acontecem fora do
  // update (vêm do teclado) e os eventos deles precisam sobreviver até
  // o loop principal ler. Quem lê é quem limpa (main.js, após tratar).
  g.update = (dt) => {
    if (g.phase !== "running") return;
    // Altitude: som de início ao começar a subir/descer, repetição
    // enquanto continua, e som de limite ao bater no teto ou no chão.
    const dir = g._altDir || 0;
    if (dir !== 0) {
      const before = g.altitude;
      g.altitude = Math.min(1, Math.max(0, g.altitude + dir * CONFIG.altitudeRate * dt));
      const moved = g.altitude !== before;
      if (dir !== g._prevAltDir) {
        emit(moved ? "altStart" : "altLimit", { dir });
        g._altTickIn = 0.38;
      } else {
        g._altTickIn -= dt;
        if (g._altTickIn <= 0) {
          emit(moved ? "altTick" : "altLimit", { dir });
          g._altTickIn = 0.38;
        }
      }
    }
    g._prevAltDir = dir;
    const step = g.speed * dt;
    g.spawnIn -= step;
    if (g.spawnIn <= 0) { spawnRow(); g.spawnIn += CONFIG.rowSpacing; }
    for (const r of g.rows) {
      r.dist -= step;
      if (!r.announced && r.dist <= CUE_DISTANCES[0]) {
        r.announced = true;
        emit("target", { lane: r.targetLane, dist: r.dist });
      }
      while (r.cueStage < CUE_DISTANCES.length && r.dist <= CUE_DISTANCES[r.cueStage]) {
        emit("cue", { stage: r.cueStage, laneOffset: r.targetLane - g.lane, dist: r.dist });
        r.cueStage += 1;
      }
    }
    // Fileiras que já passaram longe são removidas (casa pulada: sem custo).
    const before = g.rows.length;
    g.rows = g.rows.filter((r) => r.dist > -90);
    g.rowsPassed += before - g.rows.length;
    if (g.present) {
      g.present.fallLeft -= dt;
      if (g.present.fallLeft <= 0) resolvePresent();
    }
  };

  return g;
}
