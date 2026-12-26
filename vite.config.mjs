import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

/**
 * Runs the real /api/register handler inside the Vite dev server,
 * so `npm run dev` gives the React app and the API on one port.
 */
function registrationApi() {
  return {
    name: 'registration-api',
    configureServer(server) {
      require('./lib/env.js').loadEnv();
      const handler = require('./api/register.js');
      const { config } = require('./lib/register.js');
      const cfg = config();
      server.config.logger.info(
        `  registration storage: ${cfg.sheetsUrl ? 'Google Sheets' : cfg.allowLocalStorage ? 'local file (dev only)' : 'NOT CONFIGURED (registrations will be refused)'}` +
          ` · telegram: ${cfg.telegramToken && cfg.chatIds.length ? 'on' : 'off'}`
      );
      server.middlewares.use('/api/register', (req, res) => handler(req, res));
    },
  };
}

export default defineConfig({
  plugins: [react(), registrationApi()],
  build: { outDir: 'dist' },
});
