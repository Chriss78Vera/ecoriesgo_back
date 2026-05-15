import {
  createEvaluationService,
  deleteEvaluationService,
  getDashboardSummaryService,
  getEvaluationByIdService,
  listEvaluationsHistoryService,
  listEvaluationsService
} from '../services/evaluation.service.js';
import { successResponse } from '../utils/response.js';

export const createEvaluationController = async (req, res, next) => {
  try {
    const evaluation = await createEvaluationService(req.body);
    return successResponse(res, evaluation, 'Evaluacion creada correctamente', 201);
  } catch (error) {
    return next(error);
  }
};

export const listEvaluationsController = async (req, res, next) => {
  try {
    if (
      req.query.page ||
      req.query.limit ||
      req.query.provinciaId ||
      req.query.provincia_id ||
      req.query.ciudadId ||
      req.query.ciudad_id
    ) {
      const history = await listEvaluationsHistoryService(req.query);
      return successResponse(res, history, 'Historial de evaluaciones obtenido correctamente');
    }

    const evaluations = await listEvaluationsService();
    return successResponse(res, evaluations, 'Evaluaciones obtenidas correctamente');
  } catch (error) {
    return next(error);
  }
};

export const getEvaluationByIdController = async (req, res, next) => {
  try {
    const evaluation = await getEvaluationByIdService(req.params.id);

    if (!evaluation) {
      const error = new Error('Evaluacion no encontrada');
      error.statusCode = 404;
      throw error;
    }

    return successResponse(res, evaluation, 'Evaluacion obtenida correctamente');
  } catch (error) {
    return next(error);
  }
};

export const deleteEvaluationController = async (req, res, next) => {
  try {
    const evaluation = await deleteEvaluationService(req.params.id);

    if (!evaluation) {
      const error = new Error('Evaluacion no encontrada');
      error.statusCode = 404;
      throw error;
    }

    return successResponse(res, evaluation, 'Evaluacion eliminada correctamente');
  } catch (error) {
    return next(error);
  }
};

export const getDashboardSummaryController = async (req, res, next) => {
  try {
    const summary = await getDashboardSummaryService(req.query);
    return successResponse(res, summary, 'Resumen de dashboard obtenido correctamente');
  } catch (error) {
    return next(error);
  }
};
