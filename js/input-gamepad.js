// input-gamepad.js — suporte a controle (Gamepad API), mapeamento padrão.
// Pedido do Anderson (21/12/2026): ele não tem um controle aqui pra
// testar, então o mapeamento segue o padrão dos navegadores e a
// validação fica pra quando ele tiver um em mãos.
// - D-pad (botões 12–15) e analógico esquerdo: direção, um degrau por
//   toque (o analógico trava até voltar ao neutro — nada de repetir
//   sozinho enquanto segura).
// - Botão A/Cross (0) ou X/Quadrado (2): lançar o presente.
// O módulo só é consultado (poll) a cada quadro da corrida.
export function createGamepadInput({ onLane, onDrop, onAltitude }) {
  let prevButtons = [];
  let latchX = 0;
  let latchY = 0;

  function poll() {
    if (!navigator.getGamepads) return;
    const gp = [...navigator.getGamepads()].find(Boolean);
    if (!gp) return;
    const b = gp.buttons.map((x) => x.pressed);
    const edge = (i) => b[i] && !prevButtons[i];
    if (edge(14)) onLane(-1);
    if (edge(15)) onLane(1);
    if (edge(12)) onAltitude(1);
    if (edge(13)) onAltitude(-1);
    if (edge(0) || edge(2)) onDrop();
    prevButtons = b;

    const ax = gp.axes[0] || 0;
    const ay = gp.axes[1] || 0;
    if (latchX === 0) {
      if (ax < -0.55) { onLane(-1); latchX = -1; }
      else if (ax > 0.55) { onLane(1); latchX = 1; }
    } else if (Math.abs(ax) < 0.35) latchX = 0;
    if (latchY === 0) {
      if (ay < -0.55) { onAltitude(1); latchY = -1; }
      else if (ay > 0.55) { onAltitude(-1); latchY = 1; }
    } else if (Math.abs(ay) < 0.35) latchY = 0;
  }

  return { poll };
}
