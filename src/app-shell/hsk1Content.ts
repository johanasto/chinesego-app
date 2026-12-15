// Paquete de contenido HSK 1 incluido en la app (T076b): ítems, unidades, voces y audio.
import type { AudioSource } from 'expo-audio';

import items from '../../content/packs/hsk1/items.json';
import meta from '../../content/packs/hsk1/meta.json';
import units from '../../content/packs/hsk1/units.json';
import voices from '../../content/packs/hsk1/voces.json';
import type { ContentPackData } from '../modules/curriculum/adapters/jsonContentRepository';
import { HSK1_AUDIO } from './generated/hsk1Audio';

export const HSK1_PACK: ContentPackData = {
  version: meta.version,
  items: items as readonly Record<string, unknown>[],
  units: units as readonly Record<string, unknown>[],
  voices: voices as readonly Record<string, unknown>[],
};

/** La voz por defecto del paquete (voces.json garantiza que hay una sola). */
export const HSK1_DEFAULT_VOICE: string = voices.find((v) => v.por_defecto)?.id ?? voices[0]!.id;

/** «audio/w147.opus» + voz → el recurso empaquetado; null si ese audio no está. */
export const resolveHsk1Audio = (file: string, voice: string, map: Readonly<Record<string, AudioSource>> = HSK1_AUDIO): AudioSource | null =>
  map[`${voice}/${file.replace(/^audio\//, '')}`] ?? null;
