// Créditos generados por tools/build-credits.mjs (T062). Aquí solo se les da tipo.
import data from './credits.json';

export type Credits = {
  readonly content: readonly { source: string; license: string; items: number }[];
  readonly sounds: { readonly files: readonly string[]; readonly license: string; readonly origin: string };
  readonly fonts: string;
  /** null mientras la app no tenga voz (T075). */
  readonly voice: { readonly name: string; readonly license: string } | null;
  readonly libraries: readonly { name: string; version: string; license: string }[];
};

export const credits: Credits = data as Credits;
