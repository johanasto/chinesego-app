// Créditos generados por tools/build-credits.mjs (T062). Aquí solo se les da tipo.
import data from './credits.json';

export type Credits = {
  readonly content: readonly { source: string; license: string; items: number }[];
  readonly sounds: { readonly files: readonly string[]; readonly license: string; readonly origin: string };
  readonly fonts: string;
  /** Voces sintéticas del audio (RF-11.2); vacío si el paquete no trae audio. */
  readonly voices: readonly { readonly name: string; readonly engine: string; readonly license: string }[];
  readonly libraries: readonly { name: string; version: string; license: string }[];
};

export const credits: Credits = data as Credits;
