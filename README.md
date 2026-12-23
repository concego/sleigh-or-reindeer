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
  Nem perto: presente perdido. 20 presentes no saco. Finais por pontuação:
  até 749 baixa, 750–1399 média, 1400+ alta.
- **EN:** Arrow ↑/↓ control altitude, ←/→ switch lanes, Space drops a present.
  The announced house's chimney: 100. Roof: 50. Neighbor: 25. Nowhere near:
  present lost. Sack of 20 presents. Endings by score: up to 749 low,
  750–1399 mid, 1400+ high.

Três contadores de falha, 3 strikes cada, e qualquer um encerra a noite
(o saco vazio também): **batidas** na chaminé voando rente, **presentes
perdidos** e **ser visto** por uma janela aberta ao cruzar baixo na faixa
dela. A altura tem três degraus: embaixo a mira é direta, mas bate e a
janela vê; no alto é seguro, mas a queda é longa e a mira dispersa.

Three failure counters, 3 strikes each, and any of them ends the night
(so does an empty sack): **crashes** into chimneys when skimming rooftops,
**lost presents** and **being seen** by an open window when crossing low in
its lane. Altitude has three steps: down low the aim is direct, but you
crash and windows spot you; up high it's safe, but the fall is long and
the aim scatters.

Power-ups: **estrela** no alto (+3 presentes), **neve mágica** no meio
(10s sem ser visto) e o **helicóptero da Patrulha do Natal**, que pode
devolver um presente perdido — a pegada é só na faixa.
Power-ups: **star** up high (+3 presents), **magic snow** in the middle
(10s unseen) and the **Christmas Patrol helicopter**, which may bring back
a lost present — catching it is lane-only.

Controle (Gamepad API, mapeamento padrão): D-pad ou analógico movem um
degrau por vez; **A** ou **X** lança o presente.
Gamepad (Gamepad API, standard mapping): D-pad or stick move one step at
a time; **A** or **X** drops the present.

### Cenas / Cutscenes

A abertura e os três finais são cenas com **vozes gravadas (PT/EN)** e
palco animado. **Enter** avança a fala; **Esc** ou o botão **Pular cena**
pula a cena. Nas **Opções**, o ajuste **Cenas** escolhe como elas passam:

The opening and the three endings are cutscenes with **recorded voices
(PT/EN)** and an animated stage. **Enter** advances a line; **Esc** or the
**Skip scene** button skips the scene. In **Options**, the **Scenes**
setting chooses how they play:

- **Com legendas / With subtitles** — o texto é a fala dos personagens /
  the text is the characters' lines.
- **Com audiodescrição / With audio description** — o texto descreve o que
  acontece no palco, pensado pra quem já está ouvindo as falas /
  the text describes what happens on stage, made for those already
  listening to the voices.
- **Desativadas / Off** — sem cenas nas corridas: direto pra corrida e pros
  resultados / no scenes during runs: straight to the race and the results.

A **Galeria**, no menu principal, exibe qualquer cena fora da corrida —
pra rever ou mostrar pra alguém — e funciona mesmo com as cenas
desativadas (aí elas passam com legendas).

The **Gallery**, on the main menu, plays any scene outside a run — to
rewatch it or show it to someone — and works even with scenes off
(they play with subtitles then).

## Estrutura / Structure

- `js/logic.js` — regras puras (testável sem navegador) / pure rules
- `js/i18n.js` — todas as strings PT/EN / every PT/EN string
- `js/input.js` — teclado / keyboard
- `js/input-gamepad.js` — controle (Gamepad API, mapeamento padrão) / gamepad (Gamepad API, standard mapping)
- `js/audio.js` — sons, música e vozes / sounds, music and voices
- `js/render.js` — visual da corrida em canvas, formas flat / race visuals on canvas, flat shapes
- `js/scenes.js` — roteiro das cenas e o tocador / cutscene script and player
- `js/scene-render.js` — palco animado das cenas / animated cutscene stage
- `js/settings.js` — opções salvas (volumes e modo das cenas) / saved options (volumes and scene mode)
- `js/voices.js` — registro das falas gravadas / recorded-lines registry
- `audio/specs/` — receitas Genny dos sons / Genny sound recipes
- `audio/` — WAVs renderizados (Genny, de Oriol Gómez Sentís) / rendered WAVs
- `audio/voices/` — vozes gravadas pelo Anderson, MP3 em base64 (`.b64`) / voices recorded by Anderson, base64 MP3 (`.b64`)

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

Jogo completo no PC: voo e entrega, batidas e janelas com 3 strikes cada,
power-ups, altura em três degraus, velocidade constante, suporte a
controle, cutscenes dubladas nos dois idiomas com modo audiodescrição,
galeria de cenas e opção de desativar as cenas. **Lançamento: 24/12/2026.**

The game is complete on PC: flight and delivery, crashes and windows at
3 strikes each, power-ups, three altitude steps, constant speed, gamepad
support, cutscenes voiced in both languages with an audio-description
mode, a scene gallery and an option to turn scenes off. **Release:
December 24, 2026.**
