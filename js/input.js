// input.js — entrada do PC: setas + Espaço.
// Grade 3x3 (21/12/2026): esquerda/direita = um passo de faixa;
// cima/baixo = um passo de altura (baixo, meio, alto). Um toque, um passo.
export function createKeyboardInput({ onLane, onDrop, onAltitude }) {
  const GAME_KEYS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "];

  function down(e) {
    if (!GAME_KEYS.includes(e.key)) return;
    e.preventDefault();
    if (e.repeat) return;
    switch (e.key) {
      case "ArrowUp": onAltitude(1); break;
      case "ArrowDown": onAltitude(-1); break;
      case "ArrowLeft": onLane(-1); break;
      case "ArrowRight": onLane(1); break;
      case " ": onDrop(); break;
    }
  }
  window.addEventListener("keydown", down);
  return {
    dispose: () => window.removeEventListener("keydown", down),
  };
}
