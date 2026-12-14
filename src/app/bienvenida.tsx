// Bienvenida (US4, contracts/pantallas.md): ¿de cero? → prueba de 30 (opcional) →
// plan "después de ___, en ___" + hora → ritmo. Textos sin culpa ni presión.
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { useServices } from '../app-shell/Providers';
import { AppText, Button, spacing } from '../modules/design-system';
import {
  PacePicker,
  PlacementTest,
  PlanForm,
  type PaceName,
  type PacePlan,
  type PlacementQuestion,
  type ReminderDecision,
  type StudyPlan,
} from '../modules/learner-pace';

type Step =
  | { kind: 'zero' }
  | { kind: 'placement-intro' }
  | { kind: 'placement'; questions: readonly PlacementQuestion[] }
  | { kind: 'placement-done'; correct: number; total: number }
  | { kind: 'plan' }
  | { kind: 'pace' }
  | { kind: 'done'; decision: ReminderDecision };

const STEP_NUMBER: Record<Step['kind'], number> = {
  zero: 1,
  'placement-intro': 1,
  placement: 1,
  'placement-done': 1,
  plan: 2,
  pace: 3,
  done: 3,
};

export default function WelcomeScreen() {
  const router = useRouter();
  const { auth, onboarding, pace } = useServices();
  const [step, setStep] = useState<Step>({ kind: 'zero' });
  const [startedFromZero, setStartedFromZero] = useState(true);
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [pacePlan, setPacePlan] = useState<PacePlan | null>(null);
  const [chosenPace, setChosenPace] = useState<PaceName>('estandar');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (step.kind !== 'pace' || pacePlan) return;
    (async () => {
      const p = await pace.plan(await auth.currentLearner());
      setPacePlan(p);
      setChosenPace(p.current);
    })();
  }, [step.kind, pacePlan, pace, auth]);

  const goHome = () => router.replace('/');

  // Al volver de "Recuperar un respaldo": si ya se importó, la bienvenida sobra.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        if (step.kind === 'zero' && !(await onboarding.needsWelcome(await auth.currentLearner())) && active) router.replace('/');
      })();
      return () => {
        active = false;
      };
    }, [step.kind, onboarding, auth, router]),
  );

  const finish = async () => {
    setBusy(true);
    const decision = await onboarding.finish(await auth.currentLearner(), { startedFromZero, plan, pace: chosenPace });
    setBusy(false);
    if (decision === 'none' || decision === 'schedule_from_today' || decision === 'schedule_from_tomorrow') {
      setStep({ kind: 'done', decision });
    } else {
      setStep({ kind: 'done', decision });
    }
  };

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, padding: spacing.xl, gap: spacing.lg }}>
      <AppText variant="display" accessibilityRole="header">
        Mandarín de Calle
      </AppText>
      <AppText color="textSecondary">Bienvenida · paso {STEP_NUMBER[step.kind]} de 3</AppText>

      {step.kind === 'zero' ? (
        <View style={{ gap: spacing.md }}>
          <AppText variant="title">¿Empiezas de cero con el mandarín?</AppText>
          <AppText>No hay respuesta mala: solo sirve para no repetirte lo que ya sabes.</AppText>
          <Button
            label="Sí, empiezo de cero"
            onPress={() => {
              setStartedFromZero(true);
              setStep({ kind: 'plan' });
            }}
          />
          <Button
            label="Ya sé algo"
            variant="secondary"
            onPress={() => {
              setStartedFromZero(false);
              setStep({ kind: 'placement-intro' });
            }}
          />
          <AppText color="textSecondary">¿Vienes de otro teléfono o reinstalaste la app?</AppText>
          <Button label="Recuperar un respaldo" variant="secondary" onPress={() => router.push('/ajustes')} />
        </View>
      ) : null}

      {step.kind === 'placement-intro' ? (
        <View style={{ gap: spacing.md }}>
          <AppText variant="title">Prueba corta (opcional)</AppText>
          <AppText>
            Te mostraremos hasta 30 palabras y frases de HSK 1. Las que aciertes no te saldrán como nuevas. Si no
            sabes una, pulsa “No lo sé”: es mejor que adivinar.
          </AppText>
          <Button
            label="Hacer la prueba"
            disabled={busy}
            onPress={async () => {
              setBusy(true);
              const questions = await onboarding.placementTest(await auth.currentLearner());
              setBusy(false);
              setStep(questions.length > 0 ? { kind: 'placement', questions } : { kind: 'plan' });
            }}
          />
          <Button label="Saltar la prueba" variant="secondary" onPress={() => setStep({ kind: 'plan' })} />
        </View>
      ) : null}

      {step.kind === 'placement' ? (
        <PlacementTest
          questions={step.questions}
          onDone={async (answers) => {
            const result = await onboarding.savePlacement(await auth.currentLearner(), answers);
            setStep({ kind: 'placement-done', ...result });
          }}
        />
      ) : null}

      {step.kind === 'placement-done' ? (
        <View style={{ gap: spacing.md }}>
          <AppText variant="title" accessibilityRole="header">
            Conocías {step.correct} de {step.total}
          </AppText>
          <AppText>
            {step.correct > 0
              ? 'Esas ya no te saldrán como nuevas; las repasaremos de vez en cuando para que no se olviden.'
              : 'Perfecto para empezar por el principio: todo lo que veas será nuevo.'}
          </AppText>
          <Button label="Seguir" onPress={() => setStep({ kind: 'plan' })} />
        </View>
      ) : null}

      {step.kind === 'plan' ? (
        <View style={{ gap: spacing.md }}>
          <AppText variant="title">¿Cuándo y dónde estudiarás?</AppText>
          <PlanForm
            initial={plan}
            onSave={(p) => {
              setPlan(p);
              setStep({ kind: 'pace' });
            }}
            onSkip={() => {
              setPlan(null);
              setStep({ kind: 'pace' });
            }}
          />
        </View>
      ) : null}

      {step.kind === 'pace' ? (
        <View style={{ gap: spacing.md }}>
          <AppText variant="title">Elige tu ritmo</AppText>
          <AppText color="textSecondary">Puedes cambiarlo cuando quieras en Ajustes.</AppText>
          {pacePlan ? (
            <PacePicker plan={{ ...pacePlan, current: chosenPace }} onChoose={setChosenPace} disabled={busy} />
          ) : (
            <AppText color="textSecondary">Calculando…</AppText>
          )}
          <Button label="Empezar" disabled={busy || !pacePlan} onPress={finish} />
        </View>
      ) : null}

      {step.kind === 'done' ? <Done decision={step.decision} plan={plan} onContinue={goHome} /> : null}
    </ScrollView>
  );
}

function Done({ decision, plan, onContinue }: { decision: ReminderDecision; plan: StudyPlan | null; onContinue: () => void }) {
  const message: Record<ReminderDecision, string> = {
    none: 'Todo listo. Cuando quieras, puedes crear un plan y un recordatorio más adelante.',
    schedule_from_today: plan ? `Listo. Te avisaremos cada día a las ${plan.time}.` : 'Listo.',
    schedule_from_tomorrow: plan ? `Listo. Te avisaremos cada día a las ${plan.time}, desde mañana.` : 'Listo.',
    in_app:
      'En la versión web no hay notificaciones. Verás tu plan cada vez que abras la app. En el teléfono sí te llegará el aviso.',
    explain_permission:
      'Las notificaciones están desactivadas, así que no podremos avisarte. Si quieres el aviso, actívalas en los ajustes del teléfono: Aplicaciones → Mandarín de Calle → Notificaciones. La app funciona igual sin ellas.',
  };
  return (
    <View style={{ gap: spacing.md }}>
      <AppText variant="title" accessibilityRole="header">
        ¡A estudiar!
      </AppText>
      <AppText accessibilityLiveRegion="polite">{message[decision]}</AppText>
      <Button label="Ir a Hoy" onPress={onContinue} />
    </View>
  );
}
