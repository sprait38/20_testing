module.exports = {
  root: true,
  extends: ['airbnb-base', 'plugin:cypress/recommended'],
  plugins: ['prettier', 'cypress'],
  env: {
    browser: true,
    node: true,
    es2021: true,
  },
  rules: {
    'no-alert': 0,
    'no-param-reassign': [2, { props: false }],
    'no-plusplus': 0,
    'no-iterator': 0,
    'no-restricted-syntax': [2, 'WithStatement'],
    'func-style': 0,
  },
  overrides: [
    {
      // конфиг Cypress и тесты — это dev-инструменты, cypress лежит в devDependencies
      files: ['cypress.config.js', 'cypress/**/*.js'],
      rules: {
        'import/no-extraneous-dependencies': [2, { devDependencies: true }],
      },
    },
  ],
};
