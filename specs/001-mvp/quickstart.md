# Quickstart — cómo validar la v0.1 de punta a punta

Guía de validación, no de implementación. Los comandos se fijarán en `package.json`
durante la construcción.

## Requisitos
- PC: Node 26 y Git. Python 3.12 solo si se regenera el contenido.
- Teléfono Android con la app Expo Go (durante el desarrollo) o con el APK instalado.
- Navegadores: Chrome, Firefox y, si es posible, Safari (en un iPhone).

## 1. Calidad estática y pruebas automáticas
| Comando | Qué debe pasar |
|---|---|
| `npm run typecheck` | 0 errores de tipos |
| `npm run lint` | 0 errores (incluida la regla contra colores y fuentes sueltos) |
| `npm run arch` | 0 violaciones de la regla de dependencias |
| `npm test` | Todo en verde; cobertura del dominio ≥ 80 % de líneas y ramas |
| `npm run content:validate` | 100 % de los ítems válidos según el esquema, con audio y licencia |
| `npm run test:e2e` | Flujos web en claro y oscuro; 0 fallos de axe graves |

## 2. Escenarios de sistema (ver spec.md y contracts/pantallas.md)
1. **Sin conexión (US1):** activa el modo avión, abre la app y completa una sesión. El
   progreso se guarda.
2. **Cierre a mitad (RNF-11):** cierra la app en mitad de la sesión y vuelve a abrirla.
   Se retoma en la misma actividad sin perder respuestas.
3. **Ficha (US2):** abre un ítem coloquial. Se ven las etiquetas, el aviso "revisado por
   IA", el audio y el equivalente "de libro".
4. **Grabarse (US5):** graba, escucha tu grabación y el modelo. Si niegas el micrófono, la
   actividad sigue con autoevaluación.
5. **Ritmo y plan (US3, US4):** cambia a Relajado y la fecha estimada se actualiza. Si ya
   estudiaste hoy, no llega el recordatorio.
6. **Constancia y sellos (US6):** con un reloj de prueba, el cambio de semana del domingo
   a las 23:59:59 al lunes a las 00:00 se cuenta bien.
7. **Temas y sonidos (US7):** cambia entre claro y oscuro y activa "reducir movimiento".
   Con letra al 200 % nada se corta. No suena nada de la interfaz mientras grabas.
8. **Respaldo (US8):** exporta, borra los datos e importa: todo vuelve. Un archivo
   inválido o de una versión más nueva se rechaza sin tocar nada.
9. **Actualización (US9):** publica N+1 con EAS Update. El teléfono la descarga y, al
   reiniciar, conserva el progreso.

## 3. Aceptación del usuario
La lista de 8 pasos de docs/estrategia-pruebas.md §10, en tu teléfono. Los defectos se
registran en docs/defectos.md. Criterio de salida: SC-008.
