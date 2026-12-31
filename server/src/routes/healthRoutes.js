import { Router } from 'express';
import { config } from '../config/env.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'ADITYA',
    model: config.groqModel,
    apiKeyConfigured: Boolean(config.groqApiKey),
  });
});

export default router;
