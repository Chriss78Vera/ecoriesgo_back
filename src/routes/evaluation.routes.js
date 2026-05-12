import { Router } from 'express';
import {
  createEvaluationController,
  deleteEvaluationController,
  getDashboardSummaryController,
  getEvaluationByIdController,
  listEvaluationsController
} from '../controllers/evaluation.controller.js';
import { validateEvaluation } from '../middlewares/validateEvaluation.middleware.js';

const router = Router();

router.get('/resumen/dashboard', getDashboardSummaryController);
router.post('/', validateEvaluation, createEvaluationController);
router.get('/', listEvaluationsController);
router.get('/:id', getEvaluationByIdController);
router.delete('/:id', deleteEvaluationController);

export default router;
