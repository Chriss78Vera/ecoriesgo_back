import { query } from '../config/db.js';

const baseSelect = `
  SELECT
    e.*,
    'Ecuador' AS pais,
    p.codigo AS provincia_codigo,
    p.nombre AS provincia_nombre,
    p.latitud AS provincia_latitud,
    p.longitud AS provincia_longitud,
    c.codigo AS ciudad_codigo,
    c.nombre AS ciudad_nombre,
    c.latitud AS ciudad_latitud,
    c.longitud AS ciudad_longitud
  FROM evaluaciones e
  LEFT JOIN provincias p ON p.id = e.provincia_id
  LEFT JOIN ciudades c ON c.id = e.ciudad_id
`;

export const createEvaluation = async (payload) => {
  const sql = `
    INSERT INTO evaluaciones (
      provincia_id,
      ciudad_id,
      zona,
      descripcion,
      latitud,
      longitud,
      vegetacion,
      basura,
      cerca_rio,
      tala,
      pendiente,
      inundaciones,
      deslizamientos,
      puntaje,
      nivel_riesgo,
      color_riesgo,
      recomendaciones
    )
    VALUES (
      $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
      $11, $12, $13, $14, $15, $16, $17
    )
    RETURNING *;
  `;

  const values = [
    payload.provincia_id ?? null,
    payload.ciudad_id ?? null,
    payload.zona,
    payload.descripcion ?? null,
    payload.latitud,
    payload.longitud,
    payload.vegetacion,
    payload.basura,
    payload.cerca_rio,
    payload.tala,
    payload.pendiente,
    payload.inundaciones,
    payload.deslizamientos,
    payload.puntaje,
    payload.nivel_riesgo,
    payload.color_riesgo,
    payload.recomendaciones
  ];

  const result = await query(sql, values);
  return findEvaluationById(result.rows[0].id);
};

export const findNearbyEvaluation = async (latitud, longitud, radiusKm = 0.42) => {
  const sql = `
    SELECT *
    FROM (
      SELECT
        e.id,
        e.zona,
        e.latitud,
        e.longitud,
        e.fecha_registro,
        p.nombre AS provincia_nombre,
        c.nombre AS ciudad_nombre,
        (
          6371 * acos(
            LEAST(
              1,
              GREATEST(
                -1,
                cos(radians($1::double precision))
                * cos(radians(e.latitud::double precision))
                * cos(radians(e.longitud::double precision) - radians($2::double precision))
                + sin(radians($1::double precision))
                * sin(radians(e.latitud::double precision))
              )
            )
          )
        ) AS distancia_km
      FROM evaluaciones e
      LEFT JOIN provincias p ON p.id = e.provincia_id
      LEFT JOIN ciudades c ON c.id = e.ciudad_id
    ) nearby
    WHERE distancia_km <= $3
    ORDER BY distancia_km ASC
    LIMIT 1;
  `;

  const result = await query(sql, [latitud, longitud, radiusKm]);
  const evaluation = result.rows[0] || null;

  if (!evaluation) {
    return null;
  }

  return {
    ...evaluation,
    distancia_metros: Math.round(Number(evaluation.distancia_km) * 1000)
  };
};

export const findAllEvaluations = async () => {
  const result = await query(`${baseSelect} ORDER BY e.fecha_registro DESC;`);
  return result.rows;
};

export const findEvaluationsHistory = async ({ pais, page = 1, limit = 10 } = {}) => {
  const normalizedPage = Number.isFinite(Number(page)) && Number(page) > 0 ? Number(page) : 1;
  const normalizedLimit =
    Number.isFinite(Number(limit)) && Number(limit) > 0
      ? Math.min(Number(limit), 100)
      : 10;
  const offset = (normalizedPage - 1) * normalizedLimit;
  const values = [];
  const whereClauses = [];

  if (pais) {
    values.push(String(pais).trim().toLowerCase());
    whereClauses.push(`LOWER('Ecuador') = $${values.length}`);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';
  const countResult = await query(
    `
      SELECT COUNT(*)::int AS total
      FROM evaluaciones e
      LEFT JOIN provincias p ON p.id = e.provincia_id
      LEFT JOIN ciudades c ON c.id = e.ciudad_id
      ${whereSql};
    `,
    values
  );

  const dataResult = await query(
    `
      ${baseSelect}
      ${whereSql}
      ORDER BY e.fecha_registro DESC
      LIMIT $${values.length + 1}
      OFFSET $${values.length + 2};
    `,
    [...values, normalizedLimit, offset]
  );

  const total = countResult.rows[0]?.total ?? 0;

  return {
    items: dataResult.rows,
    total,
    page: normalizedPage,
    limit: normalizedLimit,
    totalPages: Math.ceil(total / normalizedLimit)
  };
};

export const findEvaluationById = async (id) => {
  const result = await query(`${baseSelect} WHERE e.id = $1;`, [id]);
  return result.rows[0] || null;
};

export const deleteEvaluationById = async (id) => {
  const result = await query('DELETE FROM evaluaciones WHERE id = $1 RETURNING *;', [id]);
  return result.rows[0] || null;
};

export const getDashboardSummary = async ({ pais } = {}) => {
  const values = [];
  const whereClauses = [];

  if (pais) {
    values.push(String(pais).trim().toLowerCase());
    whereClauses.push(`LOWER('Ecuador') = $${values.length}`);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  const totalsQuery = query(`
    SELECT
      COUNT(*)::int AS total_zonas,
      COUNT(*) FILTER (WHERE nivel_riesgo = 'bajo')::int AS riesgo_bajo,
      COUNT(*) FILTER (WHERE nivel_riesgo = 'medio')::int AS riesgo_medio,
      COUNT(*) FILTER (WHERE nivel_riesgo = 'alto')::int AS riesgo_alto,
      COALESCE(ROUND(AVG(puntaje)::numeric, 2), 0)::float AS promedio_puntaje
    FROM evaluaciones e
    ${whereSql};
  `, values);

  const distributionQuery = query(`
    SELECT nivel_riesgo, color_riesgo, COUNT(*)::int AS total
    FROM evaluaciones e
    ${whereSql}
    GROUP BY nivel_riesgo, color_riesgo
    ORDER BY nivel_riesgo;
  `, values);

  const recentQuery = query(`
    ${baseSelect}
    ${whereSql}
    ORDER BY e.fecha_registro DESC
    LIMIT 5;
  `, values);

  const factorQuery = query(`
    WITH factores AS (
      SELECT 'basura' AS factor, COUNT(*)::int AS total FROM evaluaciones e WHERE basura = true ${whereClauses.length ? `AND ${whereClauses.join(' AND ')}` : ''}
      UNION ALL
      SELECT 'cerca_rio', COUNT(*)::int FROM evaluaciones e WHERE cerca_rio = true ${whereClauses.length ? `AND ${whereClauses.join(' AND ')}` : ''}
      UNION ALL
      SELECT 'tala', COUNT(*)::int FROM evaluaciones e WHERE tala = true ${whereClauses.length ? `AND ${whereClauses.join(' AND ')}` : ''}
      UNION ALL
      SELECT 'vegetacion_baja', COUNT(*)::int FROM evaluaciones e WHERE vegetacion = 'baja' ${whereClauses.length ? `AND ${whereClauses.join(' AND ')}` : ''}
      UNION ALL
      SELECT 'pendiente_alta', COUNT(*)::int FROM evaluaciones e WHERE pendiente = 'alta' ${whereClauses.length ? `AND ${whereClauses.join(' AND ')}` : ''}
      UNION ALL
      SELECT 'inundaciones_frecuentes', COUNT(*)::int FROM evaluaciones e WHERE inundaciones = 'frecuente' ${whereClauses.length ? `AND ${whereClauses.join(' AND ')}` : ''}
      UNION ALL
      SELECT 'deslizamientos_frecuentes', COUNT(*)::int FROM evaluaciones e WHERE deslizamientos = 'frecuente' ${whereClauses.length ? `AND ${whereClauses.join(' AND ')}` : ''}
    )
    SELECT factor, total
    FROM factores
    ORDER BY total DESC, factor ASC
    LIMIT 1;
  `, values);

  const [totals, distribution, recent, factor] = await Promise.all([
    totalsQuery,
    distributionQuery,
    recentQuery,
    factorQuery
  ]);

  return {
    ...totals.rows[0],
    factor_mas_frecuente: factor.rows[0]?.total > 0 ? factor.rows[0] : null,
    distribucion_riesgo: distribution.rows,
    evaluaciones_recientes: recent.rows
  };
};
