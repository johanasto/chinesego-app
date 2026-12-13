// Reglas de arquitectura (constitución V, docs/guia-arquitectura-y-codigo.md, ADR 0006).
// Se ejecutan con `npm run arch` en cada commit. Una violación hace fallar el commit.
/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'dominio-puro',
      severity: 'error',
      comment:
        'El dominio no depende de nada externo: ni React, ni Expo, ni adaptadores, ni otras capas. Solo de src/shared y de su propio dominio.',
      from: { path: '^src/modules/[^/]+/domain/' },
      to: {
        // ts-fsrs es la única librería permitida en el dominio (algoritmo puro, ADR 0005).
        pathNot: ['^src/modules/[^/]+/domain/', '^src/shared/', 'node_modules/ts-fsrs'],
      },
    },
    {
      name: 'dominio-sin-npm',
      severity: 'error',
      comment: 'El dominio solo puede usar ts-fsrs como librería externa.',
      from: { path: '^src/modules/[^/]+/domain/' },
      to: { dependencyTypes: ['npm', 'npm-dev', 'npm-peer', 'npm-optional', 'core'], pathNot: 'node_modules/ts-fsrs' },
    },
    {
      name: 'aplicacion-sin-adaptadores',
      severity: 'error',
      comment: 'Los casos de uso hablan con puertos, nunca con adaptadores concretos.',
      from: { path: '^src/modules/[^/]+/application/' },
      to: { path: '^src/modules/[^/]+/adapters/' },
    },
    {
      name: 'solo-api-publica-entre-modulos',
      severity: 'error',
      comment: 'Un módulo solo importa a otro por su index.ts público.',
      from: { path: '^src/modules/([^/]+)/' },
      to: {
        path: '^src/modules/([^/]+)/.+',
        pathNot: ['^src/modules/$1/', '^src/modules/[^/]+/index\\.tsx?$'],
      },
    },
    {
      name: 'pantallas-sin-adaptadores',
      severity: 'error',
      comment: 'Las rutas de src/app solo usan casos de uso y componentes, nunca adaptadores ni SQLite.',
      from: { path: '^src/app/' },
      to: { path: ['^src/modules/[^/]+/adapters/', 'node_modules/expo-sqlite'] },
    },
    {
      name: 'shared-sin-dependencias',
      severity: 'error',
      comment: 'src/shared no depende de módulos ni de la app.',
      from: { path: '^src/shared/' },
      to: { path: ['^src/modules/', '^src/app/', '^src/app-shell/'] },
    },
    {
      name: 'sin-ciclos',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: { path: ['\\.test\\.tsx?$', '^src/app/spike\\.tsx$'] },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types'],
      extensions: ['.ts', '.tsx', '.js', '.jsx', '.json'],
    },
  },
};
