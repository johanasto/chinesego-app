# 0006 — Estructura de módulos y estado de la interfaz

**Estado:** propuesta (2026-12-13)

## Contexto
- Monolito modular + hexagonal (constitución V, docs/guia-arquitectura-y-codigo.md).
- Hay que decidir dónde vive el estado de las pantallas y cómo se inyectan los
  adaptadores.

## Decisión
- Carpetas por módulo en `src/modules/<modulo>/{domain,application,ports,adapters}`, con
  un único `index.ts` público por módulo. dependency-cruiser prohíbe importar el interior
  de otro módulo y que `domain` importe nada externo.
- **Raíz de composición** (`src/app-shell/composition.ts`): crea los adaptadores reales
  (o los dobles en las pruebas) y los entrega a los casos de uso. La interfaz recibe los
  casos de uso por un contexto de React (inyección de dependencias, sin estado).
- Estado de pantalla con **zustand 5** (MIT): almacenes pequeños por pantalla que solo
  llaman a casos de uso. La verdad persistente vive en SQLite, no en zustand.
- Eventos de dominio en memoria (por ejemplo, `AnswerRecorded`) para que `progress`
  reaccione a `review` sin acoplarse.

## Opciones descartadas
- **Redux Toolkit**: más ceremonia para una app de un usuario.
- **Solo React Context para todo**: provoca re-renderizados y mezcla la inyección con el
  estado.

## Consecuencias
- Las pantallas son finas y fáciles de probar con dobles.
- Cómo se prueba: `npm run arch` en cada commit, y pruebas de los casos de uso con
  repositorios en memoria.
