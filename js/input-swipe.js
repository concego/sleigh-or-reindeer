// input-swipe.js — entrada do celular com o leitor de tela DESLIGADO
// (desenho de Anderson, 21/12/2026): com o TTS do jogo falando, o toque
// volta a ser do jogo.
// - Deslizar pra cima/baixo: um degrau de altura.
// - Deslizar pra esquerda/direita: um passo de faixa.
// - Toque com 2 dedos: lança o presente.
// Sinais iguais aos das setas: direita = faixa +1, cima = degrau +1.
const SWIPE_MIN = 40;    // px mínimos pra contar como deslize
const SWIPE_MAX_MS = 700;
const TAP2_MAX_MS = 400;
const TAP2_MOVE = 24;    // px: mexeu mais que isso, não é mais toque

export function createSwipeInput({ onLane, onDrop, onAltitude, surface }) {
  let start = null;      // {x, y, t} do deslize de 1 dedo
  let two = null;        // {t, moved, pts: [{id, x, y}]} do toque de 2 dedos

  function onStart(e) {
    e.preventDefault();
    if (e.touches.length === 2) {
      two = {
        t: performance.now(), moved: false,
        pts: [...e.touches].map((t) => ({ id: t.identifier, x: t.clientX, y: t.clientY })),
      };
      start = null;
    } else if (e.touches.length === 1 && !two) {
      const t = e.changedTouches[0];
      start = { x: t.clientX, y: t.clientY, t: performance.now() };
    }
  }
  function onMove(e) {
    e.preventDefault();
    if (!two) return;
    for (const t of e.changedTouches) {
      const p = two.pts.find((q) => q.id === t.identifier);
      if (p && Math.hypot(t.clientX - p.x, t.clientY - p.y) > TAP2_MOVE) two.moved = true;
    }
  }
  function onEnd(e) {
    e.preventDefault();
    if (two) {
      if (e.touches.length === 0) {
        if (!two.moved && performance.now() - two.t < TAP2_MAX_MS) onDrop();
        two = null;
      }
      return;
    }
    if (start && e.touches.length === 0) {
      const t = e.changedTouches[0];
      const dx = t.clientX - start.x, dy = t.clientY - start.y;
      const dt = performance.now() - start.t;
      start = null;
      if (dt > SWIPE_MAX_MS || Math.hypot(dx, dy) < SWIPE_MIN) return;
      if (Math.abs(dx) > Math.abs(dy)) onLane(dx > 0 ? 1 : -1);
      else onAltitude(dy < 0 ? 1 : -1);
    }
  }
  function onCancel() { start = null; two = null; }

  const opts = { passive: false };
  surface.addEventListener("touchstart", onStart, opts);
  surface.addEventListener("touchmove", onMove, opts);
  surface.addEventListener("touchend", onEnd, opts);
  surface.addEventListener("touchcancel", onCancel, opts);
  return {
    dispose: () => {
      surface.removeEventListener("touchstart", onStart);
      surface.removeEventListener("touchmove", onMove);
      surface.removeEventListener("touchend", onEnd);
      surface.removeEventListener("touchcancel", onCancel);
    },
  };
}
