// main.ts — PARCEL PANIC entrypoint (Node 22, standard library only).
//
// What it does: copies this repo's game/ and screenshots/ into the output
// directory and writes /output/dossier.json with the vendored make.fun
// library. It runs twice and the two runs are byte-identical: the dossier
// is built from files on disk, nothing here reads the clock or the network.
//
// Run locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

// Resolve beside this file, never from the working directory: the grader
// runs with cwd `/`, so a relative path would point at nothing.
const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function stageFiles(): void {
  mkdirSync(outDir, { recursive: true });
  cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
  const shotsOut = join(outDir, 'screenshots');
  mkdirSync(shotsOut, { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), shotsOut, { recursive: true });
  }
}

// The scorer's caps: text shapes the dossier bytes; the rest refuse an
// entry the scorer would refuse anyway (too many/large screenshots, a game
// tree over 993 files or 48 MiB, a game path over 1000 bytes).
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

stageFiles();

const dossierPath = join(outDir, 'dossier.json');
try {
  // buildDossier returns the finished bytes; write them directly — no
  // JSON.stringify anywhere, the bytes are already the dossier.
  const bytes = buildDossier(outDir, CAPS);
  writeFileSync(dossierPath, bytes);
  // writeFileSync's mode still goes through the umask, so set 0644 after.
  chmodSync(dossierPath, 0o644);
  console.log(`wrote ${dossierPath} (${bytes.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: buildDossier refused this entry: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
