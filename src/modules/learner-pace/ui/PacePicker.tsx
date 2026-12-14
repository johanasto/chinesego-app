// Selector de ritmo con la fecha estimada (US3, RF-02). Sirve para la bienvenida y los ajustes.
// Cada opción es un "radio" con todo en texto: nombre, nuevos al día, minutos y fechas.
import { Pressable, View } from 'react-native';

import { AppText, borderWidths, minTouchTarget, radii, spacing, useTheme } from '../../design-system';
import type { PacePlan } from '../application/paceService';
import type { FinishEstimate, PaceName } from '../domain/pace';
import { formatLongDate } from './formatDate';

export const PACE_LABELS: Record<PaceName, string> = { relajado: 'Relajado', estandar: 'Estándar', intensivo: 'Intensivo' };

const finish = (level: string, estimate: FinishEstimate) =>
  estimate.kind === 'done' ? `${level}: ¡ya lo viste todo!` : `${level}: ${formatLongDate(estimate.date)}`;

type Props = { plan: PacePlan; onChoose: (pace: PaceName) => void; disabled?: boolean };

export function PacePicker({ plan, onChoose, disabled }: Props) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: spacing.md }}>
      <View accessibilityRole="radiogroup" accessibilityLabel="Ritmo de estudio" style={{ gap: spacing.md }}>
        {plan.options.map(({ pace, hsk1, hsk4 }) => {
          const selected = pace.name === plan.current;
          const name = PACE_LABELS[pace.name];
          const detail = `${pace.newPerDay} nuevos al día · ${pace.minMinutes}–${pace.maxMinutes} min`;
          return (
            <Pressable
              key={pace.name}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected, disabled }}
              aria-checked={selected}
              accessibilityLabel={`${name}${selected ? ', elegido' : ''}. ${detail}. Terminarías ${finish('HSK 1', hsk1)}; ${finish('HSK 4', hsk4)}.`}
              disabled={disabled}
              onPress={() => onChoose(pace.name)}
              style={({ pressed }) => ({
                minHeight: minTouchTarget,
                padding: spacing.lg,
                gap: spacing.xs,
                borderRadius: radii.md,
                borderWidth: selected ? borderWidths.strong : borderWidths.hairline,
                borderColor: selected ? colors.primary : colors.borderStrong,
                backgroundColor: colors.surfaceRaised,
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm }}>
                <AppText variant="title">{name}</AppText>
                {selected ? (
                  <AppText weight="bold" color="primary">
                    ✓ Elegido
                  </AppText>
                ) : null}
              </View>
              <AppText color="textSecondary">{detail}</AppText>
              <AppText>{finish('HSK 1', hsk1)}</AppText>
              <AppText>{finish('HSK 4', hsk4)}</AppText>
            </Pressable>
          );
        })}
      </View>
      <AppText color="textSecondary" variant="caption">
        Calculado estudiando {plan.daysPerWeek} {plan.daysPerWeek === 1 ? 'día' : 'días'} por semana. Es una estimación: los
        repasos pueden alargarlo un poco, y puedes cambiar de ritmo cuando quieras.
      </AppText>
    </View>
  );
}
