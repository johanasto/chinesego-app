// Pantalla "Ajustes" (contracts/pantallas.md). Por ahora solo el ritmo (US3, T044);
// el resto de ajustes llega en la Fase 9 (T061).
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { useServices } from '../../app-shell/Providers';
import { AppText, Button, spacing } from '../../modules/design-system';
import { PACE_LABELS, PacePicker, type PaceName, type PacePlan } from '../../modules/learner-pace';

export default function SettingsScreen() {
  const router = useRouter();
  const { auth, pace } = useServices();
  const [plan, setPlan] = useState<PacePlan | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => {
    (async () => setPlan(await pace.plan(await auth.currentLearner())))();
  }, [auth, pace]);

  const choose = async (name: PaceName) => {
    setBusy(true);
    setPlan(await pace.choose(await auth.currentLearner(), name));
    setSaved(`Ritmo guardado: ${PACE_LABELS[name]}. Se aplica a tu próxima sesión (o a la de hoy si aún no la empezaste).`);
    setBusy(false);
  };

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.xl, gap: spacing.lg }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md }}>
        <AppText variant="display" accessibilityRole="header">
          Ajustes
        </AppText>
        <Button label="Volver" variant="secondary" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      </View>
      <AppText variant="title" accessibilityRole="header">
        Tu ritmo
      </AppText>
      {plan ? <PacePicker plan={plan} onChoose={choose} disabled={busy} /> : <AppText color="textSecondary">Calculando…</AppText>}
      {saved ? (
        <AppText accessibilityRole="alert" accessibilityLiveRegion="polite">
          {saved}
        </AppText>
      ) : null}
    </ScrollView>
  );
}
