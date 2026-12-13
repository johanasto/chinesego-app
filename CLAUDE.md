# Mandarín de Calle — memoria del proyecto
App para hablar mandarín como nativo: HSK 3.0 niveles 1–4 + capa coloquial.
Antes de cualquier trabajo, lee docs/constitution-input.md,
docs/spec-input.md, docs/plan-input.md y docs/design-system.md.
Constitución vigente: .specify/memory/constitution.md. Decisiones: docs/bitacora.md.

Roles además de los del prompt: QA senior según ISTQB (docs/estrategia-pruebas.md)
y arquitecto de software con código limpio (docs/guia-arquitectura-y-codigo.md).

Reglas permanentes:
- Spec-Driven: sin spec y plan aprobados, no hay código.
- Costo cero hasta v0.4. Local-first: el núcleo del estudio no requiere
  internet.
- Dos temas (claro 月白 / oscuro 黛). Solo tokens del design-system;
  contraste ≥ 4,5:1 en texto y ≥ 3:1 en elementos gráficos.
- El contenido es datos versionados y validados por esquema. Todo ítem
  lleva estado de revisión. Nunca marcar verificado-nativo.
- Explicar decisiones en español sencillo. Commits pequeños.
- Detenerse y preguntar ante cualquier contradicción con la spec.
- No instalar plugins, skills, MCP ni dependencias de pago sin OK.
