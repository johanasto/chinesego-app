# Contrato: pantallas y navegación (v0.1)

Cada pantalla se prueba en claro y oscuro, con "reducir movimiento" y con letra al 200 %.
Entre paréntesis, las historias y requisitos que cubre.

| Ruta | Pantalla | Contenido principal | Cubre |
|---|---|---|---|
| `/bienvenida` | Bienvenida (3 pasos) | ¿Empiezas de cero? → prueba de 30 (opcional) → plan "después de ___, en ___" + hora → elegir ritmo | US4, US3, RF-01, RF-18, RF-02 |
| `/` | Hoy | Botón "Empezar / continuar sesión", estado del día, constancia (ocultable), aviso de respaldo, aviso "al día / actualización pendiente" | US1, US6, US8, US9 |
| `/sesion` | Sesión | Una actividad a la vez, progreso de la sesión, pausa | US1, US5, RF-05, RF-06 |
| `/sesion/fin` | Fin de sesión | Resumen informativo, sellos estampados, "mañana: N repasos" | US1, US6, RF-10 |
| `/item/[id]` | Ficha | Hanzi, pinyin (según modo), audio, traducciones, nota, etiquetas, aviso de estado, ejemplo, "de libro" | US2, RF-03 |
| `/progreso` | Progreso | Ítems por nivel, minutos hablados, mapa de calor, lista de sellos de 北京 | US6, RF-10, RF-14, RF-15 |
| `/ajustes` | Ajustes | Todos los de RF-11, ritmo y fecha estimada, respaldo (exportar/importar), estado de actualización, créditos y licencias | US3, US7, US8, US9, RF-03.3 |
| `/ajustes/creditos` | Créditos y licencias | Atribuciones (CEDICT, Tatoeba, Arphic, fuentes, HSK, sonidos, TTS) y "voz sintética" | RF-03.3, P12 |

Actividades dentro de `/sesion`:
- **audio → significado**: escuchar y elegir entre 4 opciones.
- **significado → decirlo**: ver el español, decirlo en voz alta, grabarse (opcional),
  escuchar el modelo y autoevaluarse.
- **hanzi → lectura**: ver el hanzi, pensar la lectura, revelar y autoevaluarse.
- **completar el chunk**: frase con un hueco y 4 opciones.

Autoevaluación: 4 botones (otra vez / difícil / bien / fácil), con texto, no solo color.

Navegación: barra inferior con Hoy · Progreso · Ajustes. La sesión se abre a pantalla
completa con salida explícita ("guardar y salir").
