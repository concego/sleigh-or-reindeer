// settings.js — preferências do jogador (menu de Opções), salvas no aparelho.
// Hoje: só os volumes. (Anúncio é sempre o leitor de tela do aparelho e os
// controles de celular são botões — decisões do Anderson em 21/12/2026,
// depois de uma tarde de testes com TTS e gestos.)
const KEY = "sor-settings";

export function loadSettings() {
  const defaults = { volMaster: 1, volMusic: 0.9, volSfx: 1 };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) || {};
    return { volMaster: saved.volMaster ?? defaults.volMaster,
             volMusic: saved.volMusic ?? defaults.volMusic,
             volSfx: saved.volSfx ?? defaults.volSfx };
  } catch { return defaults; }
}

export function saveSettings(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* sem storage, sem problema */ }
}
