// scene.js — menggambar adegan warung dan tahu letak setiap hotspot.
// Satu adegan lukisan: warung kayu di pasar malam, lampu gantung hangat,
// hujan di latar, panci mengepul, dan sudut gelap tempat karung beras.
// Urutan gambar penting: Pak Darma digambar sebelum meja depan warung
// supaya badannya tertutup meja, seperti orang berdiri di baliknya.

import { drawDarma } from './characters.js';

export const SCENE_W = 960;
export const SCENE_H = 540;
export const GROUND_Y = 470;

// standX/standY: titik pijak Sari saat memakai hotspot itu.
export const HOTSPOTS = [
  { id: 'darma', name: 'Pak Darma', rect: { x: 282, y: 178, w: 100, h: 158 }, standX: 332, standY: 472 },
  { id: 'panci', name: 'Panci sop', rect: { x: 516, y: 218, w: 100, h: 88 }, standX: 566, standY: 472 },
  { id: 'kotak', name: 'Kotak kayu', rect: { x: 424, y: 146, w: 92, h: 62 }, standX: 470, standY: 472 },
  { id: 'keranjang', name: 'Sudut gelap', rect: { x: 738, y: 346, w: 198, h: 134 }, standX: 838, standY: 488 },
];

export function hotspotAt(x, y) {
  for (const h of HOTSPOTS) {
    const r = h.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return h;
  }
  return null;
}

function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function drawSkyAndRain(g, t) {
  const sky = g.createLinearGradient(0, 0, 0, 360);
  sky.addColorStop(0, '#141033');
  sky.addColorStop(0.7, '#1d1850');
  sky.addColorStop(1, '#2a2160');
  g.fillStyle = sky;
  g.fillRect(0, 0, SCENE_W, 360);
  // Bulan sabit dan cahaya lampu pasar yang jauh.
  g.fillStyle = '#e8e4c8';
  g.beginPath(); g.arc(872, 58, 17, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#1d1850';
  g.beginPath(); g.arc(882, 50, 15, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 9; i++) {
    const bx = 40 + i * 108 + (i % 3) * 17;
    const by = 250 + (i % 4) * 22;
    const glow = g.createRadialGradient(bx, by, 1, bx, by, 26);
    glow.addColorStop(0, 'rgba(255,170,80,.20)');
    glow.addColorStop(1, 'rgba(255,170,80,0)');
    g.fillStyle = glow;
    g.beginPath(); g.arc(bx, by, 26, 0, Math.PI * 2); g.fill();
  }
  // Hujan: garis miring yang jatuh terus, posisinya fungsi waktu.
  g.strokeStyle = 'rgba(170,190,255,.34)';
  g.lineWidth = 1.4;
  g.beginPath();
  for (let i = 0; i < 80; i++) {
    const x = (i * 131) % (SCENE_W + 60) - 30;
    const y = ((i * 89 + t * 0.45) % 560) - 20;
    g.moveTo(x, y);
    g.lineTo(x - 5, y + 15);
  }
  g.stroke();
}

function drawGround(g, t, soupDone) {
  const ground = g.createLinearGradient(0, 330, 0, SCENE_H);
  ground.addColorStop(0, '#241c38');
  ground.addColorStop(1, '#171126');
  g.fillStyle = ground;
  g.fillRect(0, 330, SCENE_W, SCENE_H - 330);
  // Genangan memantulkan cahaya lampu.
  for (const [px, pw] of [[150, 150], [430, 190], [700, 130]]) {
    const shimmer = 0.10 + Math.sin(t * 0.003 + px) * 0.03;
    g.fillStyle = `rgba(255,180,90,${shimmer})`;
    g.beginPath(); g.ellipse(px, 500, pw / 2, 9, 0, 0, Math.PI * 2); g.fill();
  }
  if (soupDone) {
    g.fillStyle = 'rgba(255,190,90,.05)';
    g.fillRect(0, 330, SCENE_W, SCENE_H - 330);
  }
}

function drawStallBack(g, t) {
  // Dinding belakang warung.
  g.fillStyle = '#4a3220';
  g.fillRect(96, 148, 548, 190);
  g.fillStyle = 'rgba(0,0,0,.18)';
  for (let x = 120; x < 640; x += 44) g.fillRect(x, 148, 3, 190);
  // Rak dengan toples dan botol.
  g.fillStyle = '#6b4a2a';
  g.fillRect(118, 196, 190, 10);
  const jars = [[132, '#c94f30'], [168, '#d9a441'], [204, '#7fb069'], [240, '#c94f30'], [272, '#8e6cc8']];
  for (const [jx, color] of jars) {
    g.fillStyle = color;
    rr(g, jx, 168, 24, 28, 4); g.fill();
    g.fillStyle = 'rgba(255,255,255,.25)';
    g.fillRect(jx + 4, 172, 5, 20);
    g.fillStyle = '#3a2a18';
    g.fillRect(jx + 3, 162, 18, 6);
  }
  // Papan menu tulisan kapur.
  g.fillStyle = '#22392e';
  rr(g, 128, 224, 118, 88, 5); g.fill();
  g.strokeStyle = '#8a6d3b'; g.lineWidth = 3; rr(g, 128, 224, 118, 88, 5); g.stroke();
  g.fillStyle = '#e8e4c8';
  g.font = 'bold 15px Georgia';
  g.fillText('MENU MALAM', 142, 248);
  g.font = '13px Georgia';
  g.fillText('Sop Tengah Malam', 142, 272);
  g.fillText('Teh Jahe ....... 5', 142, 292);
  g.fillText('Gorengan ....... 3', 142, 310 - 2);
  // Tirai kain di sisi kiri.
  g.fillStyle = '#7a2e35';
  g.beginPath();
  g.moveTo(96, 148); g.lineTo(140, 148);
  g.quadraticCurveTo(128, 250, 142, 338);
  g.lineTo(96, 338); g.closePath(); g.fill();
}

function drawWoodenBox(g, flags) {
  // Kotak kayu di rak kanan: terkunci sampai Pak Darma membukanya.
  const x = 424, y = 152, w = 92, h = 50;
  g.fillStyle = flags.boxOpen ? '#8a6134' : '#77522a';
  rr(g, x, y, w, h, 4); g.fill();
  g.strokeStyle = '#4c3312'; g.lineWidth = 3; rr(g, x, y, w, h, 4); g.stroke();
  g.beginPath(); g.moveTo(x, y + 16); g.lineTo(x + w, y + 16); g.stroke();
  if (flags.boxOpen) {
    // Tutup terangkat dan kartu resep menyembul keluar.
    g.save();
    g.translate(x + 4, y + 2); g.rotate(-0.5);
    g.fillStyle = '#8a6134'; g.fillRect(0, -12, w - 8, 13);
    g.restore();
    g.fillStyle = '#f4ead5';
    g.save(); g.translate(x + w / 2, y + 12); g.rotate(-0.08); g.fillRect(-15, -12, 30, 22); g.restore();
  } else {
    // Gembok kuningan kecil.
    g.fillStyle = '#d9a441';
    rr(g, x + w / 2 - 8, y + 24, 16, 14, 3); g.fill();
    g.strokeStyle = '#8a6d1f'; g.lineWidth = 2.4;
    g.beginPath(); g.arc(x + w / 2, y + 24, 6, Math.PI, 0); g.stroke();
    g.fillStyle = '#4c3312';
    g.beginPath(); g.arc(x + w / 2, y + 31, 2.4, 0, Math.PI * 2); g.fill();
  }
}

function drawPotAndStove(g, t, flags) {
  // Tungku bata dan panci besar di ujung kanan meja.
  g.fillStyle = '#5d4037';
  g.fillRect(520, 300, 92, 38);
  g.fillStyle = '#4e342e';
  g.fillRect(520, 300, 92, 7);
  // Api kecil menyala di bawah panci.
  const flick = Math.sin(t * 0.02) * 2;
  g.fillStyle = 'rgba(255,120,40,.85)';
  g.beginPath();
  g.moveTo(540, 302); g.quadraticCurveTo(566, 282 + flick, 592, 302); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,200,80,.9)';
  g.beginPath();
  g.moveTo(552, 302); g.quadraticCurveTo(566, 290 - flick, 580, 302); g.closePath(); g.fill();
  // Panci.
  const potGrad = g.createLinearGradient(522, 0, 612, 0);
  potGrad.addColorStop(0, '#79828c'); potGrad.addColorStop(0.5, '#c7ced6'); potGrad.addColorStop(1, '#79828c');
  g.fillStyle = potGrad;
  rr(g, 524, 246, 84, 42, 7); g.fill();
  g.fillStyle = '#98a2ac';
  g.fillRect(518, 240, 96, 9);
  g.strokeStyle = '#5c646c'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(524, 262); g.lineTo(510, 256); g.stroke();
  g.beginPath(); g.moveTo(608, 262); g.lineTo(622, 256); g.stroke();
  // Permukaan sop.
  g.fillStyle = flags.soupDone ? '#e07a2f' : '#d9a05a';
  g.beginPath(); g.ellipse(566, 243, 40, 5.5, 0, 0, Math.PI * 2); g.fill();
  // Uap naik berputar; keemasan setelah sop selesai.
  for (let i = 0; i < 13; i++) {
    const p = (t * 0.00035 + i / 13) % 1;
    const sx = 566 + Math.sin(p * 5 + i) * 13 * p;
    const sy = 232 - p * 74;
    const alpha = (1 - p) * 0.32;
    g.fillStyle = flags.soupDone ? `rgba(255,196,96,${alpha})` : `rgba(235,238,245,${alpha})`;
    g.beginPath(); g.arc(sx, sy, 4 + p * 13, 0, Math.PI * 2); g.fill();
  }
}

function drawCounterFront(g, t) {
  // Meja depan warung dengan papan-papan kayu dan kain taplak.
  g.fillStyle = '#5d4126';
  g.fillRect(108, 330, 516, 106);
  g.fillStyle = 'rgba(0,0,0,.16)';
  for (let x = 140; x < 620; x += 52) g.fillRect(x, 330, 3, 106);
  g.fillStyle = '#8a2f39';
  g.fillRect(108, 330, 516, 16);
  g.fillStyle = '#e8e4c8';
  for (let x = 122; x < 620; x += 34) {
    g.beginPath(); g.arc(x, 338, 4, 0, Math.PI * 2); g.fill();
  }
  // Mangkuk-mangkuk tersusun di atas meja.
  for (const bx of [150, 196, 452]) {
    g.fillStyle = '#31572c';
    g.beginPath(); g.ellipse(bx, 326, 17, 7, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#7fb069';
    g.beginPath(); g.ellipse(bx, 324, 17, 6, 0, 0, Math.PI * 2); g.fill();
  }
  // Gelas teh di dekat panci.
  g.fillStyle = 'rgba(230,180,90,.75)';
  g.fillRect(486, 306, 14, 20);
  g.fillStyle = 'rgba(255,255,255,.35)';
  g.fillRect(488, 308, 4, 16);
}

function drawAwningAndLamp(g, t, soupDone) {
  // Atap tenda bergaris merah putih, miring ke depan.
  g.fillStyle = '#8a2f39';
  g.beginPath();
  g.moveTo(70, 148); g.lineTo(668, 148); g.lineTo(700, 96); g.lineTo(44, 96);
  g.closePath(); g.fill();
  g.fillStyle = '#e8e0cc';
  for (let i = 0; i < 6; i++) {
    const x0 = 96 + i * 96;
    g.beginPath();
    g.moveTo(x0, 141); g.lineTo(x0 + 44, 141); g.lineTo(x0 + 56, 99); g.lineTo(x0 + 14, 99);
    g.closePath(); g.fill();
  }
  g.fillStyle = 'rgba(0,0,0,.22)';
  g.fillRect(44, 142, 656, 7);
  // Lampu-lampu kecil berderet di tepi tenda.
  for (let i = 0; i < 11; i++) {
    const lx = 84 + i * 58;
    const ly = 156 + Math.sin(i * 1.7) * 3;
    const tw = 0.65 + Math.sin(t * 0.004 + i * 2.1) * 0.35;
    g.fillStyle = `rgba(255,196,96,${tw})`;
    g.beginPath(); g.arc(lx, ly, 3.6, 0, Math.PI * 2); g.fill();
  }
  // Lampu gantung utama: titik fokus adegan.
  const lampX = 366, lampY = 208;
  const flicker = 0.92 + Math.sin(t * 0.011) * 0.05 + Math.sin(t * 0.043) * 0.03;
  const radius = soupDone ? 215 : 185;
  const glow = g.createRadialGradient(lampX, lampY, 8, lampX, lampY, radius);
  glow.addColorStop(0, `rgba(255,205,110,${0.5 * flicker})`);
  glow.addColorStop(0.55, `rgba(255,170,80,${0.16 * flicker})`);
  glow.addColorStop(1, 'rgba(255,170,80,0)');
  g.fillStyle = glow;
  g.beginPath(); g.arc(lampX, lampY, radius, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#241a30'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(lampX, 148); g.lineTo(lampX, lampY - 16); g.stroke();
  g.fillStyle = '#2f4f4f';
  g.beginPath();
  g.moveTo(lampX - 21, lampY - 4); g.lineTo(lampX + 21, lampY - 4); g.lineTo(lampX + 9, lampY - 19); g.lineTo(lampX - 9, lampY - 19);
  g.closePath(); g.fill();
  g.fillStyle = '#ffd98a';
  g.beginPath(); g.ellipse(lampX, lampY + 2, 10, 7, 0, 0, Math.PI * 2); g.fill();
}

function drawDarkCorner(g, t, flags) {
  const lit = flags.cornerLit;
  // Karung beras di sudut kanan.
  g.fillStyle = '#9a7b4f';
  g.beginPath();
  g.moveTo(742, 470); g.quadraticCurveTo(736, 402, 762, 388);
  g.lineTo(812, 388); g.quadraticCurveTo(838, 402, 832, 470);
  g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,.15)';
  g.fillRect(742, 424, 90, 5);
  g.strokeStyle = '#6e5636'; g.lineWidth = 2.4;
  g.beginPath(); g.moveTo(762, 388); g.quadraticCurveTo(787, 378, 812, 388); g.stroke();
  g.fillStyle = '#e8dcc0';
  g.font = 'bold 13px Georgia';
  g.fillText('BERAS', 764, 448);
  // Kucing tidur di atas karung: badan melingkar, napas pelan.
  const breath = 1 + Math.sin(t * 0.0016) * 0.035;
  g.save();
  g.translate(787, 384); g.scale(1, breath);
  g.fillStyle = '#3a3f4a';
  g.beginPath(); g.ellipse(0, 0, 30, 12, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(-24, -6, 11, 9.5, 0, 0, Math.PI * 2); g.fill();
  g.beginPath();
  g.moveTo(-32, -12); g.lineTo(-29, -21); g.lineTo(-23, -13); g.closePath(); g.fill();
  g.beginPath();
  g.moveTo(-19, -13); g.lineTo(-15, -21); g.lineTo(-12, -12); g.closePath(); g.fill();
  g.restore();
  // Ekor melambai malas.
  g.strokeStyle = '#3a3f4a'; g.lineWidth = 5; g.lineCap = 'round';
  const tailSway = Math.sin(t * 0.0022) * 6;
  g.beginPath();
  g.moveTo(814, 388);
  g.quadraticCurveTo(832, 380 + tailSway, 830, 362 + tailSway);
  g.stroke();
  // Keranjang sambal: hanya tampak jelas saat sudut diterangi.
  if (lit) {
    const glow = g.createRadialGradient(884, 436, 6, 884, 436, 105);
    glow.addColorStop(0, 'rgba(255,205,110,.34)');
    glow.addColorStop(1, 'rgba(255,205,110,0)');
    g.fillStyle = glow;
    g.beginPath(); g.arc(884, 436, 105, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = lit ? '#a4713a' : '#4c3a26';
  g.beginPath();
  g.moveTo(846, 428); g.lineTo(922, 428); g.lineTo(914, 478); g.lineTo(854, 478);
  g.closePath(); g.fill();
  g.strokeStyle = lit ? '#6e4c22' : '#332818'; g.lineWidth = 2.4;
  for (const yy of [442, 456, 468]) {
    g.beginPath(); g.moveTo(848, yy); g.lineTo(920, yy); g.stroke();
  }
  if (!flags.sambalTaken) {
    // Mangkuk sambal merah di dalam keranjang.
    g.fillStyle = lit ? '#31572c' : '#24301f';
    g.beginPath(); g.ellipse(884, 428, 21, 8, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = lit ? '#c1121f' : '#4a2027';
    g.beginPath(); g.ellipse(884, 426, 17, 6.5, 0, 0, Math.PI * 2); g.fill();
    // Cabai menyembul.
    g.strokeStyle = lit ? '#d62828' : '#4a2027'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(876, 424); g.quadraticCurveTo(872, 412, 866, 410); g.stroke();
    g.beginPath(); g.moveTo(892, 424); g.quadraticCurveTo(894, 411, 900, 408); g.stroke();
  }
  if (!lit) {
    // Selubung gelap menutupi sudut kanan sampai lampion datang.
    const dark = g.createLinearGradient(690, 0, 960, 0);
    dark.addColorStop(0, 'rgba(5,4,16,0)');
    dark.addColorStop(0.45, 'rgba(5,4,16,.55)');
    dark.addColorStop(1, 'rgba(5,4,16,.88)');
    g.fillStyle = dark;
    g.fillRect(690, 90, 270, 450);
  }
}

function drawHoverHighlight(g, hoverId, t) {
  if (!hoverId) return;
  const spot = HOTSPOTS.find((h) => h.id === hoverId);
  if (!spot) return;
  const r = spot.rect;
  const pulse = 0.55 + Math.sin(t * 0.006) * 0.2;
  g.strokeStyle = `rgba(255,179,71,${pulse})`;
  g.lineWidth = 2.4;
  rr(g, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 9);
  g.stroke();
}

// view: { flags, darmaTalking, darmaServing, hoverId }
export function drawScene(g, view, t) {
  const flags = view.flags;
  drawSkyAndRain(g, t);
  drawGround(g, t, flags.soupDone);
  drawStallBack(g, t);
  drawWoodenBox(g, flags);
  drawDarma(g, 332, 344, t, { talking: view.darmaTalking, serving: view.darmaServing });
  drawPotAndStove(g, t, flags);
  drawCounterFront(g, t);
  drawDarkCorner(g, t, flags);
  drawAwningAndLamp(g, t, flags.soupDone);
  drawHoverHighlight(g, view.hoverId, t);
}
