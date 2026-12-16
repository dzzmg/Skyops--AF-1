import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

/**
 * Architecture rules are enforced by the linter, not only by convention:
 *  - a feature may use another feature ONLY through its public API (index.ts);
 *  - shared/ and core/ are the lowest layers: they may not depend on features or app;
 *  - features may not depend on the app layer (composition root).
 */
const DEEP_FEATURE_IMPORT = {
  group: ['@/features/*/*'],
  message: 'Import from the feature public API (@/features/<name>) instead of its internal files.',
};
const APP_IMPORT = { group: ['@/app', '@/app/*'], message: 'Only the app layer may depend on the app layer.' };
const FEATURE_IMPORT = { group: ['@/features', '@/features/*'], message: 'shared/ and core/ must not depend on features.' };

export default tseslint.config(
  { ignores: ['dist', 'public/mockServiceWorker.js', 'coverage'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: { ecmaVersion: 2022, globals: globals.browser },
    plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      'no-restricted-imports': ['error', { patterns: [DEEP_FEATURE_IMPORT] }],
    },
  },
  {
    files: ['src/features/**/*.{ts,tsx}'],
    rules: { 'no-restricted-imports': ['error', { patterns: [DEEP_FEATURE_IMPORT, APP_IMPORT] }] },
  },
  {
    files: ['src/shared/**/*.{ts,tsx}', 'src/core/**/*.{ts,tsx}'],
    rules: { 'no-restricted-imports': ['error', { patterns: [DEEP_FEATURE_IMPORT, APP_IMPORT, FEATURE_IMPORT] }] },
  },
);
