// render.js — canal visual: canvas 2D, formas flat desenhadas em código.
// Placeholder pensado (substituível por peça depois); a informação do
// jogo também vive no som e nos anúncios — nunca só na tela.
const W = 960, H = 540;
const LANE_Y = [392, 420, 448];   // faixa 0 = fundo, 2 = frente
const LANE_SCALE = [0.82, 0.95, 1.08];
const PLAYER_X = 190;
const GROUND = 470;

export function createRenderer(canvas) {
  const ctx = canvas.getContext("2d");
  canvas.width = W; canvas.height = H;
  const snow = Array.from({ length: 90 }, () => ({
    x: Math.random() * W, y: Math.random() * H, s: Math.random() * 2 + 0.6, v: Math.random() * 22 + 10,
  }));
  let flash = null; // {text, color, until}
  let shakeUntil = 0;

  function house(x, y, scale, color, isTarget, hasOpenWindow) {
    const w = 120 * scale, h = 74 * scale;
    ctx.fillStyle = color;
    ctx.fillRect(x - w / 2, y - h, w, h);
    // telhado
    ctx.fillStyle = "#7a2e22";
    ctx.beginPath();
    ctx.moveTo(x - w / 2 - 8 * scale, y - h);
    ctx.lineTo(x, y - h - 34 * scale);
    ctx.lineTo(x + w / 2 + 8 * scale, y - h);
    ctx.closePath(); ctx.fill();
    // neve no telhado
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 4 * scale;
    ctx.beginPath();
    ctx.moveTo(x - w / 2 - 6 * scale, y - h - 2 * scale);
    ctx.lineTo(x, y - h - 32 * scale);
    ctx.lineTo(x + w / 2 + 6 * scale, y - h - 2 * scale);
    ctx.stroke();
    // chaminé
    ctx.fillStyle = "#8d8d96";
    ctx.fillRect(x + w * 0.22, y - h - 40 * scale, 14 * scale, 26 * scale);
    // porta e janela acesa
    ctx.fillStyle = "#4a3220";
    ctx.fillRect(x - 10 * scale, y - 30 * scale, 20 * scale, 30 * scale);
    ctx.fillStyle = "#ffd76a";
    ctx.fillRect(x - w * 0.32, y - h + 18 * scale, 16 * scale, 16 * scale);
    if (hasOpenWindow) {
      // janela aberta: luz forte e a silhueta de quem tá olhando
      const wx = x + w * 0.28, wy = y - h + 16 * scale, ww = 18 * scale, wh = 22 * scale;
      ctx.fillStyle = "#fff3b0";
      ctx.fillRect(wx, wy, ww, wh);
      ctx.fillStyle = "#26324e";
      ctx.beginPath(); ctx.arc(wx + ww / 2, wy + wh * 0.45, 4.5 * scale, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(wx + ww / 2 - 6 * scale, wy + wh * 0.62, 12 * scale, wh * 0.38);
      ctx.strokeStyle = "#26324e"; ctx.lineWidth = 2 * scale;
      ctx.strokeRect(wx, wy, ww, wh);
    }
    if (isTarget) {
      // estrela na porta: a casa-alvo se reconhece de longe
      ctx.fillStyle = "#ffe95e";
      ctx.font = `${22 * scale}px serif`;
      ctx.textAlign = "center";
      ctx.fillText("★", x, y - 34 * scale);
    }
  }

  function reindeer(x, y, t) {
    const bob = Math.sin(t * 6) * 3;
    ctx.save(); ctx.translate(x, y + bob);
    // corpo da rena
    ctx.fillStyle = "#9a6a42";
    ctx.beginPath(); ctx.ellipse(0, 0, 34, 16, 0, 0, Math.PI * 2); ctx.fill();
    // pescoço e cabeça
    ctx.save(); ctx.translate(30, -10); ctx.rotate(-0.5);
    ctx.fillRect(-6, -14, 12, 22);
    ctx.beginPath(); ctx.ellipse(6, -16, 13, 8, 0.3, 0, Math.PI * 2); ctx.fill();
    // chifres
    ctx.strokeStyle = "#d9c49a"; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(2, -22); ctx.lineTo(-4, -36); ctx.moveTo(-1, -30); ctx.lineTo(-10, -34);
    ctx.moveTo(10, -22); ctx.lineTo(8, -38); ctx.moveTo(9, -31); ctx.lineTo(2, -38);
    ctx.stroke();
    // nariz vermelho (a rena líder, claro)
    ctx.fillStyle = "#e33"; ctx.beginPath(); ctx.arc(17, -13, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // pernas galopando
    ctx.strokeStyle = "#7d5533"; ctx.lineWidth = 5;
    const ph = Math.sin(t * 10) * 8;
    ctx.beginPath();
    ctx.moveTo(-22, 10); ctx.lineTo(-30, 22 + ph);
    ctx.moveTo(22, 10); ctx.lineTo(30, 22 - ph);
    ctx.stroke();
    // Noel montado — versão aventureira/country (pedido de Anderson, 21/12/2026):
    // botas de cowboy com espora, fivela grande, um braço na rédea e o outro
    // pra cima estilo rodeio. Sem descaracterizar: gorro, barba e vermelho ficam.
    function boot(bx, by) {
      ctx.fillStyle = "#6d4c2f";
      ctx.beginPath();
      ctx.moveTo(bx - 4, by - 8); ctx.lineTo(bx + 4, by - 8); ctx.lineTo(bx + 4, by - 1);
      ctx.lineTo(bx + 13, by + 2); ctx.lineTo(bx + 13, by + 5); ctx.lineTo(bx - 4, by + 5);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffd76a"; // espora
      ctx.beginPath(); ctx.arc(bx - 6, by + 3, 2, 0, Math.PI * 2); ctx.fill();
    }
    // pernas (calça vermelha) penduradas na rena, botas nas pontas
    ctx.strokeStyle = "#a51f26"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-5, -16); ctx.lineTo(2, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-12, -14); ctx.lineTo(-13, 2); ctx.stroke();
    boot(2, 4); boot(-13, 6);
    // barriga de Noel
    ctx.fillStyle = "#c0272d";
    ctx.beginPath(); ctx.ellipse(-4, -26, 13, 15, 0, 0, Math.PI * 2); ctx.fill();
    // cinto com fivela dourada grande
    ctx.fillStyle = "#4a3220"; ctx.fillRect(-16, -21, 24, 5);
    ctx.fillStyle = "#ffd76a"; ctx.fillRect(-7, -22, 7, 7);
    // braço pra cima, estilo rodeio
    ctx.strokeStyle = "#c0272d"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-10, -34); ctx.lineTo(-22, -52); ctx.stroke();
    ctx.fillStyle = "#f2c9a0";
    ctx.beginPath(); ctx.arc(-23, -54, 3.5, 0, Math.PI * 2); ctx.fill();
    // braço da rédea + rédea até a cabeça da rena
    ctx.strokeStyle = "#c0272d";
    ctx.beginPath(); ctx.moveTo(4, -32); ctx.lineTo(22, -22); ctx.stroke();
    ctx.fillStyle = "#f2c9a0";
    ctx.beginPath(); ctx.arc(23, -21, 3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#4a3220"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(24, -21); ctx.lineTo(38, -26); ctx.stroke();
    // cabeça, barba e gorro (o Noel continua o Noel)
    ctx.fillStyle = "#f2c9a0";
    ctx.beginPath(); ctx.arc(-2, -46, 9, 0, Math.PI * 2); ctx.fill(); // cabeça
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.ellipse(-2, -38, 8, 5, 0, 0, Math.PI * 2); ctx.fill(); // barba
    ctx.fillStyle = "#c0272d";
    ctx.beginPath(); ctx.moveTo(-11, -50); ctx.lineTo(7, -50); ctx.lineTo(-2, -64); ctx.closePath(); ctx.fill(); // gorro
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-2, -64, 4, 0, Math.PI * 2); ctx.fill();
    // saco de presentes nas costas
    ctx.fillStyle = "#2e7d32";
    ctx.beginPath(); ctx.ellipse(-22, -24, 11, 13, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function draw(g, now) {
    // céu
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#0b1035"); grad.addColorStop(0.75, "#1c2a5e"); grad.addColorStop(1, "#27356b");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
    // lua e estrelas
    ctx.fillStyle = "#f5f0d8"; ctx.beginPath(); ctx.arc(850, 70, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0b1035"; ctx.beginPath(); ctx.arc(838, 62, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 40; i++) {
      const sx = (i * 173) % W, sy = (i * 97) % 200;
      ctx.globalAlpha = 0.35 + ((i * 7) % 10) / 18;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
    // chão de neve
    ctx.fillStyle = "#dfe9f5"; ctx.fillRect(0, GROUND, W, H - GROUND);
    ctx.fillStyle = "#b9cbe4"; ctx.fillRect(0, GROUND, W, 5);

    // casas: dist 470 (longe) -> -90 (já passou); x mapeia dist.
    const sorted = [...g.rows].sort((a, b) => a.targetLane - b.targetLane);
    for (let lane = 0; lane < 3; lane++) {
      for (const r of sorted) {
        const x = PLAYER_X + r.dist * 1.55;
        if (x < -110 || x > W + 110) continue;
        const colors = ["#5b7fa6", "#a65b5b", "#5ba672"];
        // a fileira tem casa nas 3 faixas; a da faixa do jogador-alvo é a alvo
        house(x, LANE_Y[lane] + 58, LANE_SCALE[lane], colors[lane], r.targetLane === lane, r.windowLane === lane);
      }
    }

    // powerup flutuando: estrela no alto, floco de neve mágica no meio
    if (g.pickup) {
      const p = g.pickup;
      const px = PLAYER_X + p.dist * 1.55;
      const alt = p.kind === "star" ? 0.85 : 0.5;
      const py = LANE_Y[p.lane] - 96 - alt * 190;
      if (p.kind === "star") {
        ctx.fillStyle = "#ffe95e";
        ctx.font = "34px serif"; ctx.textAlign = "center";
        ctx.fillText("★", px, py + 10);
      } else {
        ctx.strokeStyle = "#bfefff"; ctx.lineWidth = 3;
        for (let a = 0; a < 3; a++) {
          const ang = (a * Math.PI) / 3 + now / 900;
          ctx.beginPath();
          ctx.moveTo(px - Math.cos(ang) * 13, py - Math.sin(ang) * 13);
          ctx.lineTo(px + Math.cos(ang) * 13, py + Math.sin(ang) * 13);
          ctx.stroke();
        }
        ctx.fillStyle = "#e8fbff";
        ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill();
      }
    }

    // helicóptero da Patrulha do Natal: desce até a altura do Noel
    if (g.heli) {
      const hx = PLAYER_X + g.heli.dist * 1.55;
      const hy = playerY({ lane: g.heli.lane, altitude: g.altitude }) - 6;
      ctx.save(); ctx.translate(hx, hy);
      ctx.fillStyle = "#3f7d4e";
      ctx.beginPath(); ctx.ellipse(0, 0, 30, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-52, -4, 26, 6); // cauda
      ctx.fillRect(-56, -14, 5, 14);
      ctx.strokeStyle = "#dfe9f5"; ctx.lineWidth = 3;
      const rot = Math.sin(now / 28) * 4;
      ctx.beginPath(); ctx.moveTo(-26, -18); ctx.lineTo(26 + rot, -18); ctx.stroke();
      ctx.fillStyle = "#ffd76a"; // presente pendurado
      ctx.fillRect(-6, 16, 12, 12);
      ctx.strokeStyle = "#999"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, 16); ctx.stroke();
      ctx.restore();
    }

    // presente caindo
    if (g.present) {
      const p = g.present;
      const k = 1 - p.fallLeft / p.fallTotal;
      const py = playerY(g) + k * k * (LANE_Y[g.lane] + 30 - playerY(g));
      ctx.fillStyle = "#d42426";
      ctx.fillRect(PLAYER_X - 9, py - 9, 18, 18);
      ctx.fillStyle = "#ffd76a";
      ctx.fillRect(PLAYER_X - 2, py - 9, 4, 18);
      ctx.fillRect(PLAYER_X - 9, py - 2, 18, 4);
    }

    // sacudida da batida
    let jx = 0, jy = 0;
    if (now < shakeUntil) { jx = (Math.random() * 2 - 1) * 7; jy = (Math.random() * 2 - 1) * 5; }
    // halo da camuflagem (neve mágica)
    if (g.camoLeft > 0) {
      ctx.fillStyle = "rgba(210, 245, 255, 0.35)";
      ctx.beginPath(); ctx.ellipse(PLAYER_X + jx, playerY(g) + jy - 12, 62, 48, 0, 0, Math.PI * 2); ctx.fill();
    }
    reindeer(PLAYER_X + jx, playerY(g) + jy, now / 1000);

    // neve caindo
    ctx.fillStyle = "rgba(255,255,255,.9)";
    for (const f of snow) {
      f.y += f.v * 0.016; f.x -= 0.6;
      if (f.y > H) { f.y = -4; f.x = Math.random() * W; }
      ctx.beginPath(); ctx.arc(f.x, f.y, f.s, 0, Math.PI * 2); ctx.fill();
    }

    // flash de resultado
    if (flash && now < flash.until) {
      ctx.fillStyle = flash.color;
      ctx.font = "bold 44px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(flash.text, W / 2, 120);
    }
  }

  function playerY(g) {
    // altitude 0 = rente aos telhados (perto da faixa), 1 = alto no céu
    const base = LANE_Y[g.lane] - 96;
    return base - g.altitude * 190;
  }

  return {
    draw,
    setFlash: (text, color, ms = 1100) => { flash = { text, color, until: performance.now() + ms }; },
    setShake: (ms = 450) => { shakeUntil = performance.now() + ms; },
  };
}
