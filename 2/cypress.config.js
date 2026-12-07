const { defineConfig } = require('cypress');

module.exports = defineConfig({
  projectId: 'j6s9yj',
  video: false,
  e2e: {
    baseUrl: 'http://localhost:3000',
    // eslint-disable-next-line no-unused-vars
    setupNodeEvents(on, config) {
      // здесь можно подключить свои node-события Cypress
    },
  },
});
