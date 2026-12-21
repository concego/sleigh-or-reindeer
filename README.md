# Trenó ou Rena? / Sleigh or Reindeer?

Endless runner natalino inclusivo e bilíngue do **EuConcegoJogar**.
Inclusive bilingual Christmas endless runner by **EuConcegoJogar**.

O trenó quebrou. Pra não ficar sem Natal, o Noel resolve tirar a prova do que
voa na prática — o trenó ou as renas — e sai montado numa rena, modo yolo,
entregando os presentes no voo.

The sleigh broke down. Rather than cancel Christmas, Santa settles the
question of what actually flies — the sleigh or the reindeer — by riding a
reindeer, yolo mode, delivering presents mid-flight.

## Jogar / Play

Abra o GitHub Pages do projeto (testes direto no Pages, branch `main`):
Open the project GitHub Pages (testing happens right on Pages, `main` branch):

https://concego.github.io/sleigh-or-reindeer/

## Como jogar / How to play

- **PT:** Setas ↑/↓ controlam a altura, ←/→ trocam de faixa, Espaço lança o
  presente. Chaminé da casa anunciada: 100. Telhado: 50. Vizinho: 25.
  Nem perto: presente perdido (3 perdidos encerram a noite). 20 presentes.
  Finais por pontuação: até 749 baixa, 750–1399 média, 1400+ alta.
- **EN:** Arrow ↑/↓ control altitude, ←/→ switch lanes, Space drops a present.
  The announced house's chimney: 100. Roof: 50. Neighbor: 25. Nowhere near:
  present lost (3 lost end the night). Sack of 20. Endings by score:
  up to 749 low, 750–1399 mid, 1400+ high.

Jogar de cima = queda mais longa e mira pior. / Dropping from higher up =
a longer fall and worse aim.

## Estrutura / Structure

- `js/logic.js` — regras puras (testável sem navegador) / pure rules
- `js/i18n.js` — todas as strings PT/EN / every PT/EN string
- `js/input.js` — teclado / keyboard
- `js/input-gamepad.js` — controle (Gamepad API, mapeamento padrão) / gamepad (Gamepad API, standard mapping)
- `js/audio.js` — toca os WAVs / plays the WAV files
- `js/render.js` — visual em canvas, formas flat / canvas visuals, flat shapes
- `audio/specs/` — receitas Genny dos sons / Genny sound recipes
- `audio/` — WAVs renderizados (Genny, de Oriol Gómez Sentís) / rendered WAVs

Tema da corrida / Run theme: **Jingle Bells** (domínio público / public domain)
em arranjo country — banjo, rabeca, baixo boom-chick e sininhos.

## Problemas conhecidos / Known issues

- **PT:** Sem suporte nativo de toque no celular. Inclinação, gestos, voz
  própria (TTS) e botões na tela foram testados em 21/12/2026 e nenhum
  chegou num controle bom pra quem joga ouvindo, então o jogo é **só de
  PC** por enquanto. No celular, dá pra jogar conectando um **teclado**
  ou um **controle** (o suporte a controle usa o mapeamento padrão da
  Gamepad API e ainda não foi validado num controle de verdade).
- **EN:** No native phone touch support. Tilt, gestures, built-in voice
  (TTS) and on-screen buttons were all tested on 2026-12-21 and none made
  a good control scheme for playing by ear, so the game is **PC-only** for
  now. On a phone, you can play with a connected **keyboard** or a
  **gamepad** (gamepad support uses the standard Gamepad API mapping and
  has not been validated on real hardware yet).

## Estado / Status

Jogo completo no PC: voo e entrega, batidas na chaminé ao voar rente (com
aviso sonoro de telhado), janela aberta que vê quem passa baixo na faixa
dela, power-ups (estrela, neve mágica e o helicóptero da Patrulha do
Natal), altura em três degraus, velocidade constante e suporte a controle.
Vozes do Noel (PT/EN, gravadas pelo Anderson) entram depois.

The game is complete on PC: flight and delivery, chimney crashes when
skimming rooftops (with a roof proximity warning), open windows that spot
whoever crosses low in their lane, power-ups (star, magic snow and the
Christmas Patrol helicopter), three altitude steps, constant speed and
gamepad support. Santa's voices (PT/EN, recorded by Anderson) come later.
