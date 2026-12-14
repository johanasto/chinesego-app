// Etiquetas del ítem (RF-03): registro, región, vigencia, nivel y estado de revisión.
import { View } from 'react-native';

import { spacing, Tag } from '../../design-system';
import type { Item } from '../domain/item';
import { needsStatusNotice } from '../domain/item';
import { CURRENCY_LABELS, levelLabel, REGION_LABELS, REGISTER_LABELS, STATUS_LABELS } from './labels';

type Props = { item: Item; compact?: boolean };

/** `compact` (dentro de un ejercicio): solo lo que cambia cómo usar el ítem y su estado. */
export function ItemTags({ item, compact }: Props) {
  const colloquial = item.register === 'coloquial' || item.register === 'internet';
  const tags: { key: string; label: string; a11y: string; tone: 'neutral' | 'farol' }[] = [];
  if (!compact || colloquial) {
    tags.push({ key: 'reg', label: REGISTER_LABELS[item.register], a11y: `Registro: ${REGISTER_LABELS[item.register]}`, tone: colloquial ? 'farol' : 'neutral' });
  }
  if (!compact) {
    tags.push({ key: 'region', label: REGION_LABELS[item.region], a11y: `Región: ${REGION_LABELS[item.region]}`, tone: 'neutral' });
    tags.push({ key: 'cur', label: CURRENCY_LABELS[item.currency], a11y: `Vigencia: ${CURRENCY_LABELS[item.currency]}`, tone: 'neutral' });
    tags.push({ key: 'lvl', label: levelLabel(item.level), a11y: `Nivel: ${levelLabel(item.level)}`, tone: 'neutral' });
  }
  if (compact && needsStatusNotice(item)) {
    tags.push({ key: 'st', label: STATUS_LABELS[item.reviewStatus], a11y: `Estado: ${STATUS_LABELS[item.reviewStatus]}`, tone: 'neutral' });
  }
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
      {tags.map((t) => (
        <Tag key={t.key} label={t.label} tone={t.tone} accessibilityLabel={t.a11y} />
      ))}
    </View>
  );
}
