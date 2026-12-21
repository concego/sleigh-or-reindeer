// input-tilt.js — entrada do celular (Fatia 2B): inclinação + toque.
// Mesma interface do teclado: passos discretos + dispose.
//
// Desenho fechado por Anderson (20/12/2026, revisto em 21/12/2026):
// - Grade 3x3 nos dois aparelhos: inclinar pra cima/baixo = um degrau de
//   altura (baixo, meio, alto); pros lados = uma faixa. Um gesto, um passo;
//   cada eixo só rearma ao voltar pra zona neutra. (A primeira versão era
//   contínua — inclinar e segurar — e ele achou confusa: subia/descia sem
//   parar, porque no celular não existe "soltar a tecla".)
// - Toque em qualquer lugar da área do jogo durante a corrida: lança.
// - Calibração no início da corrida: a posição atual do celular vira o neutro.
// - Fora da corrida o módulo é descartado (showResult chama dispose) e a
//   navegação volta ao normal: leitor de tela, deslizar e tocar nos botões.
//
// Os sinais dos eixos seguem a rotação da tela (retrato/paisagem). Se no
// aparelho real algum eixo vier invertido, virar o sinal na tabela axesFor.
const STEP_AT = 15;    // inclinação que dispara um passo (faixa ou altura)
const REARM = 7;       // volta abaixo disso pra rearmar o próximo passo

// Como ler pitch (sobe/desce) e roll (faixas) de beta/gamma por orientação.
// pitch positivo = "nariz do celular pra cima" = subir um degrau.
function axesFor(angle, beta, gamma) {
  switch (((angle % 360) + 360) % 360) {
    case 90: return { pitch: gamma, roll: -beta };
    case 180: return { pitch: -beta, roll: -gamma };
    case 270: return { pitch: -gamma, roll: beta };
    default: return { pitch: beta, roll: gamma };
  }
}

// Um eixo discreto: dispara um passo ao passar do limiar e só rearma
// quando o gesto volta pra perto do neutro. Retorna o novo estado de arme.
function stepAxis(value, armed, fire) {
  if (armed && Math.abs(value) >= STEP_AT) { fire(value > 0 ? 1 : -1); return false; }
  if (!armed && Math.abs(value) <= REARM) return true;
  return armed;
}

export function createTiltInput({ onLane, onDrop, onAltitude, surface }) {
  let base = null;       // {pitch, roll} da calibração
  let laneArmed = true;
  let pitchArmed = true;

  function angleNow() {
    if (screen.orientation && typeof screen.orientation.angle === "number") return screen.orientation.angle;
    if (typeof window.orientation === "number") return window.orientation;
    return 0;
  }

  function onOrient(e) {
    if (e.beta == null || e.gamma == null) return;
    const a = axesFor(angleNow(), e.beta, e.gamma);
    if (!base) { base = a; return; }
    laneArmed = stepAxis(a.roll - base.roll, laneArmed, onLane);
    pitchArmed = stepAxis(a.pitch - base.pitch, pitchArmed, onAltitude);
  }

  function onTouch(e) {
    e.preventDefault();
    onDrop();
  }

  window.addEventListener("deviceorientation", onOrient);
  if (surface) surface.addEventListener("touchstart", onTouch, { passive: false });

  return {
    // Chamado no início da corrida: a próxima leitura vira o neutro.
    calibrate: () => { base = null; laneArmed = true; pitchArmed = true; },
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
  } catch { /* sem permissão: o jogo segue no toque */ }
  return true;
}
