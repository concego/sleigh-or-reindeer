// i18n.js — todas as strings do jogo, PT/EN. Nenhum texto de interface
// ou anúncio vive fora deste módulo.
export const STRINGS = {
  pt: {
    title: "Trenó ou Rena?",
    subtitle: "Sleigh or Reindeer?",
    tagline: "O trenó quebrou. O Noel montou numa rena e foi entregar os presentes voando.",
    start: "Começar jogo",
    howTitle: "Como jogar",
    howBody: "A altura tem três degraus — baixo, médio e alto: seta pra cima sobe um degrau, pra baixo desce um, e a rena para no degrau. Subir e descer têm som próprio, e um baque marca o degrau do topo e o de baixo. Quanto mais alto, mais longa a queda do presente e pior a mira. Setas para os lados trocam de faixa, com som que vai pro lado da faixa nova. Espaço lança o presente. Acerte a chaminé da casa anunciada: 100 pontos. Telhado: 50. Casa do vizinho: 25. Nem perto: perde o presente — 3 perdidos e a noite acaba. São 20 presentes; acabaram os presentes, acabou a noite. Cuidado: voar rente ao telhado bate na chaminé (3 batidas acabam a noite), e casa com janela aberta — você ouve o murmúrio lá de dentro — te vê se você passar baixo na faixa dela (3 vezes visto, acabou). No celular: os controles são botões na tela — Esquerda, Direita, Subir, Descer e o botão grande de lançar o presente — e os anúncios saem pelo leitor de tela, então jogue com ele ligado, navegando pelos botões. Power-ups: a estrela voa alto e vale 3 presentes; a neve mágica voa no meio e te deixa camuflado por 10 segundos; e se um presente se perder, a Patrulha do Natal às vezes tenta devolver de helicóptero — esteja na faixa dele quando ele gritar “Ei Noel!”.",
    score: "Pontos",
    sack: "Presentes",
    lost: "Perdidos",
    altitude: "Altura",
    crashes: "Batidas",
    seenLabel: "Visto",
    crashMsg: "Bateu na chaminé! Batidas: {n} de 3.",
    seenMsg: "Olha, Papai Noel! Viram você. Visto: {n} de 3.",
    nightOverCrashes: "Três batidas. A rena precisa descansar — o Noel volta pra casa.",
    nightOverSeen: "Viram o Noel três vezes. Antes que vire notícia, ele volta pra casa.",
    camoLabel: "Camuflagem",
    heliShout: "Ei Noel!",
    heliCaught: "A Patrulha devolveu o presente! Perdidos: {n} de 3.",
    heliMissed: "O presente caiu do helicóptero e se perdeu de vez.",
    starMsg: "Estrela! Mais 3 presentes.",
    snowMsg: "Neve mágica! Você está camuflado.",
    camoEndMsg: "A neve mágica acabou.",
    optionsBtn: "Opções",
    optionsTitle: "Opções",
    volMaster: "Volume geral",
    volMusic: "Música",
    volSfx: "Sons do jogo",
    optionsBack: "Voltar",
    btnLeft: "Esquerda", btnRight: "Direita", btnUp: "Subir", btnDown: "Descer",
    btnDrop: "Lançar presente",
    houseLeft: "Casa à esquerda",
    houseCenter: "Casa no centro",
    houseRight: "Casa à direita",
    chimney: "Chaminé! 100 pontos.",
    roof: "Telhado. 50 pontos.",
    neighbor: "Casa do vizinho! 25 pontos — amanhã tem confusão.",
    lostPresent: "Presente perdido!",
    lostCount: "Perdidos: {n} de 3.",
    nightOverSack: "Acabaram os presentes. Fim da noite!",
    nightOverLost: "Três presentes perdidos. O Noel volta pra casa mais cedo.",
    finalScore: "Pontuação final: {n}",
    endingLow: "O Noel volta desanimado e decide ajudar os duendes com os reparos do trenó. Melhor atrasar do que não ter.",
    endingMid: "O Noel volta feliz, assoviando uma cantiga: assim funciona, mas não é muito confortável.",
    endingHigh: "O trenó está pronto! E o Noel solta: “Mesmo, que fantástico! Apesar que já estava quase gostando dessa nova forma radical de entregar presentes.”",
    playAgain: "Jogar de novo",
    backMenu: "Voltar ao menu",
    langName: "Português",
    paused: "Pausado",
  },
  en: {
    title: "Sleigh or Reindeer?",
    subtitle: "Trenó ou Rena?",
    tagline: "The sleigh broke down. Santa hopped on a reindeer and took off delivering presents.",
    start: "Start game",
    howTitle: "How to play",
    howBody: "Altitude has three steps — low, middle and high: arrow up climbs one step, arrow down drops one, and the reindeer stops at the step. Climbing and descending have their own sounds, and a thud marks the top and bottom steps. The higher you are, the longer the present falls and the worse the aim. Arrow left and right switch lanes, with the sound panning to the new lane's side. Space drops a present. Hit the announced house's chimney: 100 points. Roof: 50. The neighbor's house: 25. Nowhere near: the present is lost — 3 lost and the night is over. There are 20 presents; when the presents run out, the night is over. Careful: skimming the rooftops hits the chimney (3 crashes end the night), and a house with an open window — you can hear the murmur from inside — spots you if you cross it low in its lane (seen 3 times, night over). On a phone: the controls are on-screen buttons — Left, Right, Up, Down and the big drop-present button — and announcements come through the screen reader, so play with it on, navigating the buttons. Power-ups: the star flies high and is worth 3 presents; the magic snow flies mid-height and camouflages you for 10 seconds; and when a present is lost, the Christmas Patrol sometimes tries to bring it back by helicopter — be in its lane when it shouts “Hey Santa!”.",
    score: "Score",
    sack: "Sack",
    lost: "Lost",
    altitude: "Altitude",
    crashes: "Crashes",
    seenLabel: "Seen",
    crashMsg: "Hit the chimney! Crashes: {n} of 3.",
    seenMsg: "Look, it's Santa! You were seen. Seen: {n} of 3.",
    nightOverCrashes: "Three crashes. The reindeer needs a rest — Santa heads home.",
    nightOverSeen: "Santa was seen three times. Before it makes the news, he heads home.",
    camoLabel: "Camouflage",
    heliShout: "Hey Santa!",
    heliCaught: "The Patrol brought the present back! Lost: {n} of 3.",
    heliMissed: "The present fell from the helicopter and was lost for good.",
    starMsg: "Star! 3 more presents.",
    snowMsg: "Magic snow! You are camouflaged.",
    camoEndMsg: "The magic snow wore off.",
    optionsBtn: "Options",
    optionsTitle: "Options",
    volMaster: "Master volume",
    volMusic: "Music",
    volSfx: "Game sounds",
    optionsBack: "Back",
    btnLeft: "Left", btnRight: "Right", btnUp: "Up", btnDown: "Down",
    btnDrop: "Drop present",
    houseLeft: "House on the left",
    houseCenter: "House in the center",
    houseRight: "House on the right",
    chimney: "Chimney! 100 points.",
    roof: "Roof. 50 points.",
    neighbor: "The neighbor's house! 25 points — tomorrow there will be confusion.",
    lostPresent: "Present lost!",
    lostCount: "Lost: {n} of 3.",
    nightOverSack: "The sack is empty. The night is over!",
    nightOverLost: "Three presents lost. Santa heads home early.",
    finalScore: "Final score: {n}",
    endingLow: "Santa comes home downcast and decides to help the elves repair the sleigh. Better late than never.",
    endingMid: "Santa comes home happy, whistling a tune: it works, but it is not very comfortable.",
    endingHigh: "The sleigh is ready! And Santa says: “Really? Fantastic! Although I was almost getting used to this radical new way of delivering presents.”",
    playAgain: "Play again",
    backMenu: "Back to menu",
    langName: "English",
    paused: "Paused",
  },
};

export function detectLang() {
  const saved = (() => { try { return localStorage.getItem("sor-lang"); } catch { return null; } })();
  if (saved && STRINGS[saved]) return saved;
  return (navigator.language || "pt").toLowerCase().startsWith("en") ? "en" : "pt";
}

export function saveLang(lang) {
  try { localStorage.setItem("sor-lang", lang); } catch { /* sem persistência, sem problema */ }
}

export function makeT(lang) {
  const dict = STRINGS[lang] || STRINGS.pt;
  return (key, vars) => {
    let s = dict[key] || key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
    return s;
  };
}
