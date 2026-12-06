// main.ts — program penyerahan entri "Warung Tengah Malam" (Node 22,
// pustaka standar saja). Menyalin game/ dan screenshots/ dari repo ini
// ke direktori keluaran lalu menulis dossier.json dengan buildDossier
// dari vendor/makefun-game.ts, persis seperti yang diminta aturan:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Di dalam grader, keluarannya adalah /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Batas-batas gerbang penilai, disalin dari kontrak kompetisi:
// teks sumber dossier, jumlah dan ukuran screenshot, serta ukuran game/.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn() {
  mkdirSync(outDir, { recursive: true });
  cpSync(join(repoDir, 'game'), join(outDir, 'game'), { recursive: true });
  if (existsSync(join(repoDir, 'screenshots'))) {
    cpSync(join(repoDir, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
  }
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`main.ts: game/, screenshots/ dan dossier.json (${dossier.length} byte) ditulis ke ${outDir}`);
}

try {
  handIn();
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: dossier ditolak: ${err.message}`);
  } else {
    console.error(`main.ts: gagal menyerahkan entri: ${err instanceof Error ? err.message : String(err)}`);
  }
  process.exitCode = 1;
}
