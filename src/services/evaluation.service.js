import {
  createEvaluation,
  deleteEvaluationById,
  findAllEvaluations,
  findEvaluationById,
  findEvaluationsHistory,
  findNearbyEvaluation,
  getDashboardSummary
} from '../models/evaluation.model.js';
import { calculateRisk } from './risk.service.js';

const DUPLICATE_RADIUS_KM = 0.42;

export const createEvaluationService = async (payload) => {
  const latitud = Number(payload.latitud);
  const longitud = Number(payload.longitud);
  const nearbyEvaluation = await findNearbyEvaluation(latitud, longitud, DUPLICATE_RADIUS_KM);

  if (nearbyEvaluation) {
    const error = new Error(
      `Ya existe una evaluacion registrada a ${nearbyEvaluation.distancia_metros} metros de esta ubicacion.`
    );
    error.statusCode = 409;
    throw error;
  }

  const risk = calculateRisk(payload);
  return createEvaluation({
    ...payload,
    latitud,
    longitud,
    provincia_id: payload.provincia_id ?? null,
    ciudad_id: payload.ciudad_id ?? null,
    ...risk
  });
};

export const listEvaluationsService = async () => {
  return findAllEvaluations();
};

export const listEvaluationsHistoryService = async (filters) => {
  return findEvaluationsHistory(filters);
};

export const getEvaluationByIdService = async (id) => {
  return findEvaluationById(id);
};

export const deleteEvaluationService = async (id) => {
  return deleteEvaluationById(id);
};

export const getDashboardSummaryService = async (filters) => {
  return getDashboardSummary(filters);
};
