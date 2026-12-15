// Elegir la voz del audio (RF-11.2). La voz por defecto se guarda como null: si el paquete
// cambia de voz por defecto, el estudiante que no eligió nada la sigue.
import { useState } from 'react';
import { View } from 'react-native';

import type { Voice } from '../../curriculum';
import { AppText, Button, ChoiceGroup, spacing, type Choice } from '../../design-system';

export type ListenResult = 'ok' | 'missing' | 'failed';

type Props = {
  voices: readonly Voice[];
  /** Voz guardada; null = la de por defecto. */
  value: string | null;
  onChange: (voice: string | null) => void;
  /** Suena una muestra con esa voz. */
  onListen: (voice: string) => Promise<ListenResult>;
  disabled?: boolean;
};

const label = (voice: Voice) => (voice.isDefault ? `${voice.name} (por defecto)` : voice.name);

export function VoicePicker({ voices, value, onChange, onListen, disabled }: Props) {
  const [problem, setProblem] = useState<string | null>(null);
  if (voices.length === 0) {
    return <AppText color="textSecondary">Este contenido aún no trae audio.</AppText>;
  }
  const fallback = voices.find((v) => v.isDefault) ?? voices[0]!;
  const current = voices.find((v) => v.id === value) ?? fallback;
  const options: readonly Choice<string>[] = voices.map((v) => ({ value: v.id, label: label(v) }));
  return (
    <View style={{ gap: spacing.sm }}>
      <ChoiceGroup
        label="Voz"
        hint="Todas son voces sintéticas. Elige la que entiendas mejor; puedes cambiarla cuando quieras."
        options={options}
        value={current.id}
        onChange={(id) => onChange(id === fallback.id ? null : id)}
        disabled={disabled}
      />
      <Button
        label="Escuchar esta voz"
        variant="secondary"
        disabled={disabled}
        onPress={async () => {
          const result = await onListen(current.id);
          setProblem(result === 'ok' ? null : result === 'missing' ? 'Este audio no está en el teléfono.' : 'No se pudo reproducir el audio.');
        }}
      />
      {problem ? (
        <AppText color="textSecondary" variant="caption" accessibilityRole="alert">
          {problem}
        </AppText>
      ) : null}
    </View>
  );
}
