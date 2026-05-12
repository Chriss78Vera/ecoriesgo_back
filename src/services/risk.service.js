export const calculateRisk = (payload) => {
  let puntaje = 0;
  const recomendaciones = [];

  if (payload.vegetacion === 'baja') puntaje += 20;
  if (payload.vegetacion === 'media') puntaje += 10;

  if (payload.basura) puntaje += 15;
  if (payload.cerca_rio) puntaje += 10;
  if (payload.tala) puntaje += 20;

  if (payload.pendiente === 'alta') puntaje += 15;
  if (payload.pendiente === 'media') puntaje += 8;

  if (payload.inundaciones === 'frecuente') puntaje += 10;
  if (payload.inundaciones === 'a_veces') puntaje += 5;

  if (payload.deslizamientos === 'frecuente') puntaje += 10;
  if (payload.deslizamientos === 'a_veces') puntaje += 5;

  let nivel_riesgo = 'bajo';
  let color_riesgo = 'verde';

  if (puntaje >= 31 && puntaje <= 60) {
    nivel_riesgo = 'medio';
    color_riesgo = 'amarillo';
  }

  if (puntaje >= 61) {
    nivel_riesgo = 'alto';
    color_riesgo = 'rojo';
  }

  if (payload.basura) {
    recomendaciones.push('Organizar jornadas de limpieza comunitaria e instalar puntos de reciclaje.');
  }

  if (payload.tala) {
    recomendaciones.push('Reportar la tala y promover reforestacion con especies nativas.');
  }

  if (payload.vegetacion === 'baja') {
    recomendaciones.push('Impulsar reforestacion y recuperacion de areas verdes.');
  }

  if (payload.cerca_rio && payload.inundaciones !== 'nunca') {
    recomendaciones.push('Instalar senalizacion preventiva y evitar construcciones en zonas vulnerables.');
  }

  if (payload.pendiente === 'alta' || payload.deslizamientos !== 'nunca') {
    recomendaciones.push('Solicitar inspeccion tecnica y aplicar medidas de prevencion de deslizamientos.');
  }

  if (nivel_riesgo === 'bajo') {
    recomendaciones.push('Mantener practicas de cuidado ambiental y monitoreo periodico.');
  }

  return {
    puntaje,
    nivel_riesgo,
    color_riesgo,
    recomendaciones
  };
};
