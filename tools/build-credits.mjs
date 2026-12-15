// Créditos y licencias (T062, RF-03.3) a partir de datos reales, sin escribir nada a mano:
// - contenido: la fuente y la licencia de cada ítem y ejemplo del paquete que lleva la app;
// - voces: content/packs/hsk1/voces.json (RF-11.2);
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

const PACK = 'content/packs/hsk1';
const items = JSON.parse(read(`${PACK}/items.json`));
const groups = new Map();
const count = (source, license) => {
  const key = `${source}\u0000${license}`;
  groups.set(key, (groups.get(key) ?? 0) + 1);
};
for (const item of items) {
  count(item.fuente, item.licencia);
  for (const example of item.ejemplos) {
    count(example.fuente.startsWith('Tatoeba') ? 'Tatoeba (ejemplos)' : `${example.fuente} (ejemplos)`, example.licencia);
  }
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
  voices: JSON.parse(read(`${PACK}/voces.json`)).map((v) => ({ name: v.nombre, engine: v.motor, license: v.licencia })),
  libraries,
};
fs.writeFileSync(path.join(root, 'src/app-shell/credits.json'), `${JSON.stringify(credits, null, 2)}\n`);

const md = [
  '# Licencias del contenido',
  '',
  `Generado por \`tools/build-credits.mjs\` a partir del paquete \`${PACK}\` (detalle en su LICENSES.md).`,
  'No se edita a mano.',
  '',
  '| Fuente | Licencia | Textos |',
  '|---|---|---|',
  ...content.map((c) => `| ${c.source} | ${c.license} | ${c.items} |`),
  '',
].join('\n');
fs.writeFileSync(path.join(root, 'content/LICENSES.md'), md);
console.log(`créditos: ${content.length} fuente(s) de contenido, ${libraries.length} bibliotecas, ${sounds.files.length} sonidos`);
