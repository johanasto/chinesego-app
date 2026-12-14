// Pantalla "Progreso" (US6; RF-10, RF-14, RF-15, RF-19). Todo informativo: sin XP, sin
// rachas que se rompen y sin mensajes de pérdida. Con "ocultar constancia y sellos" solo
// queda lo que ya sabes.
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ScrollView, View, type ScrollViewInstance } from 'react-native';

import { useServices } from '../app-shell/Providers';
import { AppText, Button, Card, Seal, borderWidths, radii, spacing, useTheme } from '../modules/design-system';
import type { HeatCell, ProgressOverview } from '../modules/progress';

type State = { kind: 'loading' } | { kind: 'error'; message: string } | { kind: 'ready'; overview: ProgressOverview };

const SEAL_STATUS = { stamped: 'estampado', in_progress: 'en curso', upcoming: 'por venir' } as const;

export default function ProgressScreen() {
  const router = useRouter();
  const { auth, progress } = useServices();
  const [state, setState] = useState<State>({ kind: 'loading' });

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        try {
          const overview = await progress.overview(await auth.currentLearner());
          if (active) setState({ kind: 'ready', overview });
        } catch (error) {
          if (active) setState({ kind: 'error', message: String(error) });
        }
      })();
      return () => {
        active = false;
      };
    }, [auth, progress]),
  );

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.xl, gap: spacing.lg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md }}>
        <AppText variant="title" accessibilityRole="header">
          Tu progreso
        </AppText>
        <Button label="Volver" variant="secondary" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      </View>
      {state.kind === 'loading' ? <AppText color="textSecondary">Cargando…</AppText> : null}
      {state.kind === 'error' ? <AppText accessibilityRole="alert">No se pudo cargar tu progreso. Detalle: {state.message}</AppText> : null}
      {state.kind === 'ready' ? <Overview overview={state.overview} /> : null}
    </ScrollView>
  );
}

function Overview({ overview }: { overview: ProgressOverview }) {
  const { gamification } = overview;
  return (
    <>
      <Card>
        <View style={{ gap: spacing.sm }}>
          <AppText weight="bold">Lo que ya sabes</AppText>
          {overview.recognizedByLevel.map(({ level, recognized, total }) => (
            <AppText key={level}>
              HSK {level}: reconoces de oído {recognized} de {total}
            </AppText>
          ))}
          <AppText>{overview.streetPhrases} frases que dirías en la calle</AppText>
          <AppText>{overview.spokenMinutes} minutos hablando en voz alta</AppText>
          <AppText color="textSecondary" variant="caption">
            Cuenta lo que recordaste en un repaso de otro día, no lo recién aprendido.
          </AppText>
        </View>
      </Card>

      {gamification ? (
        <>
          <Card>
            <View style={{ gap: spacing.sm }}>
              <AppText weight="bold">{gamification.consistency.isNewWeek ? 'Nueva semana' : 'Esta semana'}</AppText>
              <AppText>
                {gamification.consistency.thisWeek.daysStudied} de {gamification.minDaysPerWeek} días
                {gamification.consistency.thisWeek.consistent ? ': semana constante' : ''}
              </AppText>
              <AppText color="textSecondary">Semanas constantes en total: {gamification.consistency.consistentWeeks}</AppText>
              <Heatmap weeks={gamification.heatmap} />
            </View>
          </Card>

          <Card>
            <View style={{ gap: spacing.md }}>
              <AppText weight="bold" lang="zh-CN">
                Sellos de 北京
              </AppText>
              {gamification.seals.length === 0 ? <AppText color="textSecondary">Aún no hay unidades en este contenido.</AppText> : null}
              {gamification.seals.map(({ unit, seal, visual }, i) => (
                <View key={unit.id} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
                  <Seal place={unit.sealPlace} status={seal.status} visual={visual} tilt={i % 2 === 0 ? -4 : 3} />
                  <View style={{ flex: 1, gap: spacing.xs }}>
                    <AppText>Unidad {unit.order}</AppText>
                    <AppText color="textSecondary">
                      {SEAL_STATUS[seal.status]}
                      {seal.status === 'in_progress' ? ` · ${Math.round(seal.progress * 100)} % recordado` : ''}
                    </AppText>
                  </View>
                </View>
              ))}
            </View>
          </Card>
        </>
      ) : null}
    </>
  );
}

const CELL = 10;

/**
 * Mapa de calor del año. La cifra de días va en texto: el color nunca es la única pista.
 * La cuadrícula es decorativa para un lector de pantalla (ya oye la cifra), así que se oculta.
 */
function Heatmap({ weeks }: { weeks: HeatCell[][] }) {
  const { colors } = useTheme();
  // Se abre mostrando la semana de hoy (a la derecha); las anteriores se ven deslizando.
  const scroll = useRef<ScrollViewInstance>(null);
  const studied = weeks.flat().filter((c) => c.level > 0).length;
  return (
    <View style={{ gap: spacing.xs }}>
      <AppText color="textSecondary" variant="caption">
        Días estudiados en el último año: {studied}
      </AppText>
      <ScrollView
        ref={scroll}
        horizontal
        aria-hidden
        importantForAccessibility="no-hide-descendants"
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}
        contentContainerStyle={{ gap: 2 }}
      >
        {weeks.map((week) => (
          <View key={week[0]?.date ?? 'vacía'} style={{ gap: 2 }}>
            {week.map((cell) => (
              <View
                key={cell.date}
                testID={`heat-${cell.date}`}
                style={{
                  width: CELL,
                  height: CELL,
                  borderRadius: radii.sm / 3,
                  borderWidth: cell.level === 0 ? borderWidths.hairline : 0,
                  borderColor: colors.borderStrong,
                  backgroundColor: cell.level === 0 ? 'transparent' : colors.primary,
                  opacity: cell.level === 0 ? 1 : [1, 0.45, 0.7, 1][cell.level],
                }}
              />
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
