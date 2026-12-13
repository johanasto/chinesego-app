// PANTALLA TEMPORAL — tarea T003 (prueba técnica de riesgo, ADR 0002 y 0003).
// Comprueba en cada plataforma: (1) SQLite guarda y sobrevive a recargar;
// (2) se puede grabar 3 s y reproducir la grabación.
// Se borra cuando la Fase 2 tenga los adaptadores reales.
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioRecorder,
} from 'expo-audio';
import * as SQLite from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, Text } from 'react-native';

type Line = { ok: boolean; text: string };

export default function SpikeScreen() {
  const [lines, setLines] = useState<Line[]>([]);
  const [recordingUri, setRecordingUri] = useState<string | null>(null);
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const player = useAudioPlayer(recordingUri);

  const log = (ok: boolean, text: string) => setLines((prev) => [...prev, { ok, text }]);

  useEffect(() => {
    void testSqlite(log);
  }, []);

  async function recordThreeSeconds() {
    try {
      const permission = await requestRecordingPermissionsAsync();
      if (!permission.granted) {
        log(false, 'Micrófono: permiso negado (la app debe degradarse a autoevaluación)');
        return;
      }
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      log(true, 'Grabando 3 s…');
      await new Promise((resolve) => setTimeout(resolve, 3000));
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      setRecordingUri(recorder.uri);
      log(recorder.uri !== null, `Grabación lista: ${recorder.uri ?? 'sin archivo'}`);
    } catch (error) {
      log(false, `Grabación falló: ${String(error)}`);
    }
  }

  function playRecording() {
    if (!recordingUri) {
      log(false, 'Primero graba algo');
      return;
    }
    player.seekTo(0);
    player.play();
    log(true, 'Reproduciendo la grabación');
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 24, gap: 12 }}>
      <Text accessibilityRole="header" style={{ fontSize: 22 }}>
        Prueba técnica · {Platform.OS}
      </Text>
      <Pressable accessibilityRole="button" onPress={recordThreeSeconds} style={{ padding: 16, borderWidth: 1 }}>
        <Text>1. Grabar 3 segundos</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={playRecording} style={{ padding: 16, borderWidth: 1 }}>
        <Text>2. Escuchar la grabación</Text>
      </Pressable>
      {lines.map((line, index) => (
        <Text key={index}>
          {line.ok ? 'OK  ' : 'FALLA  '}
          {line.text}
        </Text>
      ))}
    </ScrollView>
  );
}

async function testSqlite(log: (ok: boolean, text: string) => void) {
  try {
    const db = await SQLite.openDatabaseAsync('spike.db');
    await db.execAsync('CREATE TABLE IF NOT EXISTS visits (id INTEGER PRIMARY KEY, at INTEGER NOT NULL);');
    await db.withTransactionAsync(async () => {
      await db.runAsync('INSERT INTO visits (at) VALUES (?);', Date.now());
    });
    const row = await db.getFirstAsync<{ total: number }>('SELECT COUNT(*) AS total FROM visits;');
    const total = row?.total ?? 0;
    log(true, `SQLite: ${total} visita(s) guardada(s). Recarga la página: el número debe subir.`);
  } catch (error) {
    log(false, `SQLite falló: ${String(error)}`);
  }
}
