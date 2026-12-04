import js from '@eslint/js';
import globals from 'globals';

export default [
  {
    // The React front end is linted in its own stage (S2).
    ignores: ['**/node_modules/**', 'giftlink-frontend/**'],
  },
  js.configs.recommended,
  {
    files: ['**/*.js', '**/*.mjs'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.node,
    },
    rules: {
      // Express recognises an error handler by its four arguments, even when
      // the last one is unused; a leading underscore marks that on purpose.
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
];
