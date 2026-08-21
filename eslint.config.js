import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
  {
    /* Block modules define their view and editor next to the registerBlock call
       that wires them up, which react-refresh flags because the module has a
       side effect alongside its components. Splitting each block across two
       files to satisfy the rule would scatter one block over six files and make
       adding a type harder, which is the opposite of the registry's purpose.
       Fast refresh degrades to a full reload for these files; nothing else. */
    files: ['src/blog/blocks/**/*.tsx'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
);
