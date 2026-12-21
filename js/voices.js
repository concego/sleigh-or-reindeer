// voices.js — registro das falas gravadas do jogo.
// Gravadas e ligadas (21/12/2026): o grito da Patrulha e as crianças na
// janela, em audio/voices/. As falas do Noel (início e final alto) são
// do roteiro das cutscenes que o Anderson está escrevendo — entram
// quando ele gravar.
export const VOICE_LINES = [
  { id: "patrol", pt: "Ei, Noel!", en: "Hey, Santa!", file: "audio/voices/patrol-<lang>.wav", note: "Grito da Patrulha do Natal, com efeito de rádio / Christmas Patrol shout, radio effect" },
  { id: "window-kids", pt: "Papai Noel!", en: "It's Santa!", file: "audio/voices/window-<lang>.wav", note: "Crianças na janela quando o Noel é visto / Kids at the window when Santa is spotted" },
  { id: "start", pt: "Ho ho ho! Vamos descobrir quem voa de verdade!", en: "Ho ho ho! Let's find out who really flies!", note: "Cutscene inicial (roteiro do Anderson) / Opening cutscene (Anderson's script)" },
  { id: "ending-high", pt: "Mesmo, que fantástico! Apesar que já estava quase gostando dessa nova forma radical de entregar presentes.", en: "Really? Fantastic! Although I was almost getting used to this radical new way of delivering presents.", note: "Cutscene do final alto / High ending cutscene" },
];
