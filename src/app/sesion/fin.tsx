// Pantalla "Fin de sesión" (US1, RF-10): resumen informativo, sin presión.
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { useServices } from '../../app-shell/Providers';
import { AppText, Button, Card, Seal, spacing } from '../../modules/design-system';
import type { SealView } from '../../modules/progress';

type Summary = { total: number; reviews: number; fresh: number; spoken: number; tomorrow: number; stamped: readonly SealView[] };

export default function SessionEndScreen() {
  const router = useRouter();
  const { auth, study, progress, feedback } = useServices();
  const [summary, setSummary] = useState<Summary | null>(null);

  useEffect(() => {
    (async () => {
      const learner = await auth.currentLearner();
      const session = await study.today(learner);
      // Si se llega aquí sin haber terminado la sesión (enlace directo, historial), no se
      // celebra nada: se vuelve a Hoy (defecto D-02 de docs/defectos.md).
      if (session.status !== 'completed') {
        router.replace('/');
        return;
      }
      const count = (kind: string) => session.activities.filter((a) => a.kind === kind).length;
      // US6: sellos estampados en esta sesión (nada si se ocultan, RF-19).
      const stamped = session.startedAt === null ? [] : await progress.stampedSince(learner, session.startedAt);
      feedback.cue(stamped.length > 0 ? 'seal' : 'session_done'); // un solo sonido: el más importante
      setSummary({
        total: session.cursor,
        reviews: count('review'),
        fresh: count('new'),
        spoken: count('production'),
        tomorrow: await study.dueTomorrow(learner),
        stamped,
      });
    })();
  }, [auth, study, progress, feedback, router]);

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: spacing.xl, gap: spacing.lg }}>
      {summary ? (
        <AppText variant="display" accessibilityRole="header">
          ¡Sesión completada!
        </AppText>
      ) : null}
      {summary ? (
        <Card>
          <View style={{ gap: spacing.sm }}>
            <AppText>{summary.total} actividades hechas</AppText>
            <AppText color="textSecondary">
              {summary.reviews} repasos · {summary.fresh} nuevos · {summary.spoken} dichos en voz alta
            </AppText>
            <AppText variant="bodyLarge">Mañana: {summary.tomorrow} repasos</AppText>
          </View>
        </Card>
      ) : (
        <AppText color="textSecondary">Guardando…</AppText>
      )}
      {summary?.stamped.map(({ unit }) => (
        <Card key={unit.id}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
            <Seal place={unit.sealPlace} status="stamped" visual={1} animate />
            <AppText variant="bodyLarge" accessibilityRole="alert" style={{ flex: 1 }}>
              ¡Unidad {unit.order} dominada! Sello de {unit.sealPlace} estampado.
            </AppText>
          </View>
        </Card>
      ))}
      <Button label="Volver a Hoy" onPress={() => router.replace('/')} />
    </ScrollView>
  );
}
