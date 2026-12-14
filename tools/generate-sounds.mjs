// Genera los sonidos de la interfaz (docs/design-system.md, "Sonido y vibración") por código:
// sin grabaciones de terceros, así que son CC0 (assets/sounds/LICENSES.md).
// Cada uno dura < 300 ms (RNF-09) y el conjunto pesa < 200 KB. Siempre salen iguales
// (ruido con semilla fija). Uso: node tools/generate-sounds.mjs
import { Buffer } from 'node:buffer';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RATE = 22_050;
const out = path.join(path.dirname(path.dirname(fileURLToPath(import.meta.url))), 'assets/sounds');

/** Generador pseudoaleatorio con semilla (mulberry32). */
const random = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const render = (ms, sample) => {
  const n = Math.round((RATE * ms) / 1000);
  const fade = Math.round(RATE * 0.01); // 10 ms finales sin clic
  return Float32Array.from({ length: n }, (_, i) => sample(i / RATE) * Math.min(1, (n - i) / fade));
};

const wav = (samples) => {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s)) * 32767), i * 2));
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(RATE, 24);
  header.writeUInt32LE(RATE * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
};

const sine = (f, t) => Math.sin(2 * Math.PI * f * t);

// Pincelada suave (acierto): ruido filtrado que entra y se apaga, como un pincel en papel.
const noise = random(7);
let low = 0;
const pincel = render(180, (t) => {
  low += 0.18 * (noise() * 2 - 1 - low); // paso bajo de un polo: ruido "seco", no siseo
  const envelope = Math.min(1, t / 0.03) * Math.exp(-t / 0.06);
  return 0.9 * low * envelope;
});

// Golpe seco de madera (sello estampado): dos parciales que se apagan muy rápido.
const madera = render(140, (t) => 0.55 * Math.exp(-t / 0.025) * (0.7 * sine(880, t) + 0.3 * sine(1480, t)));

// Acorde breve (fin de sesión): do–mi–sol, entrada suave y caída natural.
const acorde = render(280, (t) => {
  const envelope = Math.min(1, t / 0.012) * Math.exp(-t / 0.12);
  return 0.22 * envelope * (sine(523.25, t) + sine(659.25, t) + sine(783.99, t));
});

let total = 0;
for (const [name, samples] of Object.entries({ pincel, madera, acorde })) {
  const file = wav(samples);
  fs.writeFileSync(path.join(out, `${name}.wav`), file);
  total += file.length;
  console.log(`${name}.wav: ${Math.round((samples.length / RATE) * 1000)} ms, ${(file.length / 1024).toFixed(1)} KB`);
}
console.log(`Total: ${(total / 1024).toFixed(1)} KB`);
