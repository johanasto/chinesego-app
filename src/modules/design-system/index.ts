// API pública del módulo "design-system".
export { AppText } from './components/AppText';
export { Button } from './components/Button';
export { Card } from './components/Card';
export { ChoiceGroup, type Choice } from './components/ChoiceGroup';
export { HanziWithPinyin, type Syllable } from './components/HanziWithPinyin';
export { ProgressBar } from './components/ProgressBar';
export { Seal, type SealLook } from './components/Seal';
export { Tag } from './components/Tag';
export { TextField } from './components/TextField';
export { Toggle } from './components/Toggle';
export { resolveTheme, type ThemePreference } from './theme/resolveTheme';
export { ThemeProvider, useTheme, type Theme } from './theme/ThemeProvider';
export * from './tokens';
export { createFeedback } from './feedback/createFeedback';
export { decideFeedback, type FeedbackKind, type HapticStrength, type SoundName } from './feedback/decideFeedback';
export type { FeedbackPort, FeedbackSignals, HapticOutput, SoundOutput } from './feedback/feedbackPort';
