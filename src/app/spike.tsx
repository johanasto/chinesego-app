// PANTALLA TEMPORAL — tarea T003 (prueba técnica de riesgo, ADR 0002 y 0003).
// Comprueba en cada plataforma: (1) SQLite guarda y sobrevive a recargar;
// (2) el altavoz suena (tono de prueba); (3) se puede grabar 3 s y reproducir la grabación.
// Muestra datos de diagnóstico para saber QUÉ falla si no se oye nada.
// Se borra cuando la US5 tenga el grabador real.
import {
  createAudioPlayer,
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  type AudioPlayer,
  type AudioStatus,
} from 'expo-audio';
import * as SQLite from 'expo-sqlite';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, Text } from 'react-native';

type Line = { ok: boolean; text: string };

export default function SpikeScreen() {
  const [lines, setLines] = useState<Line[]>([]);
  const [recordingUri, setRecordingUri] = useState<string | null>(null);
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const player = useRef<AudioPlayer | null>(null);

  const log = (ok: boolean, text: string) => setLines((prev) => [...prev, { ok, text }]);

  useEffect(() => {
    void testSqlite(log);
    return () => player.current?.remove();
  }, []);

  /** Crea un reproductor nuevo cada vez y cuenta qué pasa: carga, duración, fin o silencio. */
  async function playAndReport(source: string, name: string) {
    player.current?.remove();
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    const p = createAudioPlayer(source);
    player.current = p;
    p.volume = 1;
    let reported = false;
    const sub = p.addListener('playbackStatusUpdate', (status: AudioStatus) => {
      if (status.isLoaded && !reported) {
        reported = true;
        log(status.duration > 0, `${name}: cargado, dura ${status.duration.toFixed(2)} s, silenciado: ${status.mute ? 'sí' : 'no'}`);
        p.play();
      }
      if (status.didJustFinish) {
        log(true, `${name}: terminó de sonar. ¿Lo oíste?`);
        sub.remove();
      }
    });
    setTimeout(() => {
      if (!reported) log(false, `${name}: no se pudo cargar en 4 s (archivo vacío o formato no soportado)`);
    }, 4000);
  }

  function playTone() {
    void playAndReport(TONE_WAV, 'Tono de prueba').catch((e: unknown) => log(false, `Tono falló: ${String(e)}`));
  }

  async function recordThreeSeconds() {
    try {
      const permission = await requestRecordingPermissionsAsync();
      if (!permission.granted) {
        log(false, 'Micrófono: permiso negado (la app debe degradarse a autoevaluación)');
        return;
      }
      player.current?.remove();
      player.current = null;
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      log(true, 'Grabando 3 s… habla ahora');
      await new Promise((resolve) => setTimeout(resolve, 3000));
      const seconds = recorder.getStatus().durationMillis / 1000;
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      setRecordingUri(recorder.uri);
      log(recorder.uri !== null && seconds > 1, `Grabación: ${seconds.toFixed(1)} s en ${recorder.uri ?? 'sin archivo'}`);
    } catch (error) {
      log(false, `Grabación falló: ${String(error)}`);
    }
  }

  function playRecording() {
    if (!recordingUri) {
      log(false, 'Primero graba algo');
      return;
    }
    void playAndReport(recordingUri, 'Grabación').catch((e: unknown) => log(false, `Reproducir falló: ${String(e)}`));
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 24, gap: 12 }}>
      <Text accessibilityRole="header" style={{ fontSize: 22 }}>
        Prueba técnica · {Platform.OS}
      </Text>
      <Text>Sube el volumen multimedia del teléfono antes de empezar.</Text>
      <Pressable accessibilityRole="button" onPress={playTone} style={{ padding: 16, borderWidth: 1 }}>
        <Text>0. Probar altavoz (tono de 1 s)</Text>
      </Pressable>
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

/** Tono de 440 Hz, 1 s, WAV PCM 16 bits mono 8 kHz, generado aquí (sin archivos ni red). */
const TONE_WAV = (() => {
  const rate = 8000;
  const samples = rate;
  const bytes = new Uint8Array(44 + samples * 2);
  const view = new DataView(bytes.buffer);
  const text = (offset: number, s: string) => [...s].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)));
  text(0, 'RIFF');
  view.setUint32(4, 36 + samples * 2, true);
  text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, 'data');
  view.setUint32(40, samples * 2, true);
  for (let i = 0; i < samples; i++) {
    const fade = Math.min(1, i / 400, (samples - i) / 400);
    view.setInt16(44 + i * 2, Math.round(Math.sin((2 * Math.PI * 440 * i) / rate) * 12000 * fade), true);
  }
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const [a = 0, b = 0, c = 0] = [bytes[i], bytes[i + 1], bytes[i + 2]];
    const n = (a << 16) | (b << 8) | c;
    out += chars[(n >> 18) & 63]! + chars[(n >> 12) & 63]! + (i + 1 < bytes.length ? chars[(n >> 6) & 63]! : '=') + (i + 2 < bytes.length ? chars[n & 63]! : '=');
  }
  return `data:audio/wav;base64,${out}`;
})();
