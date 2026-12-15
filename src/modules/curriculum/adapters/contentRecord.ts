// Traduce el formato de los archivos de contenido (campos en español, content/schema/)
// al modelo del dominio. El paquete ya se validó al generarse; aquí se comprueba lo mínimo
// para no mostrar nunca un ítem roto (defensa en profundidad).
import { asItemId, asUnitId, err, ok, type Result } from '../../../shared';
import type { AudioRef, Example, Item, ItemKind, Level, Unit, Voice } from '../domain/item';

type Raw = Record<string, unknown>;

const LEVELS = new Set([1, 2, 3, 4]);
const REGISTERS = new Set(['estandar', 'neutro', 'coloquial', 'internet']);
const REGIONS = new Set(['general', 'norte', 'norte-pekin', 'sur']);
const CURRENCIES = new Set(['estable', 'de-moda', 'en-declive']);
const STATUSES = new Set(['borrador-ia', 'revisado-ia', 'revisado-humano', 'verificado-nativo']);
const FUNCTIONS = new Set([
  'reaccion', 'acuerdo', 'muletilla', 'conector', 'cortesia', 'situacional', 'particula', 'tratamiento', 'chengyu',
]);

const str = (raw: Raw, key: string): string | null => (typeof raw[key] === 'string' ? (raw[key] as string) : null);

const audioFrom = (value: unknown): AudioRef | null => {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Raw;
  const file = str(raw, 'archivo');
  const durations = raw.duracion_ms;
  if (!file || !durations || typeof durations !== 'object' || Array.isArray(durations)) return null;
  const entries = Object.entries(durations as Raw);
  const valid = entries.every(([, ms]) => typeof ms === 'number' && Number.isFinite(ms) && ms > 0);
  if (entries.length === 0 || !valid) return null;
  return { file, durationsMs: Object.fromEntries(entries) as Record<string, number>, synthetic: true };
};

const GENDERS = new Set(['mujer', 'hombre']);

export const voiceFromRecord = (raw: Raw): Result<Voice, string> => {
  const [id, name, gender, engine, license] = ['id', 'nombre', 'genero', 'motor', 'licencia'].map((k) => str(raw, k));
  if (!id || !/^[a-z0-9-]+$/.test(id)) return err('voz sin id válido');
  if (!name || !engine || !license) return err(`voz ${id}: faltan nombre, motor o licencia`);
  if (!gender || !GENDERS.has(gender)) return err(`voz ${id}: género`);
  if (typeof raw.por_defecto !== 'boolean') return err(`voz ${id}: por_defecto`);
  return ok({ id, name, gender: gender as Voice['gender'], engine, license, isDefault: raw.por_defecto });
};

const exampleFrom = (value: unknown): Example | null => {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Raw;
  const [hanzi, pinyin, pinyinSpoken, es] = [str(raw, 'hanzi'), str(raw, 'pinyin'), str(raw, 'pinyin_habla'), str(raw, 'es')];
  if (!hanzi || !pinyin || !pinyinSpoken || !es) return null;
  return { hanzi, pinyin, pinyinSpoken, es, source: str(raw, 'fuente') ?? '', license: str(raw, 'licencia') ?? '', audio: audioFrom(raw.audio) };
};

export const itemFromRecord = (raw: Raw): Result<Item, string> => {
  const id = str(raw, 'id');
  if (!id) return err('sin id');
  const required = ['hanzi', 'pinyin', 'pinyin_habla', 'es', 'literal', 'uso'] as const;
  const missing = required.filter((key) => !str(raw, key));
  if (missing.length > 0) return err(`faltan ${missing.join(', ')}`);
  if (!LEVELS.has(raw.nivel as number)) return err('nivel fuera de 1–4');
  if (!REGISTERS.has(raw.registro as string)) return err('registro desconocido');
  if (!REGIONS.has(raw.region as string)) return err('región desconocida');
  if (!CURRENCIES.has(raw.vigencia as string)) return err('vigencia desconocida');
  if (!STATUSES.has(raw.estado as string)) return err('estado desconocido');
  const fn = str(raw, 'funcion');
  if (fn !== null && !FUNCTIONS.has(fn)) return err('función desconocida');
  const kind: ItemKind = raw.tipo === 'palabra' || id.startsWith('w') ? 'word' : 'chunk';
  const book = str(raw, 'libro');
  const unit = str(raw, 'unidad');
  return ok({
    id: asItemId(id),
    kind,
    hanzi: str(raw, 'hanzi')!,
    pinyin: str(raw, 'pinyin')!,
    pinyinSpoken: str(raw, 'pinyin_habla')!,
    es: str(raw, 'es')!,
    literal: str(raw, 'literal')!,
    usage: str(raw, 'uso')!,
    bookEquivalent: book ? book : null,
    level: raw.nivel as Level,
    levelException: str(raw, 'nivel_excepcion'),
    register: raw.registro as Item['register'],
    region: raw.region as Item['region'],
    currency: raw.vigencia as Item['currency'],
    function: fn as Item['function'],
    reviewStatus: raw.estado as Item['reviewStatus'],
    reviewedAt: str(raw, 'revisado_en'),
    source: str(raw, 'fuente') ?? '',
    license: str(raw, 'licencia') ?? '',
    audio: audioFrom(raw.audio),
    examples: Array.isArray(raw.ejemplos) ? raw.ejemplos.map(exampleFrom).filter((e): e is Example => e !== null) : [],
    unitId: unit ? asUnitId(unit) : null,
  });
};

export const unitFromRecord = (raw: Raw): Result<Unit, string> => {
  const id = str(raw, 'id');
  if (!id) return err('unidad sin id');
  if (!LEVELS.has(raw.nivel as number)) return err('nivel fuera de 1–4');
  if (!Array.isArray(raw.items) || raw.items.some((x) => typeof x !== 'string')) return err('items no válidos');
  return ok({
    id: asUnitId(id),
    level: raw.nivel as Level,
    order: typeof raw.orden === 'number' ? raw.orden : 0,
    itemIds: (raw.items as string[]).map(asItemId),
    sealCity: 'beijing',
    sealPlace: str(raw, 'sello_lugar') ?? '',
  });
};
