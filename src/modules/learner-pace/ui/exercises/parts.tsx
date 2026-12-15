// Piezas comunes de los ejercicios: hanzi con pinyin, avisos del ítem, botón de audio y opciones.
import { useState } from 'react';
import { View } from 'react-native';

import { ItemTags, toSyllables, type Item } from '../../../curriculum';
import { AppText, Button, HanziWithPinyin, spacing } from '../../../design-system';
import type { AudioPlayerPort } from '../../../speech';
import type { ChoiceOption } from '../../application/exerciseView';

export function ItemHanzi({ item, showPinyin, hero }: { item: Item; showPinyin: boolean; hero?: boolean }) {
  return (
    <HanziWithPinyin
      syllables={toSyllables(item.hanzi, item.pinyinSpoken)}
      showPinyin={showPinyin}
      size={hero ? 'hero' : 'normal'}
      accessibilityLabel={showPinyin ? `${item.hanzi}, ${item.pinyinSpoken}` : item.hanzi}
    />
  );
}

/** Etiquetas compactas dentro de un ejercicio: registro coloquial y estado (RF-03.2). */
export function ItemNotices({ item }: { item: Item }) {
  return <ItemTags item={item} compact />;
}

type AudioProps = { item: Item; audio: AudioPlayerPort; rate: number; voice: string | null; autoLabel?: string };

/** Botón "Escuchar". Si el ítem no tiene audio (paquete de desarrollo), lo dice con texto. */
export function ListenButton({ item, audio, rate, voice, autoLabel = 'Escuchar' }: AudioProps) {
  const [problem, setProblem] = useState<string | null>(null);
  if (!item.audio) {
    return (
      <AppText color="textSecondary" variant="caption" accessibilityRole="text">
        Audio pendiente: este contenido de prueba aún no tiene voz.
      </AppText>
    );
  }
  const ref = item.audio;
  return (
    <View style={{ gap: spacing.xs }}>
      <Button
        label={autoLabel}
        variant="secondary"
        onPress={async () => {
          const result = await audio.play(ref, { rate, voice });
          setProblem(result.ok ? null : 'No se pudo reproducir el audio.');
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

type ChoicesProps = {
  options: readonly ChoiceOption[];
  correctId: string;
  chosen: string | null;
  onChoose: (id: string) => void;
  hanzi?: boolean;
};

/** 4 opciones. Tras elegir, se marca con texto cuál era la correcta (no solo color). */
export function Choices({ options, correctId, chosen, onChoose, hanzi }: ChoicesProps) {
  return (
    <View accessibilityRole="radiogroup" style={{ gap: spacing.sm }}>
      {options.map((option) => {
        const mark = chosen === null ? '' : option.id === correctId ? '✓ ' : option.id === chosen ? '✗ ' : '';
        const state = chosen === null ? '' : option.id === correctId ? ', correcta' : option.id === chosen ? ', tu respuesta' : '';
        return (
          <Button
            key={option.id}
            label={`${mark}${option.label}`}
            accessibilityLabel={`${option.label}${state}`}
            variant={chosen !== null && option.id === correctId ? 'primary' : 'secondary'}
            disabled={chosen !== null}
            accessibilityState={{ selected: option.id === chosen, disabled: chosen !== null }}
            onPress={() => onChoose(option.id)}
            {...(hanzi ? { lang: 'zh-CN' } : {})}
          />
        );
      })}
    </View>
  );
}
