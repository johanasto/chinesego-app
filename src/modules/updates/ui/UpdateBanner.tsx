// Aviso "Nueva versión lista, reiniciar" (RF-17a). Solo aparece con una versión ya
// descargada: nunca interrumpe ni reinicia por su cuenta (se puede terminar la sesión).
import { useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, borderWidths, spacing, useTheme } from '../../design-system';
import type { UpdatePort } from '../ports/updatePort';
import { useUpdateStatus } from './useUpdateStatus';

export function UpdateBanner({ updates }: { updates: UpdatePort }) {
  const { colors } = useTheme();
  const status = useUpdateStatus(updates);
  const [restarting, setRestarting] = useState(false);
  if (status !== 'pending_restart') return null;
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.sm,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.sm,
        backgroundColor: colors.surfaceRaised,
        borderBottomWidth: borderWidths.hairline,
        borderColor: colors.border,
      }}
    >
      <AppText weight="bold" style={{ flexShrink: 1 }}>
        Nueva versión lista
      </AppText>
      <Button
        label={restarting ? 'Reiniciando…' : 'Reiniciar'}
        accessibilityLabel="Nueva versión lista: reiniciar la app"
        disabled={restarting}
        onPress={async () => {
          setRestarting(true);
          await updates.applyAndRestart();
          setRestarting(false);
        }}
      />
    </View>
  );
}
