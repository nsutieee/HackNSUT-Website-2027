import tseslint from 'typescript-eslint';

export default [
  { ignores: ['.next/**', 'build/**', 'src/**'] },
  ...tseslint.configs.recommended,
];
