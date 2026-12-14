// Pantalla "Sesión" (US1, RF-06): una actividad a la vez, progreso y "guardar y salir".
// Cada respuesta se guarda al momento: salir nunca pierde nada (RF-06.2).
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { useServices } from '../../app-shell/Providers';
import { AppText, Button, ProgressBar, spacing } from '../../modules/design-system';
import { ExercisePanel, type SessionExercise, type StudySession } from '../../modules/learner-pace';
import type { Rating } from '../../modules/review';

type Loaded = { session: StudySession; exercise: SessionExercise; shownAt: number };

const ERRORS: Record<string, string> = {
  storage_error: 'No se pudo guardar tu respuesta. Inténtalo otra vez.',
  stale_activity: 'Esa respuesta ya estaba guardada.',
};

export default function SessionScreen() {
  const router = useRouter();
  const { auth, study, audio, recorder, feedback, clock } = useServices();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);

  const show = useCallback(
    async (session: StudySession) => {
      if (session.status === 'completed') {
        router.replace('/sesion/fin');
        return;
      }
      const exercise = await study.exercise(session, session.cursor);
      if (!exercise) {
        setProblem('Falta el contenido de esta actividad.');
        return;
      }
      setLoaded({ session, exercise, shownAt: clock.now() });
    },
    [study, clock, router],
  );

  useEffect(() => {
    (async () => {
      try {
        await show(await study.today(await auth.currentLearner()));
      } catch (error) {
        setProblem(`No se pudo abrir la sesión. Detalle: ${String(error)}`);
      }
    })();
    return () => audio.stop();
  }, [auth, study, audio, show]);

  const answer = async (rating: Rating) => {
    if (!loaded || busyRef.current) return; // evita el doble toque
    busyRef.current = true;
    setBusy(true);
    audio.stop();
    const result = await study.answer({
      learnerId: loaded.session.learnerId,
      sessionId: loaded.session.id,
      index: loaded.session.cursor,
      rating,
      elapsedMs: clock.now() - loaded.shownAt,
    });
    if (result.ok) {
      setProblem(null);
      await show(result.value);
    } else if (result.error === 'stale_activity' || result.error === 'session_completed') {
      await show(await study.today(loaded.session.learnerId));
    } else {
      setProblem(ERRORS[result.error] ?? 'Algo salió mal. Tu progreso está guardado.');
    }
    busyRef.current = false;
    setBusy(false);
  };

  const saveAndExit = () => {
    audio.stop();
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const total = loaded?.session.activities.length ?? 0;
  const done = loaded?.session.cursor ?? 0;

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.xl, gap: spacing.lg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md }}>
        <AppText accessibilityRole="header" variant="title">
          Sesión
        </AppText>
        <Button label="Guardar y salir" variant="secondary" onPress={saveAndExit} />
      </View>
      {loaded ? (
        <View style={{ gap: spacing.xs }}>
          <ProgressBar value={done / total} accessibilityLabel="Avance de la sesión" />
          <AppText color="textSecondary" variant="caption">
            {done + 1} de {total}
          </AppText>
        </View>
      ) : null}
      {problem ? <AppText accessibilityRole="alert">{problem}</AppText> : null}
      {loaded ? (
        <ExercisePanel
          key={`${loaded.session.id}:${loaded.session.cursor}`}
          exercise={loaded.exercise}
          audio={audio}
          recorder={recorder}
          onFeedback={feedback.cue}
          onAnswer={answer}
          busy={busy}
          onOpenItem={(itemId) => router.push({ pathname: '/item/[id]', params: { id: itemId } })}
        />
      ) : problem ? null : (
        <AppText color="textSecondary">Cargando…</AppText>
      )}
    </ScrollView>
  );
}
