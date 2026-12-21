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
  maxCrashes: 3,
  maxSeen: 3,
  crashAltitude: 0.18,  // abaixo disso, cruzar fileira = bater na chaminé
  seenAltitude: 0.45,   // abaixo disso, na faixa da janela aberta = ser visto
  windowChance: 0.5,    // chance de uma fileira ter janela aberta
  heliChance: 0.5,      // chance de a Patrulha tentar devolver um perdido
  starEvery: 6,         // fileiras entre estrelas
  snowEvery: 9,         // fileiras entre neves mágicas
  starMinAlt: 0.65,     // estrela só se pega voando alto
  snowAltMin: 0.3,      // neve mágica se pega em altitude média
  snowAltMax: 0.7,
  starPresents: 3,
  camoDuration: 10,     // segundos de camuflagem da neve mágica
  startSpeed: 150,      // unidades/s
  // Velocidade constante a noite toda (decisão de Anderson, 21/12/2026):
  // com janelas e power-ups disputando a atenção, acelerar virou ruído.
  rowSpacing: 300,      // distância entre fileiras
  firstRowDistance: 420,
  chimneyHalf: 15,      // metade da zona da chaminé (unidades longitudinais)
  roofHalf: 48,         // metade da zona do telhado
  fallBase: 0.35,       // queda mínima (s), no nível do telhado
  fallPerAltitude: 0.95, // queda extra na altitude máxima
  dispersionPerAltitude: 60, // dispersão longitudinal máx. (unidades)
  altitudeRate: 0.9,    // altitude/s viajando entre degraus
  // Grade 3x3 (decisão de Anderson, 21/12/2026): 3 faixas horizontais x
  // 3 alturas fixas, no PC e no celular. Baixo bate na chaminé e é visto;
  // meio é visto mas não bate e pega a neve; alto é seguro e pega a estrela.
  altBands: [0.12, 0.40, 0.85],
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
    crashStrikes: 0,
    seenStrikes: 0,
    lane: 1,          // 0 esq, 1 centro, 2 dir
    altitude: 0.45,   // 0 = rente ao telhado, 1 = bem alto
    speed: CONFIG.startSpeed,
    rowsPassed: 0,
    spawnIn: CONFIG.firstRowDistance,
    rows: [],         // {dist, targetLane, windowLane, announced, cueStage, warnStage, crossed}
    heli: null,       // {dist, lane, announced} — Patrulha do Natal
    pickup: null,     // {kind: star|snow, dist, lane, cueStage}
    camoLeft: 0,      // segundos de camuflagem restantes
    rowsSinceStar: 0,
    rowsSinceSnow: 0,
    present: null,    // {fallLeft, fallTotal, lane}
    endReason: null,  // sack | lost | crashes | seen
    events: [],       // eventos do frame pra som/anúncio/render
  };

  function emit(type, data = {}) { g.events.push({ type, ...data }); }

  const SPAWN_DIST = 470;
  function spawnRow() {
    const targetLane = Math.floor(rng() * CONFIG.lanes);
    const windowLane = rng() < CONFIG.windowChance ? Math.floor(rng() * CONFIG.lanes) : -1;
    g.rows.push({ dist: SPAWN_DIST, targetLane, windowLane, announced: false, cueStage: 0, warnStage: 0, crossed: false });
    // Powerups: um por vez, nunca junto com o helicóptero.
    g.rowsSinceStar += 1;
    g.rowsSinceSnow += 1;
    if (!g.pickup && !g.heli) {
      if (g.rowsSinceStar >= CONFIG.starEvery) {
        g.pickup = { kind: "star", dist: SPAWN_DIST, lane: Math.floor(rng() * CONFIG.lanes), cueStage: 0 };
        g.rowsSinceStar = 0;
      } else if (g.rowsSinceSnow >= CONFIG.snowEvery) {
        g.pickup = { kind: "snow", dist: SPAWN_DIST, lane: Math.floor(rng() * CONFIG.lanes), cueStage: 0 };
        g.rowsSinceSnow = 0;
      }
    }
  }

  g.start = () => {
    g.phase = "running";
    g.score = 0; g.sack = CONFIG.sackSize; g.lostStrikes = 0;
    g.crashStrikes = 0; g.seenStrikes = 0;
    g.lane = 1; g.altBand = 1; g.altitude = CONFIG.altBands[1]; g._altTarget = CONFIG.altBands[1];
    g.speed = CONFIG.startSpeed;
    g.rowsPassed = 0; g.spawnIn = CONFIG.firstRowDistance;
    g.rows = []; g.present = null; g.endReason = null;
    g.heli = null; g.pickup = null; g.camoLeft = 0;
    g.rowsSinceStar = 0; g.rowsSinceSnow = 0;
    g._prevAltDir = 0;
    spawnRow();
  };

  // Um passo por comando: sobe/desce um degrau e para nele. No degrau
  // extremo, o comando vira o baque de limite (feedback de "não vai mais").
  g.stepAltitude = (delta) => {
    if (g.phase !== "running" || delta === 0) return;
    const nb = Math.min(CONFIG.altBands.length - 1, Math.max(0, g.altBand + delta));
    if (nb === g.altBand) { emit("altLimit", { dir: delta }); return; }
    g.altBand = nb;
    g._altTarget = CONFIG.altBands[nb];
  };
  g.altBand = 1;
  g._altTarget = CONFIG.altBands[1];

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
    // Patrulha do Natal: às vezes tenta devolver o presente perdido.
    // (Se a noite acabou neste lançamento, não há resgate.)
    if (outcome === "lost" && !g.heli && rng() < CONFIG.heliChance) {
      const lane = Math.floor(rng() * CONFIG.lanes);
      g.heli = { dist: SPAWN_DIST, lane, announced: false };
      // Sem som no surgimento: o som do helicóptero toca uma vez só,
      // no grito ("Ei Noel!") — tocar nos dois momentos soava duplicado.
    }
  }

  function endGame(reason) {
    g.phase = "ended"; g.endReason = reason;
    emit("end", { reason, score: g.score, ending: endingFor(g.score) });
  }

  // Cruzamento da fileira (dist passa de positivo pra <= 0):
  // rente ao telhado bate na chaminé; baixo, na faixa da janela
  // aberta, é visto. Batida tem prioridade (quem bate não é "visto").
  function crossRow(r) {
    if (g.altitude < CONFIG.crashAltitude) {
      g.crashStrikes += 1;
      emit("crash", { strikes: g.crashStrikes });
      if (g.crashStrikes >= CONFIG.maxCrashes) endGame("crashes");
    } else if (g.camoLeft <= 0 && r.windowLane === g.lane && g.altitude < CONFIG.seenAltitude) {
      g.seenStrikes += 1;
      emit("seen", { strikes: g.seenStrikes, lane: r.windowLane });
      if (g.seenStrikes >= CONFIG.maxSeen) endGame("seen");
    }
  }

  const CUE_DISTANCES = [300, 215, 140, 80];
  const WARN_DISTANCES = [170, 120, 75, 35];
  // Os eventos NÃO são limpos aqui: moveLane/drop acontecem fora do
  // update (vêm do teclado) e os eventos deles precisam sobreviver até
  // o loop principal ler. Quem lê é quem limpa (main.js, após tratar).
  g.update = (dt) => {
    if (g.phase !== "running") return;
    // Altitude: viaja até o degrau-alvo e para. UM som por degrau, no
    // começo da viagem. (A repetição "altTick" era do modelo antigo de
    // subida contínua; na grade de degraus ela virava eco — o Anderson
    // ouviu como som duplicado e ele saiu, 21/12/2026.)
    const diff = g._altTarget - g.altitude;
    const dir = Math.abs(diff) < 0.001 ? 0 : Math.sign(diff);
    if (dir !== 0) {
      const before = g.altitude;
      const stepAlt = dir * CONFIG.altitudeRate * dt;
      g.altitude = Math.abs(diff) <= Math.abs(stepAlt) ? g._altTarget : g.altitude + stepAlt;
      const moved = g.altitude !== before;
      if (dir !== g._prevAltDir) emit(moved ? "altStart" : "altLimit", { dir });
    }
    g._prevAltDir = dir;
    const step = g.speed * dt;
    g.spawnIn -= step;
    if (g.spawnIn <= 0) { spawnRow(); g.spawnIn += CONFIG.rowSpacing; }
    for (const r of g.rows) {
      const wasAhead = r.dist > 0;
      r.dist -= step;
      if (!r.announced && r.dist <= CUE_DISTANCES[0]) {
        r.announced = true;
        emit("target", { lane: r.targetLane, dist: r.dist });
        if (r.windowLane >= 0) emit("window", { lane: r.windowLane });
      }
      while (r.cueStage < CUE_DISTANCES.length && r.dist <= CUE_DISTANCES[r.cueStage]) {
        emit("cue", { stage: r.cueStage, laneOffset: r.targetLane - g.lane, dist: r.dist });
        r.cueStage += 1;
      }
      // Aviso de telhado: só na faixa de perigo (rente), acelerando.
      if (g.altitude < CONFIG.crashAltitude) {
        while (r.warnStage < WARN_DISTANCES.length && r.dist <= WARN_DISTANCES[r.warnStage] && r.dist > 0) {
          emit("roofWarn", { stage: r.warnStage, dist: r.dist });
          r.warnStage += 1;
        }
      }
      if (wasAhead && r.dist <= 0 && !r.crossed) {
        r.crossed = true;
        crossRow(r);
        if (g.phase !== "running") return;
      }
    }
    // Fileiras que já passaram longe são removidas (casa pulada: sem custo).
    const before = g.rows.length;
    g.rows = g.rows.filter((r) => r.dist > -90);
    g.rowsPassed += before - g.rows.length;
    // Camuflagem da neve mágica: conta o tempo e avisa ao acabar.
    if (g.camoLeft > 0) {
      g.camoLeft -= dt;
      if (g.camoLeft <= 0) { g.camoLeft = 0; emit("camoEnd", {}); }
    }
    // Helicóptero da Patrulha: desce até o Noel; a pegada é a faixa.
    if (g.heli) {
      const h = g.heli;
      const wasAhead = h.dist > 0;
      h.dist -= step;
      if (!h.announced && h.dist <= 300) {
        h.announced = true;
        emit("heli", { lane: h.lane });
      }
      if (wasAhead && h.dist <= 0) {
        g.heli = null;
        if (g.lane === h.lane) {
          g.sack += 1;
          g.lostStrikes = Math.max(0, g.lostStrikes - 1);
          emit("heliCaught", { strikes: g.lostStrikes });
        } else {
          emit("heliMissed", {});
        }
      }
    }
    // Powerup flutuando (estrela ou neve mágica).
    if (g.pickup) {
      const p = g.pickup;
      const wasAhead = p.dist > 0;
      p.dist -= step;
      // Um aviso só (a 300): dois avisos com o mesmo som o Anderson
      // ouviu como som duplicado (21/12/2026).
      const PICKUP_CUES = [300];
      while (p.cueStage < PICKUP_CUES.length && p.dist <= PICKUP_CUES[p.cueStage]) {
        emit("pickupCue", { kind: p.kind, lane: p.lane, stage: p.cueStage });
        p.cueStage += 1;
      }
      if (wasAhead && p.dist <= 0) {
        g.pickup = null;
        if (g.lane === p.lane) {
          if (p.kind === "star" && g.altitude >= CONFIG.starMinAlt) {
            g.sack += CONFIG.starPresents;
            emit("star", {});
          } else if (p.kind === "snow" && g.altitude >= CONFIG.snowAltMin && g.altitude <= CONFIG.snowAltMax) {
            g.camoLeft = CONFIG.camoDuration;
            emit("snow", {});
          }
        }
      } else if (p.dist <= -90) {
        g.pickup = null;
      }
    }
    if (g.present) {
      g.present.fallLeft -= dt;
      if (g.present.fallLeft <= 0) resolvePresent();
    }
  };

  return g;
}
