// Paquete de DESARROLLO a partir de la semilla: permite probar la sesión antes de tener el
// contenido real (Fase 4+). No tiene audio (la app muestra el aviso "sin audio") y conserva
// el estado de revisión de cada ítem. Uso: node tools/build-dev-pack.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const seed = fs.readFileSync(path.join(root, 'content/seed/chunks-semilla.jsonl'), 'utf8').replace(/^﻿/, '');
const items = seed
  .split('\n')
  .filter((line) => line.trim())
  .map((line) => {
    const { duda, ...item } = JSON.parse(line);
    void duda;
    return { tipo: 'chunk', fuente: 'semilla del autor', licencia: 'CC BY-SA 4.0', ejemplos: [], ...item };
  });
// Una unidad de desarrollo con los ítems de nivel 1 (RF-14: 8–12 ítems), para ver y probar
// los sellos (US6). El lugar del sello es PROVISIONAL: el reparto real de unidades y lugares
// de 北京 se decide con el contenido de HSK 1.
const level1 = items.filter((item) => item.nivel === 1).map((item) => item.id);
if (level1.length < 8 || level1.length > 12) throw new Error(`La unidad de desarrollo necesita 8–12 ítems y hay ${level1.length}`);
const units = [{ id: 'hsk1-u01', nivel: 1, orden: 1, items: level1, sello_ciudad: 'beijing', sello_lugar: '胡同' }];
for (const item of items) if (level1.includes(item.id)) item.unidad = 'hsk1-u01';
const pack = { version: 'dev-semilla', items, units };
fs.writeFileSync(path.join(root, 'content/packs/dev/pack.json'), `${JSON.stringify(pack, null, 1)}\n`);
console.log(`Paquete de desarrollo: ${items.length} ítems, ${units.length} unidad`);
