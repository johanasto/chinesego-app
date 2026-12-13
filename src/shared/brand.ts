// Tipos de marca: impiden mezclar, por ejemplo, un ItemId con un UnitId (glosario del dominio).
declare const brand: unique symbol;
export type Brand<T, Name extends string> = T & { readonly [brand]: Name };

export type LearnerId = Brand<string, 'LearnerId'>;
export type ItemId = Brand<string, 'ItemId'>;
export type UnitId = Brand<string, 'UnitId'>;
export type SessionId = Brand<string, 'SessionId'>;

/** Milisegundos UTC. */
export type Instant = Brand<number, 'Instant'>;
/** Fecha local del teléfono, `YYYY-MM-DD`. */
export type LocalDate = Brand<string, 'LocalDate'>;

export const asLearnerId = (value: string) => value as LearnerId;
export const asItemId = (value: string) => value as ItemId;
export const asUnitId = (value: string) => value as UnitId;
export const asSessionId = (value: string) => value as SessionId;
export const asInstant = (value: number) => value as Instant;
