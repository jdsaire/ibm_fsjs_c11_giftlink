import js from '@eslint/js';
import globals from 'globals';

const jsxUsesVarsPlugin = {
  rules: {
    'jsx-uses-vars': {
      meta: {
        type: 'problem',
        schema: [],
      },
      create(context) {
        return {
          JSXOpeningElement(node) {
            if (node.name.type === 'JSXIdentifier') {
              context.sourceCode.markVariableAsUsed(node.name.name, node);
            } else if (node.name.type === 'JSXMemberExpression') {
              let obj = node.name.object;
              while (obj.type === 'JSXMemberExpression') {
                obj = obj.object;
              }
              if (obj.type === 'JSXIdentifier') {
                context.sourceCode.markVariableAsUsed(obj.name, node);
              }
            }
          },
        };
      },
    },
  },
};

export default [
  {
    ignores: ['**/node_modules/**', '**/dist/**', '**/build/**', 'giftlink-frontend/coverage/**'],
  },
  js.configs.recommended,
  {
    files: ['giftlink-backend/**/*.js', 'sentiment/**/*.js', 'scripts/**/*.mjs', '*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.node,
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['giftlink-frontend/**/*.js'],
    plugins: {
      jsxvars: jsxUsesVarsPlugin,
    },
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    rules: {
      'jsxvars/jsx-uses-vars': 'error',
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['giftlink-frontend/src/__tests__/**/*.js'],
    languageOptions: {
      globals: {
        describe: 'readonly',
        it: 'readonly',
        test: 'readonly',
        expect: 'readonly',
        beforeEach: 'readonly',
        afterEach: 'readonly',
        vi: 'readonly',
      },
    },
  },
];
