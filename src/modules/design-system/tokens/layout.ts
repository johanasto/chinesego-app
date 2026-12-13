// Espaciado, radios, objetivos táctiles y movimiento.
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radii = { sm: 6, md: 12, lg: 20, pill: 999 } as const;
/** Mínimo de RNF-13 (48 dp). */
export const minTouchTarget = 48;
export const borderWidths = { hairline: 1, strong: 2 } as const;
/** Duraciones en ms. "Reducir movimiento" sustituye todo por fundidos de `fade`. */
export const motion = { fade: 150, short: 200, ink: 350, sealStamp: 320 } as const;
