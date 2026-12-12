const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
    testDir: './tests',
    forbidOnly: true,
    reporter: [
        ['list'],
        ['html', { open: 'never' }],
    ],
    use: {
        baseURL: 'http://localhost:3000',
        browserName: 'chromium',
        locale: 'en-US',
        viewport: { width: 1440, height: 960 },
        screenshot: 'only-on-failure',
        trace: 'retain-on-failure',
    },
});
