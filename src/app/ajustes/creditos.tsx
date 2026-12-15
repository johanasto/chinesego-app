// Pantalla "Créditos y licencias" (T062, RF-03.3). Todo sale de tools/build-credits.mjs.
import { useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { credits } from '../../app-shell/credits';
import { AppText, Button, Card, spacing } from '../../modules/design-system';

export default function CreditsScreen() {
  const router = useRouter();
  return (
    <ScrollView contentContainerStyle={{ padding: spacing.xl, gap: spacing.lg }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md }}>
        <AppText variant="display" accessibilityRole="header" style={{ flexShrink: 1 }}>
          Créditos y licencias
        </AppText>
        <Button label="Volver" variant="secondary" onPress={() => (router.canGoBack() ? router.back() : router.replace('/ajustes'))} />
      </View>

      <Card>
        <AppText variant="title" accessibilityRole="header">
          Voz
        </AppText>
        {credits.voices.length > 0 ? (
          <>
            <AppText>El audio de estudio es una voz sintética, no una persona. Puedes elegirla en Ajustes.</AppText>
            {credits.voices.map((v) => (
              <AppText key={v.name}>
                {v.name}: {v.engine}, licencia {v.license}.
              </AppText>
            ))}
          </>
        ) : (
          <AppText>Por ahora la app no tiene audio de estudio. Cuando lo tenga será una voz sintética, y lo diremos aquí.</AppText>
        )}
      </Card>

      <Card>
        <AppText variant="title" accessibilityRole="header">
          Contenido
        </AppText>
        {credits.content.map((c) => (
          <AppText key={`${c.source}-${c.license}`}>
            {c.source}: {c.items} {c.items === 1 ? 'frase' : 'frases'}, licencia {c.license}.
          </AppText>
        ))}
      </Card>

      <Card>
        <AppText variant="title" accessibilityRole="header">
          Sonidos
        </AppText>
        <AppText>
          {credits.sounds.files.join(', ')}. {credits.sounds.origin} Licencia {credits.sounds.license}.
        </AppText>
      </Card>

      <Card>
        <AppText variant="title" accessibilityRole="header">
          Letras
        </AppText>
        <AppText>{credits.fonts}</AppText>
      </Card>

      <Card>
        <AppText variant="title" accessibilityRole="header">
          Programas de código abierto
        </AppText>
        {credits.libraries.map((lib) => (
          <AppText key={lib.name}>
            {lib.name} {lib.version} · {lib.license}
          </AppText>
        ))}
      </Card>
    </ScrollView>
  );
}
