import { errorResponse } from '../utils/response.js';

const VALID_VEGETACION = ['alta', 'media', 'baja'];
const VALID_PENDIENTE = ['baja', 'media', 'alta'];
const VALID_FRECUENCIA = ['nunca', 'a_veces', 'frecuente'];

const isNumeric = (value) => value !== null && value !== '' && !Number.isNaN(Number(value));
const isBoolean = (value) => typeof value === 'boolean';
const isOptionalId = (value) => value === undefined || value === null || Number.isInteger(Number(value));

export const validateEvaluation = (req, res, next) => {
  const {
    zona,
    latitud,
    longitud,
    vegetacion,
    basura,
    cerca_rio,
    tala,
    pendiente,
    inundaciones,
    deslizamientos,
    provincia_id,
    ciudad_id
  } = req.body;

  const errors = [];

  if (!zona || typeof zona !== 'string' || zona.trim() === '') {
    errors.push('El campo zona es obligatorio.');
  }

  if (!isNumeric(latitud)) {
    errors.push('El campo latitud es obligatorio y debe ser numerico.');
  }

  if (!isNumeric(longitud)) {
    errors.push('El campo longitud es obligatorio y debe ser numerico.');
  }

  if (!VALID_VEGETACION.includes(vegetacion)) {
    errors.push('El campo vegetacion debe ser alta, media o baja.');
  }

  if (!VALID_PENDIENTE.includes(pendiente)) {
    errors.push('El campo pendiente debe ser baja, media o alta.');
  }

  if (!VALID_FRECUENCIA.includes(inundaciones)) {
    errors.push('El campo inundaciones debe ser nunca, a_veces o frecuente.');
  }

  if (!VALID_FRECUENCIA.includes(deslizamientos)) {
    errors.push('El campo deslizamientos debe ser nunca, a_veces o frecuente.');
  }

  if (!isBoolean(basura)) {
    errors.push('El campo basura debe ser booleano.');
  }

  if (!isBoolean(cerca_rio)) {
    errors.push('El campo cerca_rio debe ser booleano.');
  }

  if (!isBoolean(tala)) {
    errors.push('El campo tala debe ser booleano.');
  }

  if (!isOptionalId(provincia_id)) {
    errors.push('El campo provincia_id debe ser numerico, null u omitido.');
  }

  if (!isOptionalId(ciudad_id)) {
    errors.push('El campo ciudad_id debe ser numerico, null u omitido.');
  }

  if (errors.length > 0) {
    return errorResponse(res, errors.join(' '), 400);
  }

  return next();
};
