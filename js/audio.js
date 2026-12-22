// audio.js — carrega os WAVs gerados pelo Genny e toca com pan por faixa.
// O jogo só distribui e reproduz WAV; nada de síntese em tempo real.
const FILES = {
  theme: "audio/theme.wav",
  wind: "audio/wind.wav",
  lane: "audio/lane.wav",
  climb: "audio/climb.wav",
  descend: "audio/descend.wav",
  limit: "audio/limit.wav",
  crash: "audio/crash.wav",
  seen: "audio/seen.wav",
  window: "audio/window.wav",
  roofwarn: "audio/roofwarn.wav",
  heli: "audio/heli.wav",
  star: "audio/star.wav",
  starGet: "audio/star-get.wav",
  snow: "audio/snow.wav",
  camo: "audio/camo.wav",
  camoEnd: "audio/camo-end.wav",
  catchSnd: "audio/catch.wav",
  drop: "audio/drop.wav",
  cue: "audio/cue.wav",
  cueNear: "audio/cue-near.wav",
  chimney: "audio/chimney.wav",
  roof: "audio/roof.wav",
  neighbor: "audio/neighbor.wav",
  lost: "audio/lost.wav",
  endLow: "audio/end-low.wav",
  endMid: "audio/end-mid.wav",
  endHigh: "audio/end-high.wav",
  // Vozes gravadas (21/12/2026): crianças na janela ao ser visto e o
  // grito da Patrulha no helicóptero — PT/EN, o main escolhe pelo idioma.
  // Os arquivos .b64 são MP3 em base64: o envio pro GitHub pelo conector
  // só aceita texto (o upload de binário pelo navegador dependia de um
  // cartão que some na tela), então a voz viaja como texto e o loader
  // decodifica antes de tocar. Os WAVs originais ficam com o Anderson.
  kidsPt: "audio/voices/window-pt.b64",
  kidsEn: "audio/voices/window-en.b64",
  patrolPt: "audio/voices/patrol-pt.b64",
  patrolEn: "audio/voices/patrol-en.b64",
};

export function createAudio() {
  let ctx = null;
  const buffers = {};
  const loops = {};
  // Barramentos de volume do menu de Opções: geral > música / sons.
  let master = null, musicBus = null, sfxBus = null;
  let vols = { master: 1, music: 0.9, sfx: 1 };

  function applyVols() {
    if (!master) return;
    master.gain.value = vols.master;
    musicBus.gain.value = vols.music;
    sfxBus.gain.value = vols.sfx;
  }
  function setVolumes(v) { vols = { ...vols, ...v }; applyVols(); }

  async function init() {
    if (ctx) { if (ctx.state === "suspended") await ctx.resume(); return; }
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.connect(ctx.destination);
    musicBus = ctx.createGain(); musicBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.connect(master);
    applyVols();
    await Promise.all(Object.entries(FILES).map(async ([name, url]) => {
      try {
        // Voz (.b64) leva ?x=2: quando a gravação é substituída no mesmo
        // endereço, o navegador não pode servir a versão velha do cache.
        const res = await fetch(url.endsWith(".b64") ? url + "?x=2" : url);
        if (!res.ok) return;
        if (url.endsWith(".b64")) {
          // Voz em base64: decodifica o texto pra bytes e aí pro áudio.
          const bin = atob((await res.text()).trim());
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          buffers[name] = await ctx.decodeAudioData(bytes.buffer);
        } else {
          buffers[name] = await ctx.decodeAudioData(await res.arrayBuffer());
        }
      } catch { /* arquivo ausente não derruba o jogo */ }
    }));
  }

  function play(name, { pan = 0, gain = 1, rate = 1 } = {}) {
    if (!ctx || !buffers[name]) return;
    const src = ctx.createBufferSource();
    src.buffer = buffers[name];
    src.playbackRate.value = rate;
    const g = ctx.createGain(); g.gain.value = gain;
    let node = g;
    if (pan !== 0 && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan));
      g.connect(p); node = p;
    }
    src.connect(g); node.connect(sfxBus || ctx.destination);
    src.start();
  }

  function startLoop(name, gain = 0.5) {
    if (!ctx || !buffers[name] || loops[name]) return;
    const src = ctx.createBufferSource();
    src.buffer = buffers[name]; src.loop = true;
    const g = ctx.createGain(); g.gain.value = gain;
    src.connect(g); g.connect(name === "theme" ? (musicBus || ctx.destination) : (sfxBus || ctx.destination));
    src.start();
    loops[name] = { src, g };
  }

  function stopLoop(name) {
    const l = loops[name];
    if (!l) return;
    try { l.src.stop(); } catch { /* já parado */ }
    delete loops[name];
  }

  function stopAllLoops() { Object.keys(loops).forEach(stopLoop); }

  return { init, play, startLoop, stopLoop, stopAllLoops, setVolumes };
}
