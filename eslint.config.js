import js from '@eslint/js';
import globals from 'globals';

// Files still in the IBM template's skeleton form. Each gate ports some of them
// and removes them from this list; it is empty once the back end and sentiment
// service are ported.
const notYetPorted = [
  'giftlink-backend/app.js',
  'giftlink-backend/models/db.js',
  'giftlink-backend/routes/giftRoutes.js',
  'giftlink-backend/routes/searchRoutes.js',
  'sentiment/index.js',
];

export default [
  {
    // The React front end is linted in its own stage (S2).
    ignores: ['**/node_modules/**', 'giftlink-frontend/**', ...notYetPorted],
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
