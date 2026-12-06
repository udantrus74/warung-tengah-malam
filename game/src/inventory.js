// inventory.js — strip inventaris di bawah adegan dan ikon bendanya.
// Setiap benda digambar dari kode di kanvas kecilnya sendiri; tidak ada
// gambar luar. Berkas ini tahu isi tas Sari dan benda mana yang dipilih,
// tapi tidak tahu teka-teki: pemakaian benda diputuskan puzzles.js.

export const ITEM_DEFS = {
  lampion: {
    name: 'Lampion kecil',
    desc: 'Lampion kertas dengan lilin LED di dalamnya. Cahayanya hangat dan tidak takut hujan.',
  },
  catatan: {
    name: 'Catatan pesanan',
    desc: 'Catatan lusuh tulisan tangan Pak Darma. Klik untuk membacanya lagi.',
  },
  sambal: {
    name: 'Sambal terasi',
    desc: 'Semangkuk kecil sambal terasi, merah menyala. Baunya saja sudah membangunkan orang.',
  },
  kartuResep: {
    name: 'Kartu resep',
    desc: 'Kartu resep tulisan tangan Ibu Darma: langkah terakhir Sop Tengah Malam.',
  },
};

function drawLanternIcon(g) {
  g.strokeStyle = '#ffb347'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(31, 6); g.lineTo(31, 12); g.stroke();
  const grad = g.createRadialGradient(31, 32, 4, 31, 32, 22);
  grad.addColorStop(0, '#ffe9b0'); grad.addColorStop(0.6, '#ffb347'); grad.addColorStop(1, '#c46a1b');
  g.fillStyle = grad;
  g.beginPath(); g.ellipse(31, 32, 17, 20, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(90,40,0,.55)';
  for (const dx of [-9, 0, 9]) {
    g.beginPath(); g.moveTo(31 + dx, 14); g.quadraticCurveTo(31 + dx * 1.25, 32, 31 + dx, 50); g.stroke();
  }
  g.strokeStyle = '#ffb347';
  g.beginPath(); g.moveTo(31, 52); g.lineTo(31, 57); g.stroke();
}

function drawNoteIcon(g) {
  g.fillStyle = '#e8dcc0';
  g.beginPath();
  g.moveTo(16, 10); g.lineTo(44, 8); g.lineTo(47, 50); g.lineTo(18, 53); g.closePath(); g.fill();
  g.strokeStyle = '#8a7a55'; g.lineWidth = 2; g.stroke();
  g.strokeStyle = '#7a6a9a'; g.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.moveTo(22, 20 + i * 9);
    g.lineTo(40 - (i % 2) * 6, 19 + i * 9);
    g.stroke();
  }
}

function drawSambalIcon(g) {
  g.fillStyle = '#31572c';
  g.beginPath(); g.ellipse(31, 40, 20, 10, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#7fb069';
  g.beginPath(); g.ellipse(31, 37, 20, 9, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#c1121f';
  g.beginPath(); g.ellipse(31, 36, 16, 7, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e5383b';
  g.beginPath(); g.ellipse(27, 34, 6, 3, -0.4, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffb703';
  g.beginPath(); g.arc(38, 31, 3, 0, Math.PI * 2); g.fill();
}

function drawCardIcon(g) {
  g.fillStyle = '#f4ead5';
  g.save();
  g.translate(31, 31); g.rotate(-0.06);
  g.fillRect(-19, -14, 38, 28);
  g.strokeStyle = '#a26769'; g.lineWidth = 2; g.strokeRect(-19, -14, 38, 28);
  g.strokeStyle = '#5b4a8a'; g.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    g.beginPath(); g.moveTo(-13, -5 + i * 7); g.lineTo(12 - (i % 2) * 5, -5 + i * 7); g.stroke();
  }
  g.restore();
}

const ICON_DRAWERS = {
  lampion: drawLanternIcon,
  catatan: drawNoteIcon,
  sambal: drawSambalIcon,
  kartuResep: drawCardIcon,
};

export class Inventory {
  constructor(slotsEl, captionEl, onSelect) {
    this.slotsEl = slotsEl;
    this.captionEl = captionEl;
    this.onSelect = onSelect;
    this.items = [];
    this.selected = null;
  }

  add(id) {
    if (!this.items.includes(id)) this.items.push(id);
    this.render();
  }

  remove(id) {
    this.items = this.items.filter((x) => x !== id);
    if (this.selected === id) this.selected = null;
    this.render();
  }

  has(id) {
    return this.items.includes(id);
  }

  select(id) {
    this.selected = this.selected === id ? null : id;
    this.render();
    if (this.onSelect) this.onSelect(this.selected);
  }

  clearSelection() {
    this.selected = null;
    this.render();
  }

  captionFor(id) {
    const def = ITEM_DEFS[id];
    return def ? `${def.name} — ${def.desc}` : '';
  }

  render() {
    this.slotsEl.innerHTML = '';
    for (const id of this.items) {
      const slot = document.createElement('div');
      slot.className = 'slot' + (this.selected === id ? ' selected' : '');
      slot.title = ITEM_DEFS[id].name;
      const c = document.createElement('canvas');
      c.width = 62; c.height = 62;
      ICON_DRAWERS[id](c.getContext('2d'));
      slot.appendChild(c);
      slot.addEventListener('click', (ev) => {
        ev.stopPropagation();
        this.select(id);
      });
      slot.addEventListener('mouseenter', () => {
        this.captionEl.textContent = this.captionFor(id);
      });
      this.slotsEl.appendChild(slot);
    }
    if (this.selected) this.captionEl.textContent = this.captionFor(this.selected);
    else if (this.items.length === 0) this.captionEl.textContent = 'Tas kosong.';
  }
}
