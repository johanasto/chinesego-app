// Pantalla "Ajustes" (US7, RF-11, contracts/pantallas.md): todos los campos de Settings.
// Cada cambio se guarda al momento y se confirma con texto; el tema cambia al instante (RF-16).
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';

import { backupErrorMessage } from '../../app-shell/backupMessages';
import { APP_VERSION } from '../../app-shell/composition';
import { usePreferences } from '../../app-shell/Preferences';
import { useServices } from '../../app-shell/Providers';
import { AppText, Button, Card, ChoiceGroup, TextField, Toggle, spacing, type Choice } from '../../modules/design-system';
import {
  formatLongDate,
  normalizeTime,
  PACE_LABELS,
  PacePicker,
  type PaceName,
  type PacePlan,
  type Settings,
  type SettingsPatch,
  type StudyPlan,
} from '../../modules/learner-pace';
import type { AudioRef, Voice } from '../../modules/curriculum';
import type { BackupFile, InstallHint } from '../../modules/platform';
import { VoicePicker, type ListenResult } from '../../modules/speech';
import { UPDATE_STATUS_TEXT, useUpdateStatus } from '../../modules/updates';
import { toLocalDate } from '../../shared';

const PINYIN: readonly Choice<Settings['pinyinMode']>[] = [
  { value: 'siempre', label: 'Siempre' },
  { value: 'desvanecido', label: 'Se va quitando', accessibilityLabel: 'Se va quitando: se oculta cuando ya lo aciertas' },
  { value: 'nunca', label: 'Nunca' },
];
const AUDIO_RATES: readonly Choice<number>[] = [0.5, 0.75, 1, 1.25].map((rate) => ({
  value: rate,
  label: `${String(rate).replace('.', ',')} ×`,
  accessibilityLabel: `${String(rate).replace('.', ',')} veces`,
}));
const RETENTION: readonly Choice<number>[] = [0.8, 0.85, 0.9, 0.95].map((r) => ({ value: r, label: `${Math.round(r * 100)} %` }));
const THEMES: readonly Choice<Settings['theme']>[] = [
  { value: 'claro', label: 'Claro 月白', accessibilityLabel: 'Claro' },
  { value: 'oscuro', label: 'Oscuro 黛', accessibilityLabel: 'Oscuro' },
  { value: 'auto', label: 'Automático', accessibilityLabel: 'Automático: como el sistema' },
];
const MOTION: readonly Choice<boolean | null>[] = [
  { value: null, label: 'Como el sistema' },
  { value: true, label: 'Sí, reducir' },
  { value: false, label: 'No' },
];
const DAYS: readonly Choice<number>[] = [1, 2, 3, 4, 5, 6, 7].map((d) => ({
  value: d,
  label: String(d),
  accessibilityLabel: `${d} ${d === 1 ? 'día' : 'días'}`,
}));

/** Qué se dice al guardar cada campo (texto, no solo un cambio visual). */
const SAVED: Partial<Record<keyof Settings, string>> = {
  slangEnabled: 'Jerga de internet guardada. Lo ya aprendido no se borra: queda en pausa.',
  reminderTime: 'Hora del aviso guardada.',
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card style={{ gap: spacing.lg }}>
      <AppText variant="title" accessibilityRole="header">
        {title}
      </AppText>
      {children}
    </Card>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const { auth, pace, onboarding, content, audio } = useServices();
  const [voices, setVoices] = useState<readonly Voice[]>([]);
  const [sample, setSample] = useState<AudioRef | null>(null);
  const { settings, update, reload } = usePreferences();
  const [plan, setPlan] = useState<PacePlan | null>(null);
  const [studyPlan, setStudyPlan] = useState<StudyPlan | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [time, setTime] = useState(settings.reminderTime ?? '');
  const [timeError, setTimeError] = useState<string | null>(null);

  const loadPlan = useCallback(async () => setPlan(await pace.plan(await auth.currentLearner())), [auth, pace]);

  useEffect(() => {
    (async () => {
      setVoices(await content.listVoices());
      // Muestra de voz (RF-11.2): 你好 si está; si no, el primer ítem con audio.
      const withAudio = (await content.listItems(1)).filter((item) => item.audio !== null);
      setSample((withAudio.find((item) => item.hanzi === '你好') ?? withAudio[0])?.audio ?? null);
    })();
  }, [content]);

  const listen = async (voice: string): Promise<ListenResult> => {
    if (!sample) return 'missing';
    const result = await audio.play(sample, { rate: settings.audioRate, voice });
    return result.ok ? 'ok' : result.error === 'missing_audio' ? 'missing' : 'failed';
  };

  useEffect(() => {
    (async () => {
      const learner = await auth.currentLearner();
      setPlan(await pace.plan(learner));
      const stored = await onboarding.studyPlan(learner);
      setStudyPlan(stored);
      setTime((current) => current || stored?.time || '');
    })();
  }, [auth, pace, onboarding]);

  const save = async (patch: SettingsPatch, done = 'Guardado.') => {
    setBusy(true);
    const result = await update(patch);
    setBusy(false);
    if (!result.ok) {
      setMessage('No se pudo guardar ese valor. Nada ha cambiado.');
      return false;
    }
    setMessage(SAVED[Object.keys(patch)[0] as keyof Settings] ?? done);
    if ('minDaysPerWeek' in patch) await loadPlan();
    return true;
  };

  const choosePace = async (name: PaceName) => {
    setBusy(true);
    setPlan(await pace.choose(await auth.currentLearner(), name));
    await reload();
    setMessage(`Ritmo guardado: ${PACE_LABELS[name]}. Se aplica a tu próxima sesión (o a la de hoy si aún no la empezaste).`);
    setBusy(false);
  };

  const saveTime = async (value: string | null) => {
    if (value !== null) {
      const normalized = normalizeTime(value);
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(normalized)) {
        setTimeError('Escribe la hora como 20:30.');
        return;
      }
      setTime(normalized);
      value = normalized;
    } else {
      setTime(studyPlan?.time ?? '');
    }
    setTimeError(null);
    await save({ reminderTime: value });
  };

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.xl, gap: spacing.lg }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md }}>
        <AppText variant="display" accessibilityRole="header">
          Ajustes
        </AppText>
        <Button label="Volver" variant="secondary" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      </View>
      {message ? (
        <AppText accessibilityRole="alert" accessibilityLiveRegion="polite">
          {message}
        </AppText>
      ) : null}

      <Section title="Tu ritmo">
        {plan ? <PacePicker plan={plan} onChoose={choosePace} disabled={busy} /> : <AppText color="textSecondary">Calculando…</AppText>}
      </Section>

      <Section title="Estudio">
        <ChoiceGroup label="Pinyin" options={PINYIN} value={settings.pinyinMode} onChange={(pinyinMode) => save({ pinyinMode })} disabled={busy} />
        <ChoiceGroup
          label="Velocidad del audio"
          options={AUDIO_RATES}
          value={settings.audioRate}
          onChange={(audioRate) => save({ audioRate })}
          disabled={busy}
        />
        <VoicePicker
          voices={voices}
          value={settings.voice}
          onChange={(voice) => save({ voice }, 'Voz guardada. Suena así desde el siguiente audio.')}
          onListen={listen}
          disabled={busy}
        />
        <ChoiceGroup
          label="Cuánto quieres recordar"
          hint="Más alto = recuerdas más, pero con más repasos al día."
          options={RETENTION}
          value={settings.targetRetention}
          onChange={(targetRetention) => save({ targetRetention })}
          disabled={busy}
        />
        <Toggle
          label="Jerga de internet"
          hint="Si la quitas, lo ya aprendido queda en pausa, no se borra."
          value={settings.slangEnabled}
          onChange={(slangEnabled) => save({ slangEnabled })}
          disabled={busy}
        />
        <Toggle
          label="Guardar mis grabaciones"
          hint="Si no, tu voz se borra al pasar al siguiente ejercicio."
          value={settings.keepRecordings}
          onChange={(keepRecordings) => save({ keepRecordings })}
          disabled={busy}
        />
      </Section>

      <Section title="Apariencia">
        <ChoiceGroup label="Tema" options={THEMES} value={settings.theme} onChange={(theme) => save({ theme })} disabled={busy} />
        <ChoiceGroup
          label="Reducir movimiento"
          hint="Cambia las animaciones por fundidos suaves."
          options={MOTION}
          value={settings.reduceMotion}
          onChange={(reduceMotion) => save({ reduceMotion })}
          disabled={busy}
        />
      </Section>

      <Section title="Sonido y vibración">
        <Toggle
          label="Sonidos"
          hint="Pincel al acertar, madera al ganar un sello, acorde al terminar. Nunca mientras grabas o suena el audio."
          value={settings.uiSounds}
          onChange={(uiSounds) => save({ uiSounds })}
          disabled={busy}
        />
        <Toggle label="Vibración" value={settings.haptics} onChange={(haptics) => save({ haptics })} disabled={busy} />
      </Section>

      <Section title="Constancia">
        <ChoiceGroup
          label="Días por semana"
          hint="Una semana cuenta como constante si estudias al menos estos días."
          options={DAYS}
          value={settings.minDaysPerWeek}
          onChange={(minDaysPerWeek) => save({ minDaysPerWeek })}
          disabled={busy}
        />
        <Toggle
          label="Ocultar constancia y sellos"
          hint="En Progreso solo verás lo que ya sabes."
          value={settings.hideGamification}
          onChange={(hideGamification) => save({ hideGamification })}
          disabled={busy}
        />
        {studyPlan ? (
          <View style={{ gap: spacing.sm }}>
            <TextField
              label="Hora del aviso"
              hint={settings.reminderTime ? 'Elegida aquí.' : `La de tu plan (${studyPlan.time}).`}
              value={time}
              onChangeText={setTime}
              error={timeError}
              inputMode="numeric"
              placeholder="20:30"
            />
            {timeError ? (
              <AppText accessibilityRole="alert" weight="bold">
                {timeError}
              </AppText>
            ) : null}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              <Button label="Guardar hora" onPress={() => saveTime(time)} disabled={busy} />
              {settings.reminderTime ? (
                <Button label="Usar la hora del plan" variant="secondary" onPress={() => saveTime(null)} disabled={busy} />
              ) : null}
            </View>
          </View>
        ) : (
          <AppText color="textSecondary">No tienes plan de estudio, así que no hay aviso.</AppText>
        )}
      </Section>

      <BackupSection
        onRestored={async () => {
          await reload();
          const learner = await auth.currentLearner();
          setPlan(await pace.plan(learner));
          const stored = await onboarding.studyPlan(learner);
          setStudyPlan(stored);
          setTime(stored?.time ?? '');
        }}
      />

      <AppSection />

      {/* Botón que navega (no Link asChild): en la web, Link reemplaza el estilo y el
          botón perdía la altura mínima de 48 px (lo detectó tests/e2e/a11y.spec.ts). */}
      <Button label="Créditos y licencias" variant="secondary" onPress={() => router.push('/ajustes/creditos')} />
    </ScrollView>
  );
}

const countOf = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Respaldo (US8, RF-12): exportar, e importar en dos pasos (elegir y confirmar). */
function BackupSection({ onRestored }: { onRestored: () => Promise<void> }) {
  const { auth, backup, clock } = useServices();
  const [lastBackupAt, setLastBackupAt] = useState<number | null | undefined>(undefined);
  const [pending, setPending] = useState<BackupFile | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    (async () => setLastBackupAt((await backup.status(await auth.currentLearner())).lastBackupAt))();
  }, [auth, backup]);

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setMessage(null);
    try {
      await work();
    } finally {
      setBusy(false);
    }
  };

  const exportNow = () =>
    run(async () => {
      const result = await backup.exportNow(await auth.currentLearner());
      if (result.ok) {
        setLastBackupAt(clock.now());
        setMessage(`Respaldo listo: ${result.value.fileName}. Guárdalo fuera del teléfono (correo, Drive…).`);
      } else setMessage(backupErrorMessage(result.error, 'export'));
    });

  const pick = () =>
    run(async () => {
      const result = await backup.pick();
      if (result.ok) setPending(result.value);
      else setMessage(backupErrorMessage(result.error, 'import'));
    });

  const restore = (file: BackupFile) =>
    run(async () => {
      const result = await backup.restore(await auth.currentLearner(), file);
      setPending(null);
      if (!result.ok) {
        setMessage(backupErrorMessage(result.error, 'import'));
        return;
      }
      await onRestored();
      setLastBackupAt((await backup.status(await auth.currentLearner())).lastBackupAt);
      setMessage('Progreso recuperado del respaldo.');
    });

  return (
    <Section title="Respaldo">
      <AppText>
        {lastBackupAt === undefined
          ? 'Comprobando…'
          : lastBackupAt === null
            ? 'Aún no has hecho ningún respaldo.'
            : `Último respaldo: ${formatLongDate(toLocalDate(lastBackupAt))}.`}
      </AppText>
      <AppText color="textSecondary" variant="caption">
        Sin cuenta ni nube, tu progreso vive solo en este dispositivo. El respaldo es un archivo que puedes guardar y abrir en
        otro teléfono o navegador.
      </AppText>
      {pending ? (
        <View style={{ gap: spacing.sm }}>
          <AppText weight="bold">
            Respaldo del {formatLongDate(toLocalDate(Date.parse(pending.exportedAt)))}:{' '}
            {countOf(pending.cards.length, 'palabra o frase', 'palabras y frases')} y{' '}
            {countOf(pending.days.length, 'día', 'días')} de estudio.
          </AppText>
          <AppText>Reemplazará todo el progreso de este dispositivo. No se puede deshacer.</AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            <Button label="Reemplazar mi progreso" onPress={() => restore(pending)} disabled={busy} />
            <Button label="Cancelar" variant="secondary" onPress={() => setPending(null)} disabled={busy} />
          </View>
        </View>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          <Button label="Exportar mi progreso" onPress={exportNow} disabled={busy} />
          <Button label="Importar un respaldo" variant="secondary" onPress={pick} disabled={busy} />
        </View>
      )}
      {message ? (
        <AppText accessibilityRole="alert" accessibilityLiveRegion="polite">
          {message}
        </AppText>
      ) : null}
    </Section>
  );
}

const INSTALL_TEXT: Record<Exclude<InstallHint, 'installed' | 'prompt'>, string> = {
  ios: 'En iPhone o iPad: pulsa Compartir y luego "Añadir a pantalla de inicio". Así se abre como una app y tus datos se guardan mejor.',
  browser_menu:
    'Puedes instalarla desde el menú del navegador ("Instalar app" o "Añadir a pantalla de inicio"). Así se abre como una app y funciona sin conexión.',
};

/** Versión, estado de actualización (RF-17c) e instalar la web (RNF-01). */
function AppSection() {
  const { updates, install } = useServices();
  const status = useUpdateStatus(updates);
  const hint = useSyncExternalStore(install.onChange, install.hint, install.hint);
  const [checking, setChecking] = useState(false);
  return (
    <Section title="La app">
      <AppText>Versión {APP_VERSION}.</AppText>
      <AppText accessibilityLiveRegion="polite">{UPDATE_STATUS_TEXT[status]}</AppText>
      {status === 'pending_restart' ? (
        <Button label="Reiniciar para actualizar" onPress={() => updates.applyAndRestart()} />
      ) : (
        <Button
          label={checking ? 'Buscando…' : 'Buscar actualización'}
          variant="secondary"
          disabled={checking || status === 'downloading'}
          onPress={async () => {
            setChecking(true);
            await updates.check();
            setChecking(false);
          }}
        />
      )}
      {hint === 'prompt' ? (
        <Button label="Instalar la app" variant="secondary" onPress={() => install.prompt()} />
      ) : hint === 'installed' ? null : (
        <AppText color="textSecondary">{INSTALL_TEXT[hint]}</AppText>
      )}
    </Section>
  );
}
