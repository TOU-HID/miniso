module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
    project: './tsconfig.eslint.json',
    tsconfigRootDir: __dirname,
  },
  plugins: ['@typescript-eslint'],
  extends: ['eslint:recommended', 'plugin:@typescript-eslint/recommended'],
  env: { node: true, es2022: true, jest: true },
  rules: {
    '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
  },
  // .eslintrc.cjs itself isn't part of tsconfig.eslint.json's "include" (only src/tests
  // are) — typed linting requires every linted file to be in the program, so exclude this
  // plain CJS config file rather than pulling it into the TS project for no benefit.
  ignorePatterns: ['dist/', 'node_modules/', '.eslintrc.cjs'],
};
