import { Router } from 'express';
import evaluationRoutes from './evaluation.routes.js';
import locationRoutes from './location.routes.js';

const router = Router();

router.get('/health', (req, res) => {
  return res.json({
    success: true,
    message: 'EcoRiesgo API funcionando'
  });
});

router.use('/evaluaciones', evaluationRoutes);
router.use('/ubicaciones', locationRoutes);

export default router;
