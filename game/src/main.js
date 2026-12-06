// main.js — putaran game dan penghubung semuanya.
// Memiliki Sari (posisi, langkah, arah hadap), menerima klik dan
// gerakan tetikus, menyuruhnya berjalan ke titik pijak hotspot lalu
// menyerahkan tindakannya ke puzzles.js, dan menggambar adegan
// (scene.js) plus Sari (characters.js) setiap bingkai.
// Parameter ?shot=start|talk|lantern|end menyiapkan keadaan yang
// bisa diulang untuk screenshot, pola yang sama seperti contoh kit.

import { drawScene, hotspotAt, HOTSPOTS } from './scene.js';
import { drawSari } from './characters.js';
import { Dialogue } from './dialogue.js';
import { Inventory, ITEM_DEFS } from './inventory.js';
import { Story } from './puzzles.js';
import { labelTextFor, placeLabel, showLabel, hideLabel, cursorFor } from './cursor.js';
import * as sfx from './sound.js';

const canvas = document.getElementById('scene');
const g = canvas.getContext('2d');
const stageEl = document.getElementById('stage');
const labelEl = document.getElementById('hoverLabel');
const dialogue = new Dialogue(
  document.getElementById('speaker'),
  document.getElementById('lineText'),
  document.getElementById('nextHint'),
);
const inventory = new Inventory(
  document.getElementById('slots'),
  document.getElementById('itemCaption'),
  () => {},
);
const story = new Story({
  inventory,
  say: (lines, onDone) => dialogue.say(lines, onDone),
  sfx,
});
const flags = story.flags;

const sari = {
  x: 205, y: 492, targetX: 205, targetY: 492,
  walkPhase: 0, moving: false, faceLeft: false, pending: null,
};
let hoverId = null;
let lastStepMark = 0;

const shotState = new URLSearchParams(window.location.search).get('shot');

function setupShotState(name) {
  if (name === 'talk') {
    flags.talked = true;
    sari.x = sari.targetX = 332; sari.y = sari.targetY = 472;
    dialogue.say([
      { who: 'Pak Darma', text: 'Kurang dua hal. Sendok kayuku hilang — itu gampang, bisa kupinjam. Tapi sambal terasiku kusimpan di keranjang, di sudut gelap dekat karung beras. Mata tuaku menyerah di sana.' },
      { who: 'Sari', text: 'Untung aku selalu bawa lampion. Biar kuterangi sudut itu, Pak.' },
    ]);
  } else if (name === 'lantern') {
    flags.talked = true;
    flags.cornerLit = true;
    sari.x = sari.targetX = 800; sari.y = sari.targetY = 490;
    sari.faceLeft = true;
    dialogue.say([
      { who: 'Cerita', text: 'Cahaya lampion menyibak gelap: keranjang anyaman, dan di dalamnya mangkuk sambal terasi yang merah menyala.' },
    ]);
  } else if (name === 'end') {
    flags.talked = true;
    flags.cornerLit = true;
    flags.sambalTaken = true;
    flags.boxOpen = true;
    flags.soupDone = true;
    sari.x = sari.targetX = 470; sari.y = sari.targetY = 478;
    dialogue.say([
      { who: 'Pak Darma', text: 'Sop Tengah Malam... jadi juga, akhirnya. Duduklah, Sari. Makan dulu. Kurir juga manusia.' },
    ]);
  }
}

function walkTo(x, y, pending) {
  sari.targetX = x;
  sari.targetY = y;
  sari.pending = pending || null;
  sari.moving = true;
  sari.faceLeft = x < sari.x;
}

function actOnSpot(spot) {
  const selected = inventory.selected;
  if (selected) {
    inventory.clearSelection();
    story.useItem(selected, spot.id);
  } else {
    story.interact(spot.id);
  }
}

const CAT_AREA = { x: 748, y: 350, w: 92, h: 52 };
function insideCat(x, y) {
  return x >= CAT_AREA.x && x <= CAT_AREA.x + CAT_AREA.w && y >= CAT_AREA.y && y <= CAT_AREA.y + CAT_AREA.h;
}

function canvasPoint(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - rect.left) * (canvas.width / rect.width),
    y: (ev.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener('click', (ev) => {
  sfx.ensureAudio();
  sfx.startRainAmbience();
  if (dialogue.busy) {
    dialogue.advance();
    return;
  }
  const p = canvasPoint(ev);
  const spot = hotspotAt(p.x, p.y);
  if (spot) {
    walkTo(spot.standX, spot.standY, () => {
      if (insideCat(p.x, p.y) && !inventory.selected) {
        sfx.purrSound();
        dialogue.say([
          { who: 'Cerita', text: 'Momo mendengkur lebih keras sebentar. Di dunia kucing, itu artinya terima kasih — atau jangan ganggu. Sari memilih mengartikannya sebagai terima kasih.' },
        ]);
      } else {
        actOnSpot(spot);
      }
    });
  } else if (p.y > 400) {
    walkTo(Math.max(40, Math.min(920, p.x)), Math.max(448, Math.min(522, p.y)), null);
  }
});

canvas.addEventListener('mousemove', (ev) => {
  const p = canvasPoint(ev);
  const spot = hotspotAt(p.x, p.y);
  hoverId = spot ? spot.id : null;
  const selectedName = inventory.selected ? ITEM_DEFS[inventory.selected].name : null;
  showLabel(labelEl, labelTextFor(spot, selectedName));
  if (spot) placeLabel(labelEl, stageEl, ev.clientX, ev.clientY);
  canvas.style.cursor = cursorFor(spot, Boolean(inventory.selected));
});
canvas.addEventListener('mouseleave', () => {
  hoverId = null;
  hideLabel(labelEl);
});

document.getElementById('dialogue').addEventListener('click', () => {
  sfx.ensureAudio();
  if (dialogue.busy) dialogue.advance();
});

window.addEventListener('keydown', (ev) => {
  if (ev.code === 'Space') {
    ev.preventDefault();
    sfx.ensureAudio();
    if (dialogue.busy) dialogue.advance();
  } else if (ev.code === 'Escape') {
    inventory.clearSelection();
  }
});

function stepSari(dt) {
  if (!sari.moving) return;
  const dx = sari.targetX - sari.x;
  const dy = sari.targetY - sari.y;
  const dist = Math.hypot(dx, dy);
  const stepLen = 265 * dt;
  if (dist <= stepLen) {
    sari.x = sari.targetX;
    sari.y = sari.targetY;
    sari.moving = false;
    sari.walkPhase = 0;
    const pending = sari.pending;
    sari.pending = null;
    if (pending) pending();
    return;
  }
  sari.x += (dx / dist) * stepLen;
  sari.y += (dy / dist) * stepLen;
  sari.walkPhase += dt * 11;
  if (Math.floor(sari.walkPhase / Math.PI) !== lastStepMark) {
    lastStepMark = Math.floor(sari.walkPhase / Math.PI);
    sfx.stepSound();
  }
}

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  stepSari(dt);
  const view = {
    flags,
    darmaTalking: dialogue.current !== null && dialogue.current.who === 'Pak Darma',
    darmaServing: flags.soupDone,
    hoverId,
  };
  drawScene(g, view, now);
  drawSari(g, sari.x, sari.y, now, {
    walkPhase: sari.moving ? sari.walkPhase : 0,
    holdingLantern: inventory.selected === 'lampion' || shotState === 'lantern',
    faceLeft: sari.faceLeft,
  });
  requestAnimationFrame(frame);
}

// Isi tas awal: dua benda yang menemani Sari sejak adegan dibuka.
inventory.add('lampion');
inventory.add('catatan');
if (shotState) setupShotState(shotState);
else dialogue.say(story.introLines());
requestAnimationFrame(frame);
