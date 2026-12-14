// Ficha completa de un ítem (RF-03, US2). Componente puro: recibe el ítem, si se muestra
// el pinyin y cómo reproducir audio (lo pone la pantalla; curriculum no conoce "speech").
import { useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, Card, HanziWithPinyin, spacing } from '../../design-system';
import { toSyllables } from '../domain/syllables';
import type { AudioRef, Example, Item } from '../domain/item';
import { ItemTags } from './ItemTags';
import { StatusNotice } from './StatusNotice';

type PlayResult = 'ok' | 'missing' | 'failed';

type Props = {
  item: Item;
  showPinyin: boolean;
  onPlay: (ref: AudioRef) => Promise<PlayResult>;
};

function Listen({ audio, onPlay, label }: { audio: AudioRef | null; onPlay: Props['onPlay']; label: string }) {
  const [problem, setProblem] = useState<string | null>(null);
  if (!audio) {
    return (
      <AppText color="textSecondary" variant="caption">
        Audio pendiente: este contenido de prueba aún no tiene voz.
      </AppText>
    );
  }
  return (
    <View style={{ gap: spacing.xs }}>
      <Button
        label={label}
        variant="secondary"
        onPress={async () => {
          const result = await onPlay(audio);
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

function ExampleBlock({ example, showPinyin, onPlay }: { example: Example; showPinyin: boolean; onPlay: Props['onPlay'] }) {
  return (
    <View style={{ gap: spacing.xs }}>
      <AppText variant="bodyLarge" lang="zh-CN">
        {example.hanzi}
      </AppText>
      {showPinyin ? <AppText color="textSecondary">{example.pinyinSpoken}</AppText> : null}
      <AppText>{example.es}</AppText>
      <Listen audio={example.audio} onPlay={onPlay} label="Escuchar el ejemplo" />
    </View>
  );
}

export function ItemCard({ item, showPinyin, onPlay }: Props) {
  const [peek, setPeek] = useState(false);
  const pinyinShown = showPinyin || peek;
  const sameReading = item.pinyin === item.pinyinSpoken;

  return (
    <View style={{ gap: spacing.lg }}>
      <StatusNotice item={item} />

      <Card>
        <View style={{ gap: spacing.md }}>
          <HanziWithPinyin
            size="hero"
            syllables={toSyllables(item.hanzi, item.pinyinSpoken)}
            showPinyin={pinyinShown}
            accessibilityLabel={pinyinShown ? `${item.hanzi}, se dice ${item.pinyinSpoken}` : item.hanzi}
          />
          {pinyinShown ? (
            <View style={{ gap: spacing.xs }}>
              <AppText>
                <AppText weight="bold">Diccionario: </AppText>
                {item.pinyin}
              </AppText>
              <AppText>
                <AppText weight="bold">Cómo se dice: </AppText>
                {item.pinyinSpoken}
                {sameReading ? '' : ' (con los cambios de tono del habla)'}
              </AppText>
            </View>
          ) : (
            <Button label="Mostrar pinyin" variant="secondary" onPress={() => setPeek(true)} />
          )}
          <Listen audio={item.audio} onPlay={onPlay} label="Escuchar" />
        </View>
      </Card>

      <View style={{ gap: spacing.xs }}>
        <AppText variant="display">{item.es}</AppText>
        <AppText color="textSecondary">Literal: {item.literal}</AppText>
      </View>

      <ItemTags item={item} />

      <View style={{ gap: spacing.xs }}>
        <AppText variant="title" accessibilityRole="header">
          Cómo se usa
        </AppText>
        <AppText>{item.usage}</AppText>
        {item.bookEquivalent ? (
          <AppText>
            <AppText weight="bold">De libro: </AppText>
            <AppText lang="zh-CN">{item.bookEquivalent}</AppText>
          </AppText>
        ) : null}
      </View>

      <View style={{ gap: spacing.sm }}>
        <AppText variant="title" accessibilityRole="header">
          Ejemplo
        </AppText>
        {item.examples.length > 0 ? (
          item.examples.map((example) => <ExampleBlock key={example.hanzi} example={example} showPinyin={pinyinShown} onPlay={onPlay} />)
        ) : (
          <AppText color="textSecondary">Ejemplo pendiente en este contenido de prueba.</AppText>
        )}
      </View>

      <AppText color="textSecondary" variant="caption">
        Fuente: {item.source} · Licencia: {item.license}
      </AppText>
    </View>
  );
}
