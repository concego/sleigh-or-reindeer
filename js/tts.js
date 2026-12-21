// tts.js — a voz do próprio jogo (speechSynthesis do navegador).
// Usada quando o jogador desliga o leitor de tela pra jogar no celular:
// quem anuncia é o jogo, no idioma escolhido.
// Fila de 1: se um anúncio chega enquanto outro está falando, ele espera
// na fila (só o mais recente) em vez de cortar a fala no meio da palavra —
// a 1ª versão cancelava a cada anúncio e as falas saíam truncadas quando
// os eventos vinham em rajada (teste real do Anderson, 21/12/2026).
export function createTts(getLang, getRate = () => 1.15) {
  const ok = typeof window !== "undefined" && "speechSynthesis" in window;
  let voice = null;
  let speaking = false;
  let pending = null;

  function pickVoice() {
    if (!ok) return;
    const want = getLang() === "pt" ? "pt" : "en";
    const vs = window.speechSynthesis.getVoices();
    voice = vs.find((v) => v.lang && v.lang.toLowerCase().startsWith(want)) || null;
  }
  if (ok) {
    pickVoice();
    window.speechSynthesis.onvoiceschanged = pickVoice;
  }

  function say(text) {
    speaking = true;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = getLang() === "pt" ? "pt-BR" : "en-US";
    if (voice) u.voice = voice;
    u.rate = Math.min(2, Math.max(0.5, getRate() || 1.15));
    const done = () => {
      speaking = false;
      if (pending) { const p = pending; pending = null; say(p); }
    };
    u.onend = done;
    u.onerror = done;
    window.speechSynthesis.speak(u);
  }

  return {
    available: () => ok,
    speak(text) {
      if (!ok || !text) return;
      if (speaking) { pending = text; return; }
      say(text);
    },
    stop() {
      pending = null;
      speaking = false;
      if (ok) window.speechSynthesis.cancel();
    },
  };
}
