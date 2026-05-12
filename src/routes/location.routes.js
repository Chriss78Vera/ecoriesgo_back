import { Router } from 'express';
import {
  getLocationCatalogController,
  listCitiesController,
  listProvincesController
} from '../controllers/location.controller.js';

const router = Router();

router.get('/provincias', listProvincesController);
router.get('/ciudades', listCitiesController);
router.get('/catalogo', getLocationCatalogController);

export default router;
