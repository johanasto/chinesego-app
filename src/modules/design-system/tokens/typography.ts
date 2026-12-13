// Tipografía (docs/design-system.md). Los nombres son los de las fuentes recortadas y
// renombradas en T019 (las licencias de LXGW WenKai y Noto reservan su nombre).
// Hasta que T019 las genere, el sistema usa su fuente por defecto.
export const fontFamilies = {
  study: 'MDC Kai', // LXGW WenKai recortada: texto de estudio
  ui: 'MDC Sans', // Noto Sans SC recortada: interfaz
  brush: 'MDC Pincel', // Ma Shan Zheng recortada: titulares decorativos y sellos
} as const;

export const fontSizes = {
  caption: 13,
  body: 16,
  bodyLarge: 18,
  title: 22,
  display: 28,
  hanzi: 40,
  hanziHero: 64,
  seal: 24, // mínimo para que el texto del sello cuente como "texto grande" (contraste ≥ 3)
} as const;

export const lineHeights = { tight: 1.2, normal: 1.45 } as const;
