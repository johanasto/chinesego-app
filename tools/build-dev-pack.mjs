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
const pack = { version: 'dev-semilla', items, units: [] };
fs.writeFileSync(path.join(root, 'content/packs/dev/pack.json'), `${JSON.stringify(pack, null, 1)}\n`);
console.log(`Paquete de desarrollo: ${items.length} ítems`);
