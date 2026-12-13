// Ejecuta Python del entorno del pipeline (tools/content-pipeline/.venv) en Windows o Linux/macOS.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const venv = join('tools', 'content-pipeline', '.venv');
const python = [join(venv, 'Scripts', 'python.exe'), join(venv, 'bin', 'python')].find(existsSync);
if (!python) {
  console.error('Falta el entorno de Python del pipeline. Créalo con:\n  python -m venv tools/content-pipeline/.venv\n  e instala tools/content-pipeline/requirements.txt');
  process.exit(1);
}
const result = spawnSync(python, process.argv.slice(2), { stdio: 'inherit' });
process.exit(result.status ?? 1);
