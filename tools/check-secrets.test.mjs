// Pruebas de la búsqueda de secretos (T080). Uso: node --test tools/
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { findSecrets, forbiddenFile } from './check-secrets.mjs';

// Los ejemplos se arman por partes para que este archivo no parezca un secreto real.
const fake = (...parts) => parts.join('');

test('detecta claves y tokens conocidos', () => {
  const samples = [
    fake('-----BEGIN ', 'PRIVATE KEY-----'),
    fake('ghp_', 'a'.repeat(36)),
    fake('AKIA', 'ABCDEFGHIJKLMNOP'),
    fake('AIza', 'b'.repeat(35)),
    fake('sk-ant-', 'c'.repeat(40)),
    fake('EXPO_TOKEN=', 'd'.repeat(30)),
    fake('const apiKey = "', 'e'.repeat(20), '"'),
    fake('eyJ', 'f'.repeat(12), '.eyJ', 'g'.repeat(12), '.', 'h'.repeat(12)),
  ];
  for (const sample of samples) assert.equal(findSecrets(sample, 'x').length, 1, sample.slice(0, 12));
});

test('no da falsos positivos con texto normal del proyecto', () => {
  const normal = [
    "const password = useState('');",
    'secret: string; // nombre del campo, sin valor',
    'Clave de firma: se respalda en 2 lugares (RNF-08).',
    "registro: 'internet', sk-learn",
    'api_key = process.env.API_KEY',
  ];
  for (const line of normal) assert.deepEqual(findSecrets(line, 'x'), [], line);
});

test('indica archivo y línea, sin repetir el valor', () => {
  const [hit] = findSecrets(`uno\n${fake('ghp_', 'z'.repeat(40))}`, 'src/a.ts');
  assert.deepEqual(hit, { file: 'src/a.ts', line: 2, kind: 'token de GitHub' });
});

test('archivos que nunca deben subirse', () => {
  for (const f of ['.env', 'app/.env.local', 'release.keystore', 'a/b.jks', 'credentials.json', 'cert.pem']) assert.ok(forbiddenFile(f), f);
  for (const f of ['src/env.ts', 'docs/keys.md', 'credentials.md']) assert.ok(!forbiddenFile(f), f);
});
