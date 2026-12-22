// scene-render.js — o palco animado das cutscenes: a oficina à noite,
// o trenó quebrado, Noel, Duende e a rena, desenhados em código no
// mesmo estilo flat do render.js. Quem manda no palco é o tocador de
// cenas (scenes.js): cada fala é um "beat" e a animação sai do beat +
// do tempo dentro da fala. Visual pensado como placeholder decente —
// a cena também vive na voz e no texto.
const W = 960, H = 540;
const GROUND = 470;

export function createSceneRenderer(canvas) {
  const ctx = canvas.getContext("2d");
  canvas.width = W; canvas.height = H;
  const snow = Array.from({ length: 90 }, () => ({
    x: Math.random() * W, y: Math.random() * H, s: Math.random() * 2 + 0.6, v: Math.random() * 22 + 10,
  }));
  let scene = "opening", beat = 0, lineStart = performance.now();

  function setScene(name, lineIndex) {
    scene = name; beat = lineIndex; lineStart = performance.now();
  }

  // ---------- peças do palco ----------

  function workshop() {
    // prédio da oficina ao fundo, janela quente acesa
    ctx.fillStyle = "#4a3626";
    ctx.fillRect(70, 300, 300, 170);
    ctx.fillStyle = "#5d2f24";
    ctx.beginPath();
    ctx.moveTo(50, 302); ctx.lineTo(220, 218); ctx.lineTo(390, 302); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(56, 300); ctx.lineTo(220, 222); ctx.lineTo(384, 300); ctx.stroke();
    ctx.fillStyle = "#8d8d96"; ctx.fillRect(300, 232, 22, 44); // chaminé
    ctx.fillStyle = "rgba(230,230,240,.5)"; // fumacinha
    for (let i = 0; i < 3; i++) {
      const p = ((performance.now() / 1400 + i / 3) % 1);
      ctx.beginPath(); ctx.arc(311 + p * 16, 226 - p * 34, 5 + p * 7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#ffd76a"; ctx.fillRect(112, 348, 52, 52); // janela acesa
    ctx.strokeStyle = "#33241a"; ctx.lineWidth = 4; ctx.strokeRect(112, 348, 52, 52);
    ctx.beginPath(); ctx.moveTo(138, 348); ctx.lineTo(138, 400); ctx.moveTo(112, 374); ctx.lineTo(164, 374); ctx.stroke();
    ctx.fillStyle = "#33241a"; ctx.fillRect(268, 356, 56, 114); // porta
    ctx.fillStyle = "#ffd76a"; ctx.beginPath(); ctx.arc(314, 416, 4, 0, Math.PI * 2); ctx.fill();
  }

  function sleigh(x, { broken = true, wobble = 0, fixed = false } = {}) {
    ctx.save(); ctx.translate(x, GROUND);
    if (broken) ctx.rotate(-0.13 + Math.sin(performance.now() / 90) * 0.012 * wobble);
    // patins
    ctx.strokeStyle = "#c9a227"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-58, 0); ctx.lineTo(58, 0); ctx.moveTo(58, 0); ctx.quadraticCurveTo(74, -2, 76, -16); ctx.stroke();
    if (broken) {
      // patim dianteiro solto, caído na neve à frente
      ctx.save(); ctx.translate(96, 2); ctx.rotate(0.5);
      ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(34, 0); ctx.stroke(); ctx.restore();
    } else {
      ctx.beginPath(); ctx.moveTo(-58, -14); ctx.lineTo(58, -14); ctx.moveTo(58, -14); ctx.quadraticCurveTo(74, -16, 76, -28); ctx.stroke();
    }
    // corpo
    ctx.fillStyle = "#c0272d";
    ctx.beginPath();
    ctx.moveTo(-62, -16); ctx.quadraticCurveTo(-66, -52, -34, -54);
    ctx.lineTo(38, -54); ctx.quadraticCurveTo(66, -52, 62, -16);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd76a"; ctx.fillRect(-62, -56, 124, 6); // friso dourado
    // saco de presentes dentro
    ctx.fillStyle = "#2e7d32";
    ctx.beginPath(); ctx.ellipse(-8, -62, 26, 16, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (fixed) { // brilho de "consertado!"
      const tw = 0.6 + Math.sin(performance.now() / 240) * 0.4;
      ctx.fillStyle = `rgba(255, 233, 94, ${tw})`;
      ctx.font = "26px serif"; ctx.textAlign = "center";
      ctx.fillText("✦", x + 52, GROUND - 84);
    }
  }

  function boot(bx, by, flip = 1) {
    ctx.fillStyle = "#6d4c2f";
    ctx.beginPath();
    ctx.moveTo(bx - 4 * flip, by - 9); ctx.lineTo(bx + 4 * flip, by - 9); ctx.lineTo(bx + 4 * flip, by - 2);
    ctx.lineTo(bx + 14 * flip, by + 1); ctx.lineTo(bx + 14 * flip, by + 4); ctx.lineTo(bx - 4 * flip, by + 4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd76a";
    ctx.beginPath(); ctx.arc(bx - 6 * flip, by + 2, 2.2, 0, Math.PI * 2); ctx.fill();
  }

  function santa(x, gy, o = {}) {
    // Noel em pé (versão country do jogo). o: headTilt, headDx, armUp
    // (0..1 braço de coçar a cabeça), laugh (0..1), walk (fase das pernas)
    const bob = (o.laugh || 0) * Math.sin(performance.now() / 110) * 3;
    ctx.save(); ctx.translate(x, gy + bob);
    const wp = o.walk ? Math.sin(o.walk * 9) * 7 : 0;
    // pernas e botas
    ctx.strokeStyle = "#a51f26"; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-6, -52); ctx.lineTo(-7 + wp, -6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(7, -52); ctx.lineTo(8 - wp, -6); ctx.stroke();
    boot(-7 + wp, -2, 1); boot(8 - wp, -2, 1);
    // barriga e cinto
    ctx.fillStyle = "#c0272d";
    ctx.beginPath(); ctx.ellipse(0, -78, 21, 27, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#4a3220"; ctx.fillRect(-20, -72, 40, 7);
    ctx.fillStyle = "#ffd76a"; ctx.fillRect(-5, -73, 10, 9);
    // braço esquerdo (desce normal ou sobe pra coçar a cabeça)
    ctx.strokeStyle = "#c0272d"; ctx.lineWidth = 7;
    const up = o.armUp || 0;
    ctx.beginPath(); ctx.moveTo(-16, -96);
    ctx.lineTo(-16 - 8 * (1 - up), -96 + 26 * (1 - up) - 34 * up); ctx.stroke();
    ctx.fillStyle = "#f2c9a0";
    ctx.beginPath(); ctx.arc(-24 + 14 * up, -70 - 28 * up, 4.5, 0, Math.PI * 2); ctx.fill();
    // braço direito (ri = abre um pouco)
    ctx.beginPath(); ctx.moveTo(16, -96); ctx.lineTo(26 + (o.laugh || 0) * 8, -72 - (o.laugh || 0) * 10); ctx.stroke();
    ctx.fillStyle = "#f2c9a0";
    ctx.beginPath(); ctx.arc(28 + (o.laugh || 0) * 8, -70 - (o.laugh || 0) * 10, 4.5, 0, Math.PI * 2); ctx.fill();
    // cabeça, barba, gorro
    const hx = (o.headDx || 0), tilt = (o.headTilt || 0);
    ctx.save(); ctx.translate(hx, tilt * 4); ctx.rotate(tilt * 0.16);
    ctx.fillStyle = "#f2c9a0";
    ctx.beginPath(); ctx.arc(0, -122, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.ellipse(0, -110, 12, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c0272d";
    ctx.beginPath(); ctx.moveTo(-14, -130); ctx.lineTo(14, -130); ctx.lineTo(0, -152); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(0, -152, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  function santaMounted(x, y, o = {}) {
    // Noel MONTADO na rena (decolagem, ponte e pouso): sentado, pernas
    // penduradas com as botas country, um braço na rédea e o outro pra
    // cima estilo rodeio — a mesma leitura do Noel da corrida.
    ctx.save(); ctx.translate(x, y);
    ctx.strokeStyle = "#a51f26"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-5, 8); ctx.lineTo(2, 24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-12, 10); ctx.lineTo(-13, 26); ctx.stroke();
    boot(2, 28, 1); boot(-13, 30, 1);
    ctx.fillStyle = "#c0272d";
    ctx.beginPath(); ctx.ellipse(-4, -2, 13, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#4a3220"; ctx.fillRect(-16, 3, 24, 5);
    ctx.fillStyle = "#ffd76a"; ctx.fillRect(-7, 2, 7, 7);
    ctx.strokeStyle = "#c0272d"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-10, -10); ctx.lineTo(-22, -28); ctx.stroke();
    ctx.fillStyle = "#f2c9a0";
    ctx.beginPath(); ctx.arc(-23, -30, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(4, -8); ctx.lineTo(22, 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(23, 3, 3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#4a3220"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(24, 3); ctx.lineTo(38, -2); ctx.stroke();
    ctx.fillStyle = "#f2c9a0";
    ctx.beginPath(); ctx.arc(-2, -22, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.ellipse(-2, -14, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c0272d";
    ctx.beginPath(); ctx.moveTo(-11, -26); ctx.lineTo(7, -26); ctx.lineTo(-2, -40); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-2, -40, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2e7d32";
    ctx.beginPath(); ctx.ellipse(-22, 0, 11, 13, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function elf(x, gy, o = {}) {
    // Duende: ~60% da altura do Noel, verde, gorro pontudo com sino.
    // o: hop (px), point (0..1), wave (0..1), run (fase das pernas)
    ctx.save(); ctx.translate(x, gy - (o.hop || 0));
    const rp = o.run ? Math.sin(o.run * 16) * 5 : 0;
    ctx.strokeStyle = "#1e6b34"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-4, -34); ctx.lineTo(-5 + rp, -4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(5, -34); ctx.lineTo(6 - rp, -4); ctx.stroke();
    ctx.fillStyle = "#4a3220";
    ctx.fillRect(-9 + rp, -5, 9, 4); ctx.fillRect(2 - rp, -5, 9, 4);
    // túnica
    ctx.fillStyle = "#2e9e4f";
    ctx.beginPath(); ctx.moveTo(-13, -30); ctx.lineTo(0, -66); ctx.lineTo(13, -30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd76a"; ctx.fillRect(-9, -36, 18, 4);
    // braço esquerdo
    ctx.strokeStyle = "#2e9e4f"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-8, -58); ctx.lineTo(-16, -38); ctx.stroke();
    // braço direito: aponta (point), acena (wave) ou desce
    const px = o.point || 0, wv = o.wave ? Math.sin(performance.now() / 130) * 6 : 0;
    ctx.beginPath(); ctx.moveTo(8, -58);
    if (px > 0.5) { ctx.lineTo(30, -56); }
    else if (o.wave) { ctx.lineTo(18, -78 + wv); }
    else { ctx.lineTo(15, -40); }
    ctx.stroke();
    ctx.fillStyle = "#f2c9a0";
    const hx2 = px > 0.5 ? 32 : o.wave ? 19 : 16, hy2 = px > 0.5 ? -56 : o.wave ? -80 + wv : -38;
    ctx.beginPath(); ctx.arc(hx2, hy2, 3.6, 0, Math.PI * 2); ctx.fill();
    // cabeça e gorro pontudo
    ctx.fillStyle = "#f2c9a0";
    ctx.beginPath(); ctx.arc(0, -74, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2e9e4f";
    ctx.beginPath(); ctx.moveTo(-10, -80); ctx.lineTo(10, -80); ctx.lineTo(14, -102); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd76a"; ctx.beginPath(); ctx.arc(14, -102, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (o.sparkle) { // brilho da ideia sobre a cabeça
      const tw = 0.55 + Math.sin(performance.now() / 150) * 0.45;
      ctx.fillStyle = `rgba(255, 233, 94, ${tw})`;
      ctx.font = "30px serif"; ctx.textAlign = "center";
      ctx.fillText("✦", x, gy - (o.hop || 0) - 116);
    }
  }

  function reindeer(x, gy, o = {}) {
    // Rena em pé (ou voando, com o Noel montado, na decolagem/pouso).
    // o: headUp (0..1), gallop (fase), flyY (deslocamento vertical)
    ctx.save(); ctx.translate(x, gy - (o.flyY || 0));
    const headUp = o.headUp ?? 1;
    ctx.fillStyle = "#9a6a42";
    ctx.beginPath(); ctx.ellipse(0, -52, 40, 19, 0, 0, Math.PI * 2); ctx.fill(); // corpo
    // pernas
    ctx.strokeStyle = "#7d5533"; ctx.lineWidth = 6;
    const g = o.gallop ? Math.sin(o.gallop * 10) * 10 : 0;
    ctx.beginPath();
    ctx.moveTo(-26, -38); ctx.lineTo(-30, -2 - (o.gallop ? Math.abs(g) : 0));
    ctx.moveTo(26, -38); ctx.lineTo(31, -2 - (o.gallop ? Math.abs(g) : 0));
    ctx.moveTo(-16, -38); ctx.lineTo(-14, -2);
    ctx.moveTo(16, -38); ctx.lineTo(14, -2);
    ctx.stroke();
    // pescoço e cabeça: headUp 0 = pastando, 1 = alerta
    const hy = -84 + (1 - headUp) * 26, hx = 44 + (1 - headUp) * 8;
    ctx.save(); ctx.translate(34, -62); ctx.rotate(-0.5 + (1 - headUp) * 0.55);
    ctx.fillRect(-7, -16, 14, 26);
    ctx.beginPath(); ctx.ellipse(7, -18, 15, 9, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#d9c49a"; ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(2, -25); ctx.lineTo(-5, -42); ctx.moveTo(-2, -34); ctx.lineTo(-12, -39);
    ctx.moveTo(12, -25); ctx.lineTo(10, -44); ctx.moveTo(11, -35); ctx.lineTo(3, -44);
    ctx.stroke();
    ctx.fillStyle = "#e33"; ctx.beginPath(); ctx.arc(20, -15, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // arreio com sinos
    ctx.strokeStyle = "#c0272d"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-38, -58); ctx.lineTo(30, -66); ctx.stroke();
    ctx.fillStyle = "#ffd76a";
    for (let i = 0; i < 4; i++) {
      const j = o.bellShake ? Math.sin(performance.now() / 60 + i * 2) * 1.6 : 0;
      ctx.beginPath(); ctx.arc(-28 + i * 18, -57 + j, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    return { headX: x + hx, headY: gy - (o.flyY || 0) + hy };
  }

  function notes(x, y, t) {
    // notinhas do assovio (final médio)
    ctx.fillStyle = "#bfefff"; ctx.font = "24px serif"; ctx.textAlign = "center";
    for (let i = 0; i < 3; i++) {
      const p = ((t / 1.1 + i / 3) % 1);
      ctx.globalAlpha = 1 - p;
      ctx.fillText("♪", x + 18 + p * 26, y - p * 44);
    }
    ctx.globalAlpha = 1;
  }

  // ---------- direção de cena ----------

  function draw(now) {
    const t = (now - lineStart) / 1000;
    // céu, lua, estrelas
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#0b1035"); grad.addColorStop(0.75, "#1c2a5e"); grad.addColorStop(1, "#27356b");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#f5f0d8"; ctx.beginPath(); ctx.arc(850, 70, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0b1035"; ctx.beginPath(); ctx.arc(838, 62, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 40; i++) {
      const sx = (i * 173) % W, sy = (i * 97) % 200;
      ctx.globalAlpha = 0.35 + ((i * 7) % 10) / 18;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
    workshop();
    ctx.fillStyle = "#dfe9f5"; ctx.fillRect(0, GROUND, W, H - GROUND);
    ctx.fillStyle = "#b9cbe4"; ctx.fillRect(0, GROUND, W, 5);

    if (scene === "opening") drawOpening(t);
    else if (scene === "low") drawLow(t);
    else if (scene === "mid") drawMid(t);
    else if (scene === "high") drawHigh(t);

    // neve caindo
    ctx.fillStyle = "rgba(255,255,255,.9)";
    for (const f of snow) {
      f.y += f.v * 0.016; f.x -= 0.6;
      if (f.y > H) { f.y = -4; f.x = Math.random() * W; }
      ctx.beginPath(); ctx.arc(f.x, f.y, f.s, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawOpening(t) {
    const wobble = beat === 0 ? Math.max(0, 1 - t / 0.9) : 0;
    sleigh(585, { broken: true, wobble });
    if (beat === 0 && t > 0.45 && t < 0.75) {
      // a pecinha que cai do trenó
      const p = (t - 0.45) / 0.3;
      ctx.fillStyle = "#8d8d96";
      ctx.fillRect(648, GROUND - 40 + p * p * 38, 9, 6);
    }
    // rena esperando, cabeça baixa até a fala 4; na fala 5 decola junto
    const headUp = beat < 3 ? 0.15 : beat === 3 ? Math.min(1, 0.15 + t * 0.9) : 1;
    const takingOff = beat === 4 && t >= 3.9;
    const dt = takingOff ? t - 3.9 : 0;
    reindeer(745 + dt * 260, GROUND, {
      headUp, gallop: takingOff ? t : 0, flyY: dt * dt * 130,
      bellShake: beat === 3 && headUp < 1,
    });
    // Duende
    const hop = beat === 1 ? Math.abs(Math.sin(t * 7)) * 11 * Math.max(0, 1 - t / 2.2) : 0;
    elf(408, GROUND, { hop, point: beat === 3 ? 1 : 0, sparkle: beat === 1 });
    // Noel
    if (beat < 4) {
      santa(492, GROUND, {
        headTilt: beat === 0 ? 0.8 : 0,
        armUp: beat === 0 ? Math.min(1, t * 3) : 0,
        headDx: beat >= 2 ? -5 : 0,
      });
    } else if (t < 1.4) {
      santa(492, GROUND, { laugh: 1, headDx: -3 });
    } else if (t < 3.2) {
      const p = (t - 1.4) / 1.8;
      santa(492 + p * 178, GROUND, { walk: t });
    } else if (t < 3.9) {
      // montado na rena, pronto pra decolar
      santaMounted(712, GROUND - 100, {});
    } else {
      const dt = t - 3.9;
      santaMounted(745 + dt * 260 - 33, GROUND - 100 - dt * dt * 130, {});
    }
  }

  function drawLow(t) {
    sleigh(585, { broken: true });
    reindeer(790, GROUND, { headUp: 0.1 });
    const x = Math.max(668, 1010 - t * 42);
    santa(x, GROUND, { headTilt: 0.9, walk: x > 670 ? t * 0.55 : 0 });
    // a ferramenta na mão (retângulo cinza junto à mão direita)
    ctx.fillStyle = "#9aa3ad";
    ctx.fillRect(x + 24, GROUND - 66, 16, 6);
  }

  function drawMid(t) {
    sleigh(585, { broken: true });
    reindeer(790, GROUND, { headUp: 0.4 });
    const x = Math.max(640, 1010 - t * 55);
    santa(x, GROUND, { walk: x > 642 ? t * 0.8 : 0 });
    if (x <= 642) notes(x, GROUND - 128, t);
  }

  function drawHigh(t) {
    sleigh(585, { broken: false, fixed: true });
    if (beat === 0) {
      const x = Math.min(408, -50 + t * 300);
      elf(x, GROUND, { run: t, wave: x >= 400 ? 1 : 0, hop: x >= 400 ? Math.abs(Math.sin(t * 8)) * 6 : 0 });
      reindeer(790, GROUND, { headUp: 0.6 });
    } else {
      elf(408, GROUND, { wave: 1, hop: Math.abs(Math.sin(t * 8)) * 6 });
      const p = Math.min(1, t / 2.3);
      const rx = 1150 - p * 405, fy = (1 - p) * (1 - p) * 300;
      reindeer(rx, GROUND, { headUp: 1, gallop: p < 1 ? t : 0, flyY: fy });
      if (p < 1) santaMounted(rx - 33, GROUND - 100 - fy, {});
      else santa(rx - 33, GROUND, { laugh: 1 });
    }
  }

  // ---------- transição cena -> corrida ----------
  // O mundo começa a rolar por baixo (casas passando, acelerando até a
  // velocidade da corrida) e o Noel entra voando pela esquerda até
  // estabilizar na posição/altura em que a corrida começa: sem corte.
  function bridgeHouse(x) {
    const y = GROUND + 58;
    ctx.fillStyle = "#5b7fa6";
    ctx.fillRect(x - 60, y - 74, 120, 74);
    ctx.fillStyle = "#7a2e22";
    ctx.beginPath();
    ctx.moveTo(x - 68, y - 74); ctx.lineTo(x, y - 108); ctx.lineTo(x + 68, y - 74);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#8d8d96"; ctx.fillRect(x + 26, y - 114, 14, 26);
    ctx.fillStyle = "#ffd76a"; ctx.fillRect(x - 38, y - 56, 16, 16);
    ctx.fillStyle = "#4a3220"; ctx.fillRect(x - 10, y - 30, 20, 30);
  }

  function drawBridge(p, now, t) {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#0b1035"); grad.addColorStop(0.75, "#1c2a5e"); grad.addColorStop(1, "#27356b");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#f5f0d8"; ctx.beginPath(); ctx.arc(850, 70, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0b1035"; ctx.beginPath(); ctx.arc(838, 62, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#dfe9f5"; ctx.fillRect(0, GROUND, W, H - GROUND);
    ctx.fillStyle = "#b9cbe4"; ctx.fillRect(0, GROUND, W, 5);
    // casas rolando: 60 -> 232 px/s (a velocidade da corrida no corte)
    const dist = 60 * t + 39 * t * t;
    for (let i = 0; i < 6; i++) {
      const x = 420 + i * 300 - dist;
      if (x > -110 && x < W + 110) bridgeHouse(x);
    }
    // Noel entra pela esquerda e estabiliza (ease-out) na marca da corrida
    const e = 1 - Math.pow(1 - p, 3);
    const rx = -140 + e * 330;
    const gy = 252 + e * 48 + Math.sin(t * 6) * 3;
    reindeer(rx, gy, { headUp: 1, gallop: t * 1.6 });
    santaMounted(rx - 33, gy - 100, {});
    ctx.fillStyle = "rgba(255,255,255,.9)";
    for (const f of snow) {
      f.y += f.v * 0.016; f.x -= 0.6;
      if (f.y > H) { f.y = -4; f.x = Math.random() * W; }
      ctx.beginPath(); ctx.arc(f.x, f.y, f.s, 0, Math.PI * 2); ctx.fill();
    }
  }

  function playBridge(durMs = 2200) {
    return new Promise((resolve) => {
      const t0 = performance.now();
      const step = (now) => {
        const t = (now - t0) / 1000, T = durMs / 1000;
        drawBridge(Math.min(1, t / T), now, t);
        if (t < T) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });
  }

  return { setScene, draw, playBridge };
}
