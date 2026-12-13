# 0005 — Herramientas de prueba y de calidad estática

**Estado:** propuesta (2026-12-13)

## Contexto
- docs/estrategia-pruebas.md pide pruebas de componente, integración, sistema y
  aceptación, cobertura de ramas, pruebas basadas en propiedades, reglas de arquitectura
  y accesibilidad.
- Todo debe ser gratuito y de licencia libre.

## Decisión (versiones verificadas el 13-12-2026)
| Necesidad | Herramienta | Licencia |
|---|---|---|
| Unitarias e integración (un solo ejecutor) | **Jest 30 + jest-expo 58** | MIT |
| Componentes de interfaz | **@testing-library/react-native 14** | MIT |
| Pruebas basadas en propiedades | **fast-check 4** (dentro de Jest) | MIT |
| Sistema web de punta a punta + capturas en claro y oscuro | **Playwright** (`@playwright/test`) contra `dist/` servido en local | Apache-2.0 |
| Accesibilidad automática en web | **@axe-core/playwright** | MPL-2.0 |
| Reglas de arquitectura | **dependency-cruiser 18** | MIT |
| Linter | **eslint-config-expo 58** (configuración plana) + regla propia contra colores y fuentes sueltos | MIT |
| Tipos | TypeScript `strict` | Apache-2.0 |
| Contraste de tokens | Prueba propia (fórmula de WCAG) sobre una lista explícita de pares | — |

Fuentes:
- https://docs.expo.dev/develop/unit-testing/
- https://registry.npmjs.org/jest-expo/latest
- https://registry.npmjs.org/fast-check/latest
- https://registry.npmjs.org/dependency-cruiser/latest

## Opciones descartadas
- **Vitest para el dominio y Jest para la interfaz**: dos ejecutores y dos
  configuraciones para una sola persona. Se prefiere un solo ejecutor.
- **Detox o Maestro para pruebas de punta a punta en Android**: requieren emulador o
  build de desarrollo y más tiempo de mantenimiento. En la v0.1, Android se valida con la
  lista de aceptación manual. Se revisa en la v0.2.

## Consecuencias
- Comandos únicos:
  - `npm test`: componente e integración, con cobertura.
  - `npm run test:e2e`: Playwright.
  - `npm run lint`, `npm run typecheck` y `npm run arch`.
- Pendiente de verificar al instalar: la versión exacta de Playwright y de
  @axe-core/playwright.
