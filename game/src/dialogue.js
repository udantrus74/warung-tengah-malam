// dialogue.js — baris dialog di bawah adegan.
// Menyimpan antrean kalimat, menampilkannya satu per satu, dan memberi
// tahu permainan saat antrean habis. Siapa yang bicara dan apa yang
// terjadi di cerita diputuskan puzzles.js; berkas ini hanya panggungnya.

export class Dialogue {
  constructor(speakerEl, textEl, hintEl) {
    this.speakerEl = speakerEl;
    this.textEl = textEl;
    this.hintEl = hintEl;
    this.queue = [];
    this.current = null;
    this.onEmpty = null;
  }

  // lines: [{ who: 'Sari' | 'Pak Darma' | 'Cerita', text: '...' }, ...]
  say(lines, onEmpty = null) {
    for (const line of lines) this.queue.push(line);
    if (onEmpty) this.onEmpty = onEmpty;
    if (!this.current) this.showNext();
    this.render();
  }

  showNext() {
    this.current = this.queue.length > 0 ? this.queue.shift() : null;
    this.render();
    if (!this.current && this.onEmpty) {
      const cb = this.onEmpty;
      this.onEmpty = null;
      cb();
    }
  }

  advance() {
    if (this.current || this.queue.length > 0) this.showNext();
  }

  get busy() {
    return this.current !== null || this.queue.length > 0;
  }

  render() {
    if (!this.current) {
      this.speakerEl.textContent = 'CERITA';
      this.speakerEl.className = 'narration';
      this.textEl.textContent = '';
      this.hintEl.style.display = 'none';
      return;
    }
    const isNarration = this.current.who === 'Cerita';
    this.speakerEl.textContent = isNarration ? 'CERITA' : this.current.who.toUpperCase();
    this.speakerEl.className = isNarration ? 'narration' : '';
    this.textEl.textContent = this.current.text;
    this.hintEl.style.display = 'block';
  }
}
