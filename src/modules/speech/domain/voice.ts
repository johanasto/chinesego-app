// Qué voz suena (RF-11.2): la elegida en Ajustes si ese audio existe en ella; si no, la voz
// por defecto del paquete; si tampoco, la primera disponible. Nunca se queda en silencio
// mientras haya alguna voz.
export const pickVoice = (available: readonly string[], wanted: string | null, fallback: string): string | null => {
  if (wanted !== null && available.includes(wanted)) return wanted;
  if (available.includes(fallback)) return fallback;
  return available[0] ?? null;
};
