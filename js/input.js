// input.js — entrada do PC (Fatia 1): setas + Espaço.
// A entrada do celular (inclinação + toque) entra na Fatia 2 como outro
// módulo com a mesma interface: { altitudeDir(), onLane, onDrop, dispose }.
export function createKeyboardInput({ onLane, onDrop }) {
  const held = { up: false, down: false };
  const GAME_KEYS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "];

  function down(e) {
    if (!GAME_KEYS.includes(e.key)) return;
    e.preventDefault();
    switch (e.key) {
      case "ArrowUp": held.up = true; break;
      case "ArrowDown": held.down = true; break;
      case "ArrowLeft": if (!e.repeat) onLane(-1); break;
      case "ArrowRight": if (!e.repeat) onLane(1); break;
      case " ": if (!e.repeat) onDrop(); break;
    }
  }
  function up(e) {
    if (e.key === "ArrowUp") held.up = false;
    if (e.key === "ArrowDown") held.down = false;
  }
  window.addEventListener("keydown", down);
  window.addEventListener("keyup", up);
  return {
    altitudeDir: () => (held.up ? 1 : 0) + (held.down ? -1 : 0),
    dispose: () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    },
  };
}
