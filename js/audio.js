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
};

export function createAudio() {
  let ctx = null;
  const buffers = {};
  const loops = {};

  async function init() {
    if (ctx) { if (ctx.state === "suspended") await ctx.resume(); return; }
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    await Promise.all(Object.entries(FILES).map(async ([name, url]) => {
      try {
        const res = await fetch(url);
        if (!res.ok) return;
        buffers[name] = await ctx.decodeAudioData(await res.arrayBuffer());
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
    src.connect(g); node.connect(ctx.destination);
    src.start();
  }

  function startLoop(name, gain = 0.5) {
    if (!ctx || !buffers[name] || loops[name]) return;
    const src = ctx.createBufferSource();
    src.buffer = buffers[name]; src.loop = true;
    const g = ctx.createGain(); g.gain.value = gain;
    src.connect(g); g.connect(ctx.destination);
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

  return { init, play, startLoop, stopLoop, stopAllLoops };
}
