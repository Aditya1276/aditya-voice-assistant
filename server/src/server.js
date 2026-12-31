import { config } from './config/env.js';
import { createApp } from './app.js';

const app = createApp();
app.listen(config.port, '0.0.0.0', () => {
  console.log(`ADITYA backend listening on http://localhost:${config.port} (model: ${config.groqModel})`);
  if (!config.groqApiKey) {
    console.warn('WARNING: GROQ_API_KEY is not set. Add it to server/.env to enable AI responses.');
  }
});
