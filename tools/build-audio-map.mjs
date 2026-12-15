// Genera src/app-shell/generated/hsk1Audio.ts: un `require` por archivo de audio, que es lo
// que Metro necesita para empaquetarlos (no admite rutas calculadas). Se ejecuta después de
// la síntesis (tools/content-pipeline/tts/README.md): `node tools/build-audio-map.mjs`.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const pack = path.join(root, 'content/packs/hsk1');
const out = path.join(root, 'src/app-shell/generated/hsk1Audio.ts');

const voices = JSON.parse(fs.readFileSync(path.join(pack, 'voces.json'), 'utf8'));
const lines = [];
for (const voice of voices) {
  const durations = path.join(pack, 'audio', voice.id, 'duraciones.json');
  if (!fs.existsSync(durations)) continue;
  for (const key of Object.keys(JSON.parse(fs.readFileSync(durations, 'utf8'))).sort()) {
    const rel = `${voice.id}/${key}.opus`;
    if (!fs.existsSync(path.join(pack, 'audio', rel))) throw new Error(`falta ${rel}`);
    lines.push(`  '${rel}': require('../../../content/packs/hsk1/audio/${rel}'),`);
  }
}

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(
  out,
  [
    '// Generado por tools/build-audio-map.mjs. No se edita a mano.',
    '/* eslint-disable @typescript-eslint/no-require-imports -- Metro solo empaqueta lo que se pide con require */',
    "import type { AudioSource } from 'expo-audio';",
    '',
    '/** Audio de HSK 1 por «voz/archivo» (RF-11.2). */',
    'export const HSK1_AUDIO: Readonly<Record<string, AudioSource>> = {',
    ...lines,
    '};',
    '',
  ].join('\n'),
);
console.log(`${lines.length} audios en ${path.relative(root, out)}`);
