// voices.js — registro das falas gravadas do jogo.
// Gameplay (gravadas e ligadas, 21/12/2026): crianças na janela e o
// grito da Patrulha, em audio/voices/. Cutscenes (roteiro completo do
// Anderson em docs/roteiro-cutscenes.txt): a abertura em PT foi gravada
// e ligada em 22/12/2026; os finais e o inglês ele grava em seguida —
// arquivo ausente não quebra a cena, que roda só com o texto.
export const VOICE_LINES = [
  { id: "patrol", pt: "Ei, Noel!", en: "Hey, Santa!", file: "audio/voices/patrol-<lang>.b64", note: "Grito da Patrulha do Natal, com efeito de rádio / Christmas Patrol shout, radio effect" },
  { id: "window-kids", pt: "Papai Noel!", en: "It's Santa!", file: "audio/voices/window-<lang>.b64", note: "Crianças na janela quando o Noel é visto / Kids at the window when Santa is spotted" },
  { id: "op1", who: "Noel", file: "audio/voices/op1-<lang>.b64", note: "Abertura 1: o desastre do trenó / Opening 1: the broken sleigh" },
  { id: "op2", who: "Duende", file: "audio/voices/op2-<lang>.b64", note: "Abertura 2: a ideia (tom subido na edição) / Opening 2: the idea (pitch raised in editing)" },
  { id: "op3", who: "Noel", file: "audio/voices/op3-<lang>.b64", note: "Abertura 3 / Opening 3" },
  { id: "op4", who: "Duende", file: "audio/voices/op4-<lang>.b64", note: "Abertura 4: a pergunta do jogo / Opening 4: the game's question" },
  { id: "op5", who: "Noel", file: "audio/voices/op5-<lang>.b64", note: "Abertura 5: a decolagem / Opening 5: takeoff" },
  { id: "end-low", who: "Noel", file: "audio/voices/end-low-<lang>.b64", note: "Final baixo / Low ending" },
  { id: "end-mid", who: "Noel", file: "audio/voices/end-mid-<lang>.b64", note: "Final médio: assovio + fala / Mid ending: whistle + line" },
  { id: "end-high1", who: "Duende", file: "audio/voices/end-high1-<lang>.b64", note: "Final alto 1: o trenó consertado / High ending 1: the sleigh is fixed" },
  { id: "end-high2", who: "Noel", file: "audio/voices/end-high2-<lang>.b64", note: "Final alto 2: o caubói de rena / High ending 2: the reindeer cowboy" },
];
