// settings.js — preferências do jogador (menu de Opções), salvas no aparelho.
// announce nasce null: a detecção semeia o padrão na primeira corrida e a
// pessoa pode trocar nas Opções — detecção não manda pra sempre
// (regra do Anderson, herdada do Retrievers).
const KEY = "sor-settings";

export function loadSettings() {
  const defaults = { volMaster: 1, volMusic: 0.9, volSfx: 1, announce: null, ttsRate: 1.15 };
  try {
    return { ...defaults, ...(JSON.parse(localStorage.getItem(KEY)) || {}) };
  } catch { return defaults; }
}

export function saveSettings(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* sem storage, sem problema */ }
}
