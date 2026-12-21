// input-tilt.js — entrada do celular (Fatia 2B): inclinação + toque.
// Mesma interface do teclado: { altitudeDir(), dispose() }.
//
// Desenho fechado por Anderson (20/12/2026):
// - Inclinar pra cima/baixo: altitude contínua (segurar inclinado = sobe/desce).
// - Inclinar pros lados: troca discreta de faixa — uma inclinação, uma faixa;
//   só rearma ao voltar pra zona neutra.
// - Toque em qualquer lugar da área do jogo durante a corrida: lança o presente.
// - Calibração no início da corrida: a posição atual do celular vira o neutro.
// - Fora da corrida o módulo é descartado (showResult chama dispose) e a
//   navegação volta ao normal: leitor de tela, deslizar e tocar nos botões.
//
// Os sinais dos eixos seguem a rotação da tela (retrato/paisagem). Se no
// aparelho real algum eixo vier invertido, virar o sinal na tabela AXES.
const DEAD = 7;        // zona morta em graus (altitude)
const LANE_AT = 15;    // inclinação lateral que dispara a troca de faixa
const LANE_REARM = 7;  // volta abaixo disso pra rearmar a próxima troca

// Como ler pitch (sobe/desce) e roll (faixas) de beta/gamma por orientação.
// pitch positivo = "nariz do celular pra cima" = subir.
function axesFor(angle, beta, gamma) {
  switch (((angle % 360) + 360) % 360) {
    case 90: return { pitch: gamma, roll: -beta };
    case 180: return { pitch: -beta, roll: -gamma };
    case 270: return { pitch: -gamma, roll: beta };
    default: return { pitch: beta, roll: gamma };
  }
}

export function createTiltInput({ onLane, onDrop, surface }) {
  let base = null;       // {pitch, roll} da calibração
  let cur = { pitch: 0, roll: 0 };
  let laneArmed = true;
  let seenEvent = false;

  function angleNow() {
    if (screen.orientation && typeof screen.orientation.angle === "number") return screen.orientation.angle;
    if (typeof window.orientation === "number") return window.orientation;
    return 0;
  }

  function onOrient(e) {
    if (e.beta == null || e.gamma == null) return;
    seenEvent = true;
    const a = axesFor(angleNow(), e.beta, e.gamma);
    if (!base) { base = a; cur = { pitch: 0, roll: 0 }; return; }
    cur = { pitch: a.pitch - base.pitch, roll: a.roll - base.roll };
    // Troca de faixa: dispara ao passar do limiar; rearma no neutro.
    if (laneArmed && Math.abs(cur.roll) >= LANE_AT) {
      onLane(cur.roll > 0 ? 1 : -1);
      laneArmed = false;
    } else if (!laneArmed && Math.abs(cur.roll) <= LANE_REARM) {
      laneArmed = true;
    }
  }

  function onTouch(e) {
    e.preventDefault();
    onDrop();
  }

  window.addEventListener("deviceorientation", onOrient);
  if (surface) surface.addEventListener("touchstart", onTouch, { passive: false });

  return {
    altitudeDir: () => {
      if (!seenEvent) return 0;
      if (cur.pitch > DEAD) return 1;
      if (cur.pitch < -DEAD) return -1;
      return 0;
    },
    // Chamado no início da corrida: a próxima leitura vira o neutro.
    calibrate: () => { base = null; laneArmed = true; },
    dispose: () => {
      window.removeEventListener("deviceorientation", onOrient);
      if (surface) surface.removeEventListener("touchstart", onTouch);
    },
  };
}

// iOS exige pedir permissão ao sensor dentro do gesto do usuário (o toque
// em "Começar"). Nos demais, não há o que pedir. Retorna true se o sensor
// está liberado ou não precisa de liberação.
export async function requestTiltPermission() {
  try {
    if (typeof DeviceOrientationEvent !== "undefined" &&
        typeof DeviceOrientationEvent.requestPermission === "function") {
      return (await DeviceOrientationEvent.requestPermission()) === "granted";
    }
  } catch { /* sem permissão: o jogo segue no teclado/toque */ }
  return true;
}
