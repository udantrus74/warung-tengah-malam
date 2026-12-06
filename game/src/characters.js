// characters.js — menggambar dua tokoh dari bentuk-bentuk kanvas.
// Keduanya dibaca dari siluetnya: Sari berjas hujan kuning dengan tas
// kurir, Pak Darma berpeci dan bercelemek memegang centong. y adalah
// garis tanah tempat kaki berpijak.

function ellipse(g, x, y, rx, ry, color) {
  g.fillStyle = color;
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
}

function limb(g, x1, y1, x2, y2, width, color) {
  g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
}

// Sari, kurir malam. opts: { walkPhase (0 diam), holdingLantern, faceLeft }
export function drawSari(g, x, y, t, opts = {}) {
  const phase = opts.walkPhase || 0;
  const bob = phase > 0 ? Math.abs(Math.sin(phase)) * 3 : Math.sin(t * 0.002) * 1.2;
  const top = y - 118 + bob;
  const dir = opts.faceLeft ? -1 : 1;

  // Kaki celana gelap, bergantian melangkah saat berjalan.
  const step = phase > 0 ? Math.sin(phase) * 11 : 0;
  limb(g, x - 2, y - 46, x - 5 + step, y - 2, 9, '#2d2a45');
  limb(g, x + 3, y - 46, x + 6 - step, y - 2, 9, '#2d2a45');
  // Sepatu.
  ellipse(g, x - 5 + step, y - 2, 8, 3.5, '#17142a');
  ellipse(g, x + 6 - step, y - 2, 8, 3.5, '#17142a');

  // Jas hujan kuning: badan melebar ke bawah seperti lonceng.
  g.fillStyle = '#f2b705';
  g.beginPath();
  g.moveTo(x - 13, top + 26);
  g.quadraticCurveTo(x - 19, top + 78, x - 21, top + 96);
  g.lineTo(x + 21, top + 96);
  g.quadraticCurveTo(x + 19, top + 78, x + 13, top + 26);
  g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,.12)';
  g.fillRect(x - 1.5, top + 30, 3, 62);

  // Tas kurir menyilang di badan.
  g.save();
  g.translate(x, top + 58); g.rotate(0.5 * dir);
  g.fillStyle = '#38618c';
  g.fillRect(-15, -11, 30, 22);
  g.fillStyle = '#2a4a6b';
  g.fillRect(-15, -11, 30, 7);
  g.restore();

  // Lengan: satu memegang lampion bila diminta.
  if (opts.holdingLantern) {
    limb(g, x + 10 * dir, top + 34, x + 26 * dir, top + 52, 8, '#f2b705');
    // Lampion menyala di tangan.
    const glow = g.createRadialGradient(x + 30 * dir, top + 66, 2, x + 30 * dir, top + 66, 30);
    glow.addColorStop(0, 'rgba(255,220,140,.85)');
    glow.addColorStop(1, 'rgba(255,180,80,0)');
    g.fillStyle = glow;
    g.beginPath(); g.arc(x + 30 * dir, top + 66, 30, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffcf6e';
    g.beginPath(); g.ellipse(x + 30 * dir, top + 66, 8, 10, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#7a4a12'; g.lineWidth = 1.6;
    g.beginPath(); g.ellipse(x + 30 * dir, top + 66, 8, 10, 0, 0, Math.PI * 2); g.stroke();
  } else {
    limb(g, x + 11 * dir, top + 34, x + 17 * dir, top + 62, 8, '#f2b705');
  }
  limb(g, x - 11 * dir, top + 34, x - 16 * dir, top + 60, 8, '#e0a404');

  // Kepala dengan tudung jas hujan.
  ellipse(g, x, top + 16, 13.5, 14, '#f2b705');
  ellipse(g, x, top + 18, 10, 10.5, '#f7cfa5');
  // Rambut hitam membingkai wajah.
  g.fillStyle = '#241a20';
  g.beginPath(); g.arc(x, top + 13, 10, Math.PI * 1.05, Math.PI * 1.95); g.fill();
  g.fillRect(x - 10.5, top + 12, 3.5, 10);
  g.fillRect(x + 7, top + 12, 3.5, 10);
  // Mata dan senyum kecil.
  ellipse(g, x - 3.6, top + 18, 1.3, 1.9, '#241a20');
  ellipse(g, x + 3.6, top + 18, 1.3, 1.9, '#241a20');
  g.strokeStyle = '#8a5a3a'; g.lineWidth = 1.4;
  g.beginPath(); g.arc(x, top + 21.5, 3.6, 0.25, Math.PI - 0.25); g.stroke();
}

// Pak Darma, penjaga warung. opts: { talking, serving }
export function drawDarma(g, x, y, t, opts = {}) {
  const sway = Math.sin(t * 0.0016) * 1.6;
  const top = y - 132 + sway;
  const gesture = opts.talking ? Math.sin(t * 0.012) * 5 : 0;

  // Badan berkemeja lengan panjang.
  g.fillStyle = '#5b7553';
  g.beginPath();
  g.moveTo(x - 24, top + 118);
  g.quadraticCurveTo(x - 26, top + 62, x - 17, top + 40);
  g.lineTo(x + 17, top + 40);
  g.quadraticCurveTo(x + 26, top + 62, x + 24, top + 118);
  g.closePath(); g.fill();
  // Celemek putih kekuningan.
  g.fillStyle = '#e9e0c8';
  g.beginPath();
  g.moveTo(x - 12, top + 52);
  g.lineTo(x + 12, top + 52);
  g.lineTo(x + 15, top + 118);
  g.lineTo(x - 15, top + 118);
  g.closePath(); g.fill();
  g.strokeStyle = '#b9ac87'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(x - 12, top + 52); g.lineTo(x + 12, top + 52); g.stroke();

  // Lengan kanan memegang centong, bergerak saat bicara.
  limb(g, x + 20, top + 48, x + 36, top + 74 + gesture, 10, '#5b7553');
  limb(g, x + 36, top + 74 + gesture, x + 40, top + 52 + gesture, 4, '#8a6d3b');
  ellipse(g, x + 41, top + 50 + gesture, 6.5, 4, '#c0c6ce');
  // Lengan kiri bertumpu.
  limb(g, x - 20, top + 48, x - 33, top + 82, 10, '#4c6546');

  if (opts.serving) {
    // Kedua tangan menyodorkan mangkuk sop yang mengepul.
    limb(g, x - 20, top + 48, x - 14, top + 84, 10, '#4c6546');
    g.fillStyle = '#31572c';
    g.beginPath(); g.ellipse(x, top + 92, 17, 8, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e07a2f';
    g.beginPath(); g.ellipse(x, top + 90, 15, 6.5, 0, 0, Math.PI * 2); g.fill();
  }

  // Kepala: kulit hangat, kumis abu-abu, peci hitam.
  ellipse(g, x, top + 26, 15, 16.5, '#c98d54');
  g.fillStyle = '#2b2320';
  g.beginPath();
  g.moveTo(x - 15.5, top + 20);
  g.quadraticCurveTo(x, top + 2, x + 15.5, top + 20);
  g.lineTo(x + 15.5, top + 13);
  g.quadraticCurveTo(x, top + 1, x - 15.5, top + 13);
  g.closePath(); g.fill();
  // Kumis dan alis abu-abu.
  g.fillStyle = '#cfc8bb';
  g.beginPath(); g.ellipse(x, top + 34.5, 8.5, 3.2, 0, 0, Math.PI * 2); g.fill();
  g.fillRect(x - 10, top + 21, 6.5, 2.2);
  g.fillRect(x + 3.5, top + 21, 6.5, 2.2);
  // Mata ramah.
  ellipse(g, x - 5.5, top + 27, 1.6, 2.1, '#241a20');
  ellipse(g, x + 5.5, top + 27, 1.6, 2.1, '#241a20');
}
