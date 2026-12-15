// Búsqueda de secretos (T080, RNF-05): ninguna clave ni token en el repositorio ni en el
// bundle de la web. Revisa los archivos que sigue git y, si existe, `dist/` (lo que se publica).
// Uso: node tools/check-secrets.mjs   (sale con 1 si encuentra algo)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Patrones de secretos conocidos. Se buscan valores, no nombres de variables. */
export const PATTERNS = [
  ['clave privada', /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY( BLOCK)?-----/],
  ['token de GitHub', /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{60,})\b/],
  ['clave de AWS', /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ['clave de Google', /\bAIza[0-9A-Za-z_-]{35}\b/],
  ['token de Slack', /\bxox[abprs]-[0-9A-Za-z-]{10,}\b/],
  ['clave de Stripe', /\b(?:sk|rk)_live_[0-9A-Za-z]{20,}\b/],
  ['clave de Anthropic u OpenAI', /\bsk-(?:ant-)?[A-Za-z0-9_-]{32,}\b/],
  ['token de Expo', /\bEXPO_TOKEN\s*[=:]\s*['"]?[A-Za-z0-9_-]{20,}/],
  ['JWT', /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
  [
    'contraseña o clave escrita en el código',
    /\b(?:password|passwd|secret|api[_-]?key|access[_-]?token|auth[_-]?token)\b\s*[=:]\s*['"][^'"\s]{12,}['"]/i,
  ],
];

/** Archivos que nunca deben estar en el repositorio (mismo criterio que .gitignore). */
export const FORBIDDEN_FILES = [/(^|\/)\.env(\..*)?$/, /\.(keystore|jks|p8|p12|pem|key|mobileprovision)$/, /(^|\/)credentials\.json$/];

const BINARY = /\.(png|jpe?g|gif|webp|ico|opus|wav|mp3|m4a|ogg|wasm|ttf|otf|woff2?|gz|bz2|zip|db|sqlite)$/i;
const MAX_BYTES = 8 * 1024 * 1024;

/** Hallazgos en un texto: [{ file, line, kind }]. No devuelve el valor, para no repetirlo. */
export const findSecrets = (text, file) => {
  const found = [];
  text.split('\n').forEach((line, index) => {
    for (const [kind, pattern] of PATTERNS) if (pattern.test(line)) found.push({ file, line: index + 1, kind });
  });
  return found;
};

export const forbiddenFile = (file) => FORBIDDEN_FILES.some((pattern) => pattern.test(file));

const walk = (dir) =>
  fs.existsSync(dir)
    ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]))
    : [];

const main = () => {
  const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
  const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
  const published = walk(path.join(root, 'dist')).map((f) => path.relative(root, f));
  const problems = tracked.filter(forbiddenFile).map((file) => ({ file, line: 0, kind: 'archivo que no debe subirse' }));
  let scanned = 0;
  for (const file of [...tracked, ...published]) {
    const full = path.join(root, file);
    if (BINARY.test(file) || !fs.existsSync(full) || fs.statSync(full).size > MAX_BYTES) continue;
    problems.push(...findSecrets(fs.readFileSync(full, 'utf8'), file));
    scanned++;
  }
  for (const p of problems) console.log(`SECRETO ${p.file}${p.line ? `:${p.line}` : ''} · ${p.kind}`);
  console.log(`secretos: ${scanned} archivos revisados (${published.length ? 'con dist/' : 'sin dist/'}), ${problems.length} hallazgos`);
  process.exitCode = problems.length ? 1 : 0;
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
