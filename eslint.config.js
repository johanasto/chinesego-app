// Lint (ADR 0005). Base: eslint-config-expo en formato plano.
// Regla propia (principio XIII): colores y fuentes solo desde los tokens del design-system.
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

const TOKENS_DIR = 'src/modules/design-system/tokens/**';

module.exports = defineConfig([
  expoConfig,
  {
    ignores: [
      'dist/*',
      'coverage/*',
      'node_modules/*',
      '.expo/*',
      '**/.venv/**',
      '.specify/*',
      'playwright-report/*',
      'test-results/*',
    ],
  },
  {
    files: ['**/*.{ts,tsx}'],
    ignores: [TOKENS_DIR, '**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Literal[value=/^#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/]',
          message: 'Usa un token de color del design-system, no un color suelto (principio XIII).',
        },
        {
          selector: 'Literal[value=/^(rgb|rgba|hsl|hsla)\\(/]',
          message: 'Usa un token de color del design-system, no un color suelto (principio XIII).',
        },
        {
          selector: 'Property[key.name="fontFamily"]',
          message: 'Usa un token de tipografía del design-system (principio XIII).',
        },
      ],
    },
  },
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      eqeqeq: ['error', 'always'],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },
]);
