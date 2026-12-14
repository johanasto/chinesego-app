// "Significado → decirlo" con grabación (US5, RF-07a): te grabas, ves la respuesta,
// escuchas el modelo y tu voz, y te evalúas.
// - RF-07a.1: la grabación se borra al salir de la actividad (salvo "guardar grabaciones").
// - RF-07a.2: sin micrófono, la actividad sigue como "dilo en voz alta y evalúate".
import { useEffect, useReducer, useRef, useState, type ReactNode } from 'react';
import { View } from 'react-native';

import { AppText, Button, spacing } from '../../../design-system';
import { nextRecordingState, type AudioPlayerPort, type RecorderPort, type Recording } from '../../../speech';

type Props = {
  meaning: string;
  recorder: RecorderPort;
  audio: AudioPlayerPort;
  keepRecordings: boolean;
  revealed: boolean;
  onReveal: () => void;
  /** La respuesta: hanzi, modelo y botones para evaluarse. */
  reveal: ReactNode;
};

export function SayIt({ meaning, recorder, audio, keepRecordings, revealed, onReveal, reveal }: Props) {
  return (
    <View style={{ gap: spacing.md }}>
      <AppText variant="display">{meaning}</AppText>
      <RecordYourself recorder={recorder} audio={audio} keepRecordings={keepRecordings} />
      {revealed ? reveal : <Button label="Ya lo dije: ver respuesta" onPress={onReveal} />}
    </View>
  );
}

const PROBLEMS = {
  busy: 'No se pudo usar el micrófono. Dilo en voz alta y evalúate.',
  interrupted: 'Se cortó la grabación. Puedes grabar otra vez.',
} as const;

function RecordYourself({ recorder, audio, keepRecordings }: Omit<Props, 'meaning' | 'revealed' | 'onReveal' | 'reveal'>) {
  const [state, dispatch] = useReducer(nextRecordingState, 'idle');
  const [problem, setProblem] = useState<string | null>(null);
  const take = useRef<Recording | null>(null);
  const keep = useRef(keepRecordings);
  useEffect(() => {
    keep.current = keepRecordings;
  }, [keepRecordings]);

  const forget = (rec: Recording | null) => {
    if (rec && !keep.current) void recorder.discard(rec);
  };

  useEffect(() => {
    let alive = true;
    void recorder.permission().then((p) => {
      if (alive && p === 'denied') dispatch('permissionDenied');
    });
    const unsubscribe = recorder.onInterrupted(() => {
      dispatch('interrupt');
      setProblem(PROBLEMS.interrupted);
    });
    return () => {
      alive = false;
      unsubscribe();
      // Al pasar a la siguiente actividad: nada se queda grabando ni guardado (RF-07a.1).
      if (recorder.isRecording()) void recorder.stop().then((r) => r.ok && forget(r.value));
      forget(take.current);
      take.current = null;
    };
    // forget solo lee refs: no hace falta como dependencia.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recorder]);

  const start = async () => {
    audio.stop();
    setProblem(null);
    const result = await recorder.start();
    if (result.ok) {
      forget(take.current); // grabar otra vez sustituye la anterior
      take.current = null;
      dispatch('start');
    } else if (result.error === 'denied') {
      dispatch('permissionDenied');
    } else {
      setProblem(PROBLEMS.busy);
    }
  };

  const stop = async () => {
    const result = await recorder.stop();
    if (result.ok) {
      take.current = result.value;
      dispatch('stop');
    } else {
      dispatch('interrupt');
      setProblem(PROBLEMS.interrupted);
    }
  };

  const listen = async () => {
    if (!take.current) return;
    const result = await audio.playRecording(take.current.uri);
    setProblem(result.ok ? null : 'No se pudo reproducir tu grabación.');
  };

  if (state === 'unavailable') {
    return (
      <AppText color="textSecondary" accessibilityRole="text">
        Sin micrófono: dilo en voz alta y evalúate tú.
      </AppText>
    );
  }

  return (
    <View style={{ gap: spacing.sm }}>
      {state === 'recording' ? (
        <>
          <AppText weight="bold" accessibilityLiveRegion="polite">
            Grabando… habla ahora
          </AppText>
          <Button label="Parar" onPress={stop} />
        </>
      ) : state === 'recorded' || state === 'playing' ? (
        <>
          <Button label="Escuchar mi voz" variant="secondary" onPress={listen} />
          <Button label="Grabar otra vez" variant="secondary" onPress={start} />
        </>
      ) : (
        <Button label="Grabarme" variant="secondary" onPress={start} />
      )}
      {problem ? (
        <AppText color="textSecondary" variant="caption" accessibilityRole="alert">
          {problem}
        </AppText>
      ) : null}
    </View>
  );
}
