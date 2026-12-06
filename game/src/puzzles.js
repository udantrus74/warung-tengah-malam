// puzzles.js — rantai teka-teki dan ingatan warung.
// Semua keputusan cerita tinggal di sini: siapa berkata apa, kapan
// sudut menyala, kapan kotak terbuka, dan bagaimana Pak Darma menyapa
// Sari secara berbeda sebelum dan sesudah sop selesai. Teka-tekinya
// berjalan dari cerita, bukan dari menebak gabungan benda:
//   bicara -> terangilah sudut -> ambil sambal -> berikan sambal ->
//   kartu resep terbuka -> bacakan kartu di panci -> sop selesai.

const C = (text) => ({ who: 'Cerita', text });
const S = (text) => ({ who: 'Sari', text });
const D = (text) => ({ who: 'Pak Darma', text });

export class Story {
  constructor({ inventory, say, sfx }) {
    this.inv = inventory;
    this.say = say;
    this.sfx = sfx;
    this.flags = {
      talked: false,
      cornerLit: false,
      sambalTaken: false,
      boxOpen: false,
      soupDone: false,
      greetedAfterEnd: false,
    };
  }

  introLines() {
    return [
      C('Hujan menolak reda, dan pasar malam tinggal menyisakan satu warung yang masih menyala: warung Pak Darma.'),
      C('Sari, kurir malam, menepi sebentar. Perutnya berbunyi lebih keras daripada hujan.'),
    ];
  }

  noteLines() {
    return [
      C('Catatan pesanan, tulisan tangan Pak Darma: "Sop malam: jangan lupa sambal — di keranjang dekat karung beras."'),
    ];
  }

  // Klik hotspot tanpa benda terpilih.
  interact(spotId) {
    const f = this.flags;
    if (spotId === 'darma') return this.talkToDarma();
    if (spotId === 'panci') {
      this.sfx.click();
      return this.say([
        f.soupDone
          ? C('Sop Tengah Malam, lengkap sudah: kuahnya keemasan dan uapnya menari pelan. Pak Darma tersenyum seperti anak kecil.')
          : C('Panci itu mengepul sabar. Sopnya bening dan wangi, tapi seperti menahan napas — menunggu satu hal terakhir.'),
      ]);
    }
    if (spotId === 'kotak') {
      this.sfx.click();
      return this.say([
        f.boxOpen
          ? C('Kotak kayu itu kini terbuka dan kosong. Isinya sudah berpindah ke tangan Sari.')
          : C('Kotak kayu tua dengan gembok kuningan kecil. Di dalamnya, kata Pak Darma, tersimpan "harta karun dapur".'),
      ]);
    }
    if (spotId === 'keranjang') return this.lookAtCorner();
  }

  lookAtCorner() {
    const f = this.flags;
    if (!f.cornerLit) {
      this.sfx.click();
      return this.say([
        C('Sudut ini gelap sekali. Sari hanya bisa meraba karung beras dan mendengar dengkuran Momo, kucing warung, di atasnya.'),
      ]);
    }
    if (!f.sambalTaken) {
      this.flags.sambalTaken = true;
      this.inv.add('sambal');
      this.sfx.pickup();
      return this.say([
        C('Cahaya lampion menyibak gelap: keranjang anyaman, dan di dalamnya mangkuk sambal terasi yang merah menyala.'),
        C('Sari mengambilnya hati-hati, melewati Momo yang hanya membuka sebelah mata, lalu tidur lagi.'),
      ]);
    }
    this.sfx.click();
    return this.say([
      C('Keranjangnya sudah kosong. Momo kembali terlelap, tidak terganggu sama sekali.'),
    ]);
  }

  talkToDarma() {
    const f = this.flags;
    if (f.soupDone) {
      if (!f.greetedAfterEnd) {
        f.greetedAfterEnd = true;
        return this.say([
          D('Setiap hujan deras begini, aku akan ingat malam ini: sopku diselamatkan kurir bersepatu basah.'),
          S('Dan aku akan ingat jalan pulang yang lewat warung ini, Pak.'),
        ]);
      }
      return this.say([
        D('Mampir lagi besok, ya. Kubuatkan teh jahe — kali ini tanpa teka-teki.'),
      ]);
    }
    if (!f.talked) {
      f.talked = true;
      return this.say([
        D('Sari! Syukurlah kamu mampir. Sopku ini belum berani kuangkat dari api.'),
        S('Kenapa, Pak? Wanginya saja sudah sampai ke ujung pasar.'),
        D('Kurang dua hal. Sendok kayuku hilang — itu gampang, bisa kupinjam. Tapi sambal terasiku kusimpan di keranjang, di sudut gelap dekat karung beras. Mata tuaku menyerah di sana.'),
        S('Untung aku selalu bawa lampion. Biar kuterangi sudut itu, Pak.'),
      ]);
    }
    if (this.inv.has('kartuResep')) {
      return this.say([
        D('Kartu resepnya sudah di tanganmu. Langkah terakhir dibaca di dekat panci — resep suka didengar api.'),
      ]);
    }
    if (this.inv.has('sambal')) {
      return this.say([
        D('Nah, itu sambalnya di tanganmu! Sini, serahkan padaku — ada yang harus kubukakan untukmu sebagai gantinya.'),
      ]);
    }
    if (f.cornerLit) {
      return this.say([
        D('Nah, terang! Itu keranjangnya, di samping karung. Ambil mangkuk merah di dalamnya, jangan bangunkan Momo.'),
      ]);
    }
    return this.say([
      D('Keranjangnya di sudut gelap itu, Sari. Lampionmu pasti bisa menaklukkannya.'),
    ]);
  }

  // Klik hotspot dengan benda terpilih: useItem('sambal', 'darma'), dst.
  useItem(itemId, spotId) {
    const f = this.flags;
    const pair = `${itemId}->${spotId}`;

    if (pair === 'lampion->keranjang') {
      if (f.cornerLit) {
        return this.say([C('Sudut itu sudah cukup terang. Momo bahkan mulai bermimpi indah.')]);
      }
      f.cornerLit = true;
      this.sfx.chime();
      return this.say([
        S('Nah... terang sekarang.'),
        C('Lampion digantung di tiang dekat karung beras. Sudut gelap itu menyerah tanpa perlawanan.'),
      ]);
    }
    if (pair === 'sambal->darma') {
      f.boxOpen = true;
      this.inv.remove('sambal');
      this.inv.add('kartuResep');
      this.sfx.chime();
      return this.say([
        S('Ini sambalnya, Pak. Masih utuh — Momo tidak menjilatnya, aku yang jadi saksi.'),
        D('Nah! Ini dia kunci yang hilang!'),
        D('Kau tahu, Sari, sop ini bukan cuma soal rasa. Itu sebabnya resepnya kusimpan terkunci. Ambillah kartu di kotak kayu itu — tulisan tangan ibuku sendiri.'),
        C('Pak Darma membuka kotak kayu. Di dalamnya: selembar kartu resep yang pinggirnya sudah kecokelatan oleh usia.'),
      ]);
    }
    if (pair === 'kartuResep->panci') {
      f.soupDone = true;
      this.inv.remove('kartuResep');
      this.sfx.chime();
      return this.say([
        S('(membaca kartu itu pelan) "Langkah terakhir: masukkan sambal sesaat sebelum api dimatikan, lalu aduk berlawanan arah jarum jam — sambil memikirkan orang yang akan memakannya."'),
        C('Pak Darma mengaduk perlahan, dan entah bagaimana caranya, uap sop itu berubah keemasan. Wangi jahe dan terasi menyebar ke pasar yang sudah sepi.'),
        D('Sop Tengah Malam... jadi juga, akhirnya. Duduklah, Sari. Makan dulu. Kurir juga manusia.'),
        C('— TAMAT. Terima kasih sudah mampir ke warung Pak Darma. —'),
      ]);
    }
    if (pair === 'catatan->darma') {
      return this.say([
        D('"Sop malam: jangan lupa sambal — di keranjang dekat karung beras." Itu catatanku sendiri, Sari. Tulisan orang lapar memang selalu jujur.'),
      ]);
    }
    if (itemId === 'catatan') {
      return this.say(this.noteLines());
    }
    if (pair === 'lampion->darma') {
      return this.say([D('Heh, tidak perlu diterangi, Sari. Aku belum segelap itu.')]);
    }
    if (pair === 'lampion->panci') {
      return this.say([C('Panci itu sudah cukup terang oleh api tungku di bawahnya.')]);
    }
    if (pair === 'lampion->kotak') {
      return this.say([C('Di bawah cahaya lampion, gembok kotak itu tetap diam membisu. Ia membutuhkan kunci, bukan cahaya.')]);
    }
    if (pair === 'sambal->panci') {
      return this.say([
        D('(dari balik meja) Jangan dulu, Sari! Urutannya salah — sambal masuk terakhir, dan itu pun lewat tanganku.'),
      ]);
    }
    if (pair === 'sambal->keranjang') {
      return this.say([C('Sambalnya baru saja diambil dari situ. Jangan dikembalikan — nanti Momo mengira ini permainan.')]);
    }
    if (pair === 'sambal->kotak') {
      return this.say([C('Kotak itu tidak bisa dibuka dengan sambal. Lagi pula, sayang sambalnya.')]);
    }
    if (pair === 'kartuResep->darma') {
      return this.say([D('Kartu itu dibaca di dekat panci, Sari. Resep suka didengar api.')]);
    }
    if (itemId === 'kartuResep') {
      return this.say([C('Bukan di sini tempat membaca langkah terakhir itu. Kartu ini menunggu di dekat panci.')]);
    }
    this.sfx.puzzled();
    return this.say([C('Itu tidak nyambung — setidaknya tidak malam ini.')]);
  }
}
