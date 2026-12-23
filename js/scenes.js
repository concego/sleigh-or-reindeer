// scenes.js — cutscenes do roteiro do Anderson: definição das cenas e
// o tocador. Cada fala mostra o texto (na tela e no leitor, via
// announce), toca a voz gravada se ela existir e avança quando a voz
// acaba; sem gravação, avança por tempo estimado de leitura. Enter ou
// clique avança a fala; o botão Pular (ou Esc) pula a cena inteira.
export const SCENES = {
  opening: [
    { speaker: "santa", text: "sceneOp1", desc: "descOp1", voice: "op1", fx: "crack" },
    { speaker: "elf", text: "sceneOp2", desc: "descOp2", voice: "op2", fx: "idea" },
    { speaker: "santa", text: "sceneOp3", desc: "descOp3", voice: "op3" },
    { speaker: "elf", text: "sceneOp4", desc: "descOp4", voice: "op4", fx: "lane" },
    { speaker: "santa", text: "sceneOp5", desc: "descOp5", voice: "op5" },
  ],
  low: [{ speaker: "santa", text: "sceneEndLow", desc: "descEndLow", voice: "endLow", fx: "trudge" }],
  mid: [{ speaker: "santa", text: "sceneEndMid", desc: "descEndMid", voice: "endMid" }],
  high: [
    { speaker: "elf", text: "sceneEndHigh1", desc: "descEndHigh1", voice: "endHigh1", fx: "elfrun" },
    { speaker: "santa", text: "sceneEndHigh2", desc: "descEndHigh2", voice: "endHigh2" },
  ],
};

const PAUSE_BETWEEN = 650; // respiro entre uma fala e outra (ms)

export function createScenePlayer({ section, speakerEl, textEl, skipBtn, audio, announce, getT, getLang, getMode, onLine }) {
  let generation = 0;   // token: pular/iniciar outra cena invalida a atual
  let advanceNow = null; // resolve a espera da fala atual na hora

  function waitLine(name, text) {
    return new Promise((resolve) => {
      let settled = false;
      const finish = () => { if (!settled) { settled = true; advanceNow = null; resolve(); } };
      advanceNow = finish;
      if (audio.hasLine(name)) {
        // Se a fala falhar por qualquer motivo, a cena anda do mesmo
        // jeito — nunca trava numa fala só.
        audio.playLine(name)
          .then(() => setTimeout(finish, PAUSE_BETWEEN))
          .catch(() => finish());
      } else {
        // Sem gravação: tempo de leitura estimado pelo tamanho do texto.
        const ms = Math.min(9000, Math.max(2200, text.length * 50));
        setTimeout(finish, ms);
      }
    });
  }

  function skip() { generation++; audio.stopLine(); if (advanceNow) advanceNow(); }
  skipBtn.addEventListener("click", skip);
  // Clique no resto da cena (fora do botão Pular) avança a fala atual.
  section.addEventListener("click", (e) => { if (e.target !== skipBtn && advanceNow) advanceNow(); });

  async function play(sceneName) {
    const lines = SCENES[sceneName];
    if (!lines) return;
    const gen = ++generation;
    const t = getT();
    section.hidden = false;
    skipBtn.textContent = t("skipScene");
    // Foco na SEÇÃO, não no botão Pular: com o botão focado, o Enter
    // do jogador virava clique nele e pulava a cena inteira.
    section.focus();
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (gen !== generation) break;
      // Modo audiodescrição: no lugar da fala, o texto do que acontece
      // no palco (sem nome de personagem — a descrição já diz quem age).
      const descMode = getMode && getMode() === "desc";
      const text = t(descMode ? line.desc : line.text);
      speakerEl.textContent = descMode ? "" : t(line.speaker === "elf" ? "speakerElf" : "speakerSanta");
      textEl.textContent = text;
      announce(text);
      if (onLine) onLine(sceneName, i);
      if (line.fx) audio.play(line.fx, { gain: 0.9 });
      const voiceName = line.voice + (getLang() === "pt" ? "Pt" : "En");
      await waitLine(voiceName, text);
      if (gen !== generation) break;
    }
    generation++;
    audio.stopLine();
    section.hidden = true;
  }

  // Avanço manual (Enter, chamado pelo main): encerra a espera da fala
  // atual; a próxima fala para a voz anterior ao começar (playLine).
  function advance() { if (advanceNow) advanceNow(); }

  return { play, advance, skip };
}
