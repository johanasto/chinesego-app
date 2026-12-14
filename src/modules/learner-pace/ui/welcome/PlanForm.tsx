// Plan "después de ___, en ___" + hora (RF-18). Con sugerencias para no empezar en blanco.
import { useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, spacing, TextField } from '../../../design-system';
import { normalizeTime, validatePlan, type PlanError, type StudyPlan } from '../../domain/onboarding';

const CUES = ['desayunar', 'almorzar', 'llegar a casa', 'cenar'];
const PLACES = ['la cocina', 'el bus', 'mi cuarto', 'la sala'];
const TIMES = ['07:30', '14:00', '21:00'];

const ERRORS: Record<PlanError, string> = {
  missing_cue: 'Escribe después de qué lo harás (por ejemplo, "almorzar").',
  missing_place: 'Escribe dónde (por ejemplo, "la cocina").',
  invalid_time: 'Escribe la hora así: 14:00.',
  too_long: 'Hazlo más corto (máximo 60 letras).',
};

function Suggestions({ values, onPick, label }: { values: string[]; onPick: (v: string) => void; label: string }) {
  return (
    <View accessibilityLabel={label} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
      {values.map((value) => (
        <Button key={value} label={value} variant="secondary" accessibilityLabel={`${label}: ${value}`} onPress={() => onPick(value)} />
      ))}
    </View>
  );
}

type Props = { initial?: StudyPlan | null; onSave: (plan: StudyPlan) => void; onSkip: () => void };

export function PlanForm({ initial, onSave, onSkip }: Props) {
  const [cue, setCue] = useState(initial?.cue ?? '');
  const [place, setPlace] = useState(initial?.place ?? '');
  const [time, setTime] = useState(initial?.time ?? '');
  const [error, setError] = useState<PlanError | null>(null);

  const save = () => {
    const plan = { cue: cue.trim(), place: place.trim(), time: normalizeTime(time) };
    const problem = validatePlan(plan);
    setError(problem);
    if (!problem) onSave(plan);
  };

  return (
    <View style={{ gap: spacing.lg }}>
      <AppText>
        Atar el estudio a algo que ya haces cada día ayuda mucho a no dejarlo. Elige un momento y un lugar; te
        avisaremos a esa hora con un recordatorio amable.
      </AppText>
      <TextField
        label="Después de…"
        value={cue}
        onChangeText={setCue}
        placeholder="almorzar"
        maxLength={60}
        error={error === 'missing_cue' || (error === 'too_long' && cue.length > 60) ? ERRORS[error] : null}
      />
      <Suggestions values={CUES} onPick={setCue} label="Sugerencia de momento" />
      <TextField
        label="En…"
        value={place}
        onChangeText={setPlace}
        placeholder="la cocina"
        maxLength={60}
        error={error === 'missing_place' ? ERRORS.missing_place : null}
      />
      <Suggestions values={PLACES} onPick={setPlace} label="Sugerencia de lugar" />
      <TextField
        label="A las (hora)"
        hint="Formato 24 horas, por ejemplo 14:00"
        value={time}
        onChangeText={setTime}
        placeholder="14:00"
        keyboardType="numbers-and-punctuation"
        maxLength={5}
        error={error === 'invalid_time' ? ERRORS.invalid_time : null}
      />
      <Suggestions values={TIMES} onPick={setTime} label="Sugerencia de hora" />
      {cue.trim() && place.trim() ? (
        <AppText variant="bodyLarge" accessibilityLiveRegion="polite">
          Tu plan: después de {cue.trim()}, en {place.trim()}
          {time ? `, a las ${normalizeTime(time)}` : ''}.
        </AppText>
      ) : null}
      <Button label="Guardar mi plan" onPress={save} />
      <Button label="Ahora no" variant="secondary" onPress={onSkip} />
    </View>
  );
}
