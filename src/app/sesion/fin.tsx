// Pantalla "Fin de sesión" (US1, RF-10): resumen informativo, sin presión.
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { useServices } from '../../app-shell/Providers';
import { AppText, Button, Card, spacing } from '../../modules/design-system';

type Summary = { total: number; reviews: number; fresh: number; spoken: number; tomorrow: number };

export default function SessionEndScreen() {
  const router = useRouter();
  const { auth, study } = useServices();
  const [summary, setSummary] = useState<Summary | null>(null);

  useEffect(() => {
    (async () => {
      const learner = await auth.currentLearner();
      const session = await study.today(learner);
      const count = (kind: string) => session.activities.filter((a) => a.kind === kind).length;
      setSummary({
        total: session.cursor,
        reviews: count('review'),
        fresh: count('new'),
        spoken: count('production'),
        tomorrow: await study.dueTomorrow(learner),
      });
    })();
  }, [auth, study]);

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: spacing.xl, gap: spacing.lg }}>
      <AppText variant="display" accessibilityRole="header">
        ¡Sesión completada!
      </AppText>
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
      <Button label="Volver a Hoy" onPress={() => router.replace('/')} />
    </ScrollView>
  );
}
