// Pantalla "Ficha" (US2, RF-03): toda la información de un ítem.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { useServices } from '../../app-shell/Providers';
import { ItemCard } from '../../modules/curriculum';
import { AppText, Button, spacing } from '../../modules/design-system';
import type { ItemDetail } from '../../modules/learner-pace';
import { asItemId } from '../../shared';

type State = { kind: 'loading' } | { kind: 'missing' } | { kind: 'ready'; detail: ItemDetail };

export default function ItemScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { auth, items, audio } = useServices();
  const [state, setState] = useState<State>({ kind: 'loading' });

  useEffect(() => {
    let active = true;
    (async () => {
      const detail = await items.detail(await auth.currentLearner(), asItemId(String(id)));
      if (active) setState(detail ? { kind: 'ready', detail } : { kind: 'missing' });
    })();
    return () => {
      active = false;
      audio.stop();
    };
  }, [id, auth, items, audio]);

  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.xl, gap: spacing.lg }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md }}>
        <AppText variant="title" accessibilityRole="header">
          Ficha
        </AppText>
        <Button label="Volver" variant="secondary" onPress={back} />
      </View>
      {state.kind === 'loading' ? <AppText color="textSecondary">Cargando…</AppText> : null}
      {state.kind === 'missing' ? <AppText accessibilityRole="alert">No encontramos este ítem en tu contenido.</AppText> : null}
      {state.kind === 'ready' ? (
        <ItemCard
          item={state.detail.item}
          showPinyin={state.detail.showPinyin}
          onPlay={async (ref) => {
            const result = await audio.play(ref, { rate: state.detail.audioRate, voice: state.detail.voice });
            return result.ok ? 'ok' : result.error === 'missing_audio' ? 'missing' : 'failed';
          }}
        />
      ) : null}
    </ScrollView>
  );
}
