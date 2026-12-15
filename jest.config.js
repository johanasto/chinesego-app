// Pruebas de componente e integración (ADR 0005, docs/estrategia-pruebas.md).
// Un solo ejecutor: Jest 30 + jest-expo. Cobertura mínima del dominio: 80 % (principio XI).
const fs = require('node:fs');

// El umbral se aplica solo a las carpetas que ya tienen código (si no, Jest falla
// con "Coverage data ... was not found" mientras el dominio está vacío).
const COVERED_AREAS = ['src/modules/*/domain/**', 'src/shared/**'];
const hasSourceFiles = (glob) =>
  fs.globSync(`${glob}/*.{ts,tsx}`).some((file) => !/(\.test\.tsx?|index\.ts)$/.test(file));
const coverageThreshold = Object.fromEntries(
  COVERED_AREAS.filter(hasSourceFiles).map((glob) => [`./${glob}`, { lines: 80, branches: 80 }]),
);

/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  testMatch: ['**/*.test.ts', '**/*.test.tsx', '**/*.contract.test.ts'],
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/tests/e2e/'],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/app/**',
    '!src/**/*.d.ts',
    '!src/**/index.ts',
  ],
  coverageThreshold,
  // Metro convierte cada audio en un número; en Jest basta un sustituto.
  moduleNameMapper: { '\\.opus$': '<rootDir>/tests/support/assetStub.js' },
  clearMocks: true,
};
