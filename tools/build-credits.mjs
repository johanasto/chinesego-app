// Créditos y licencias (T062, RF-03.3) a partir de datos reales, sin escribir nada a mano:
// - contenido: la fuente y la licencia de cada ítem del paquete que lleva la app;
// - sonidos: assets/sounds/LICENSES.md;
// - bibliotecas: las dependencias directas que van dentro de la app, con la licencia que
//   declara su package.json en node_modules (se excluyen las de pruebas y lint).
// Escribe src/app-shell/credits.json (lo lee la pantalla) y content/LICENSES.md.
// Uso: node tools/build-credits.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

const pack = JSON.parse(read('content/packs/dev/pack.json'));
const groups = new Map();
for (const item of pack.items) {
  const key = `${item.fuente}\u0000${item.licencia}`;
  groups.set(key, (groups.get(key) ?? 0) + 1);
}
const content = [...groups.entries()]
  .map(([key, items]) => {
    const [source, license] = key.split('\u0000');
    return { source, license, items };
  })
  .sort((a, b) => b.items - a.items || a.source.localeCompare(b.source));

const DEV_ONLY = /^(@types\/|jest|eslint)/;
const pkg = JSON.parse(read('package.json'));
const libraries = Object.keys(pkg.dependencies)
  .filter((name) => !DEV_ONLY.test(name))
  .sort()
  .map((name) => {
    const meta = JSON.parse(read(`node_modules/${name}/package.json`));
    const license = typeof meta.license === 'string' ? meta.license : (meta.license?.type ?? 'sin licencia declarada');
    return { name, version: meta.version, license };
  });

const soundsText = read('assets/sounds/LICENSES.md');
const sounds = {
  files: [...soundsText.matchAll(/`([a-z]+\.wav)`/g)].map((m) => m[1]),
  license: /Licencia:\s*([^(\n]+?)\s*(?:\(|$)/m.exec(soundsText)?.[1] ?? 'sin licencia declarada',
  origin: 'Generados por código (tools/generate-sounds.mjs), sin muestras ni grabaciones de terceros.',
};

const credits = {
  content,
  sounds,
  fonts: 'La app usa las letras del sistema del dispositivo; no incluye archivos de fuentes propios.',
  voice: null, // Aún no hay voz: el audio de estudio llegará con T075 y se nombrará aquí.
  libraries,
};
fs.writeFileSync(path.join(root, 'src/app-shell/credits.json'), `${JSON.stringify(credits, null, 2)}\n`);

const md = [
  '# Licencias del contenido',
  '',
  'Generado por `tools/build-credits.mjs` a partir del paquete `content/packs/dev/pack.json`.',
  'No se edita a mano.',
  '',
  '| Fuente | Licencia | Ítems |',
  '|---|---|---|',
  ...content.map((c) => `| ${c.source} | ${c.license} | ${c.items} |`),
  '',
].join('\n');
fs.writeFileSync(path.join(root, 'content/LICENSES.md'), md);
console.log(`créditos: ${content.length} fuente(s) de contenido, ${libraries.length} bibliotecas, ${sounds.files.length} sonidos`);
