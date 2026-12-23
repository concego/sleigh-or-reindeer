// settings.js — preferências do jogador (menu de Opções), salvas no aparelho.
// Volumes e o texto das cenas: legenda (a fala) ou audiodescrição (o que
// acontece no palco) — toggle do Anderson em 23/12/2026: legenda ajuda
// quem tem necessidade auditiva; quem tem deficiência visual já ouve as
// falas e pode preferir saber o que se passa na cena.
const KEY = "sor-settings";

export function loadSettings() {
  const defaults = { volMaster: 1, volMusic: 0.9, volSfx: 1, sceneMode: "subs" };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) || {};
    return { volMaster: saved.volMaster ?? defaults.volMaster,
             volMusic: saved.volMusic ?? defaults.volMusic,
             volSfx: saved.volSfx ?? defaults.volSfx,
             sceneMode: ["desc", "off"].includes(saved.sceneMode) ? saved.sceneMode : "subs" };
  } catch { return defaults; }
}

export function saveSettings(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* sem storage, sem problema */ }
}
