// Pantalla "Hoy" (contracts/pantallas.md, US1): estado del día y botón para empezar o continuar.
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { ScrollView, View } from "react-native";

import { backupErrorMessage } from "../app-shell/backupMessages";
import { useServices } from "../app-shell/Providers";
import {
  AppText,
  Button,
  Card,
  ProgressBar,
  spacing,
} from "../modules/design-system";
import type { StudyPlan, StudySession } from "../modules/learner-pace";

type State =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | {
      kind: "ready";
      session: StudySession;
      tomorrow: number;
      plan: StudyPlan | null;
      backupDue: boolean;
    };

const minutes = (session: StudySession) => {
  const seconds = session.activities.reduce(
    (t, a) => t + (a.kind === "review" ? 20 : a.kind === "new" ? 60 : 45),
    0,
  );
  return Math.max(1, Math.round(seconds / 60));
};

export default function TodayScreen() {
  const router = useRouter();
  const { auth, study, onboarding, backup } = useServices();
  const reminderRefreshed = useRef(false);
  const [state, setState] = useState<State>({ kind: "loading" });

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        try {
          const learner = await auth.currentLearner();
          if (await onboarding.needsWelcome(learner)) {
            if (active) router.replace("/bienvenida");
            return;
          }
          if (!reminderRefreshed.current) {
            reminderRefreshed.current = true;
            await onboarding.refreshReminder(learner); // renueva los avisos de los próximos días
          }
          const session = await study.today(learner);
          const tomorrow =
            session.status === "completed"
              ? await study.dueTomorrow(learner)
              : 0;
          const plan = await onboarding.studyPlan(learner);
          const { reminderDue } = await backup.status(learner);
          if (active)
            setState({
              kind: "ready",
              session,
              tomorrow,
              plan,
              backupDue: reminderDue,
            });
        } catch (error) {
          if (active) setState({ kind: "error", message: String(error) });
        }
      })();
      return () => {
        active = false;
      };
    }, [auth, study, onboarding, backup, router]),
  );

  return (
    <ScrollView
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: "center",
        padding: spacing.xl,
        gap: spacing.lg,
      }}
    >
      <AppText variant="display" accessibilityRole="header">
        Mandarín de Calle
      </AppText>
      <AppText color="textSecondary">Hoy</AppText>

      {state.kind === "loading" ? (
        <AppText color="textSecondary">Preparando tu sesión…</AppText>
      ) : null}
      {state.kind === "error" ? (
        <AppText accessibilityRole="alert">
          No se pudo preparar la sesión. Tu progreso no se ha tocado. Detalle:{" "}
          {state.message}
        </AppText>
      ) : null}

      {state.kind === "ready" &&
      state.plan &&
      state.session.status !== "completed" ? (
        <AppText color="textSecondary">
          Tu plan: después de {state.plan.cue}, en {state.plan.place}, a las{" "}
          {state.plan.time}.
        </AppText>
      ) : null}
      {state.kind === "ready" && state.backupDue ? <BackupReminder /> : null}
      {state.kind === "ready" ? (
        <TodayCard
          session={state.session}
          tomorrow={state.tomorrow}
          onStart={() => router.push("/sesion")}
        />
      ) : null}

      <AppText color="textSecondary" variant="caption">
        Versión de prueba: contenido de la semilla, sin audio todavía.
      </AppText>
      <Button
        label="Mi progreso"
        variant="secondary"
        onPress={() => router.push("/progreso")}
      />
      <Button
        label="Ajustes"
        variant="secondary"
        onPress={() => router.push("/ajustes")}
      />
      <Button
        label="Prueba técnica (T003)"
        variant="secondary"
        onPress={() => router.push("/spike")}
      />
    </ScrollView>
  );
}

function TodayCard({
  session,
  tomorrow,
  onStart,
}: {
  session: StudySession;
  tomorrow: number;
  onStart: () => void;
}) {
  const total = session.activities.length;
  if (total === 0) {
    return (
      <Card>
        <AppText variant="title">Hoy no hay nada pendiente</AppText>
        <AppText color="textSecondary">Vuelve mañana para tus repasos.</AppText>
      </Card>
    );
  }
  if (session.status === "completed") {
    return (
      <Card>
        <View style={{ gap: spacing.sm }}>
          <AppText variant="title">Sesión de hoy completada</AppText>
          <AppText>{total} actividades hechas.</AppText>
          <AppText color="textSecondary">Mañana: {tomorrow} repasos.</AppText>
        </View>
      </Card>
    );
  }
  const reviews = session.activities.filter((a) => a.kind === "review").length;
  const fresh = session.activities.filter((a) => a.kind === "new").length;
  const speak = session.activities.filter(
    (a) => a.kind === "production",
  ).length;
  const started = session.status === "in_progress";
  return (
    <Card>
      <View style={{ gap: spacing.md }}>
        <AppText variant="title">
          {started
            ? `Vas por ${session.cursor} de ${total}`
            : `Tu sesión: unos ${minutes(session)} min`}
        </AppText>
        <AppText color="textSecondary">
          {reviews} repasos · {fresh} nuevos · {speak} para decir en voz alta
        </AppText>
        {started ? (
          <ProgressBar
            value={session.cursor / total}
            accessibilityLabel="Avance de la sesión de hoy"
          />
        ) : null}
        <Button
          label={started ? "Continuar sesión" : "Empezar sesión"}
          onPress={onStart}
        />
      </View>
    </Card>
  );
}

/** RF-20: cada 7 días sin respaldo, un aviso amable con el botón para hacerlo ya. */
function BackupReminder() {
  const { auth, backup } = useServices();
  const [hidden, setHidden] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  if (hidden) return null;
  const exportNow = async () => {
    setBusy(true);
    const result = await backup.exportNow(await auth.currentLearner());
    setBusy(false);
    setDone(result.ok);
    setMessage(
      result.ok
        ? `Respaldo listo: ${result.value.fileName}. Guárdalo fuera del teléfono.`
        : backupErrorMessage(result.error, "export"),
    );
  };
  return (
    <Card accessibilityRole="summary">
      <AppText variant="title">Guarda una copia de tu progreso</AppText>
      <AppText>
        Hace una semana o más que no haces un respaldo. Sin cuenta ni nube, es
        la forma de no perderlo si cambias de teléfono.
      </AppText>
      {message ? (
        <AppText accessibilityRole="alert" accessibilityLiveRegion="polite">
          {message}
        </AppText>
      ) : null}
      {done ? null : (
        <View
          style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}
        >
          <Button
            label="Hacer respaldo ahora"
            onPress={exportNow}
            disabled={busy}
          />
          <Button
            label="Ahora no"
            variant="secondary"
            onPress={() => setHidden(true)}
            disabled={busy}
          />
        </View>
      )}
    </Card>
  );
}
