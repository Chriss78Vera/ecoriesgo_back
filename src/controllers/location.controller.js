import {
  getLocationCatalogService,
  listCitiesService,
  listProvincesService
} from '../services/location.service.js';
import { successResponse } from '../utils/response.js';

export const listProvincesController = async (req, res, next) => {
  try {
    const provinces = await listProvincesService();
    return successResponse(res, provinces, 'Provincias obtenidas correctamente');
  } catch (error) {
    return next(error);
  }
};

export const listCitiesController = async (req, res, next) => {
  try {
    const cities = await listCitiesService(req.query.provinciaId);
    return successResponse(res, cities, 'Ciudades obtenidas correctamente');
  } catch (error) {
    return next(error);
  }
};

export const getLocationCatalogController = async (req, res, next) => {
  try {
    const catalog = await getLocationCatalogService();
    return successResponse(res, catalog, 'Catalogo de ubicaciones obtenido correctamente');
  } catch (error) {
    return next(error);
  }
};
