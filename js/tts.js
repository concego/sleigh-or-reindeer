// tts.js — a voz do próprio jogo (speechSynthesis do navegador).
// Usada quando o jogador desliga o leitor de tela pra jogar no celular:
// quem anuncia é o jogo, no idioma escolhido, cortando a fala anterior
// (anúncio de jogo é urgente; fila atrasada atrapalha mais que ajuda).
export function createTts(getLang, getRate = () => 1.15) {
  const ok = typeof window !== "undefined" && "speechSynthesis" in window;
  let voice = null;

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

  return {
    available: () => ok,
    speak(text) {
      if (!ok || !text) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = getLang() === "pt" ? "pt-BR" : "en-US";
      if (voice) u.voice = voice;
      u.rate = Math.min(2, Math.max(0.5, getRate() || 1.15));
      window.speechSynthesis.speak(u);
    },
    stop() { if (ok) window.speechSynthesis.cancel(); },
  };
}
