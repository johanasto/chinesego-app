// Colores de docs/design-system.md. Único lugar del código con valores de color
// (la regla de lint lo impone). Los colores de tono son exclusivos de los tonos.
export type ThemeName = 'claro' | 'oscuro';

export type ColorTokens = {
  readonly bg: string;
  readonly surfaceRaised: string;
  readonly border: string;
  readonly borderStrong: string;
  readonly text: string;
  readonly textSecondary: string;
  readonly primary: string;
  readonly onPrimary: string;
  readonly farolFill: string;
  readonly farolText: string;
  readonly onFarol: string;
  readonly seal: string;
  readonly onSeal: string;
  readonly tone1: string;
  readonly tone2: string;
  readonly tone3: string;
  readonly tone4: string;
  readonly toneNeutral: string;
};

export const colors: Readonly<Record<ThemeName, ColorTokens>> = {
  claro: {
    bg: '#E9EEEB',
    surfaceRaised: '#F7F9F8',
    border: '#C9D2CE',
    borderStrong: '#6F7C78',
    text: '#1B1F22',
    textSecondary: '#55605C',
    primary: '#1F4A46',
    onPrimary: '#E9EEEB',
    farolFill: '#E0B45A',
    farolText: '#7E5605',
    onFarol: '#3A2A08',
    seal: '#B5352B',
    onSeal: '#F3E9E4',
    tone1: '#9C2257',
    tone2: '#64449A',
    tone3: '#2E6B4F',
    tone4: '#2A4A7A',
    toneNeutral: '#6A5D48',
  },
  oscuro: {
    bg: '#1C2530',
    surfaceRaised: '#26313E',
    border: '#44505E',
    borderStrong: '#7D8A99',
    text: '#E8E4DA',
    textSecondary: '#A7A29A',
    primary: '#8FCFC0',
    onPrimary: '#10302B',
    farolFill: '#E0B45A',
    farolText: '#E0B45A',
    onFarol: '#3A2A08',
    seal: '#D9584C',
    onSeal: '#1C2530',
    tone1: '#F08A7E',
    tone2: '#B9A2F0',
    tone3: '#7CC4A0',
    tone4: '#8EB4F0',
    toneNeutral: '#A7A29A',
  },
};

export type Tone = 1 | 2 | 3 | 4 | 5;

export const toneColor = (theme: ColorTokens, tone: Tone): string =>
  ({ 1: theme.tone1, 2: theme.tone2, 3: theme.tone3, 4: theme.tone4, 5: theme.toneNeutral })[tone];
