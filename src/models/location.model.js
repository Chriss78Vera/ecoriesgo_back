import { query } from '../config/db.js';

const normalizedCityNameSql =
  "LOWER(TRANSLATE(TRIM(nombre), 'áéíóúÁÉÍÓÚñÑüÜ', 'aeiouAEIOUnNuU'))";

export const findAllProvinces = async () => {
  const result = await query('SELECT * FROM provincias ORDER BY nombre ASC;');
  return result.rows;
};

export const findCities = async (provinciaId) => {
  const params = [];
  let sql = `
    SELECT DISTINCT ON (${normalizedCityNameSql})
      *
    FROM ciudades
  `;

  if (provinciaId) {
    params.push(provinciaId);
    sql += ' WHERE provincia_id = $1';
  }

  sql += ` ORDER BY ${normalizedCityNameSql}, nombre ASC, id ASC;`;

  const result = await query(sql, params);
  return result.rows.sort((a, b) => a.nombre.localeCompare(b.nombre));
};

export const findLocationCatalog = async () => {
  const result = await query(`
    SELECT
      p.id AS provincia_id,
      p.codigo AS provincia_codigo,
      p.nombre AS provincia_nombre,
      p.latitud AS provincia_latitud,
      p.longitud AS provincia_longitud,
      c.id AS ciudad_id,
      c.codigo AS ciudad_codigo,
      c.nombre AS ciudad_nombre,
      c.latitud AS ciudad_latitud,
      c.longitud AS ciudad_longitud
    FROM provincias p
    LEFT JOIN (
      SELECT DISTINCT ON (provincia_id, ${normalizedCityNameSql})
        *
      FROM ciudades
      ORDER BY provincia_id, ${normalizedCityNameSql}, id ASC
    ) c ON c.provincia_id = p.id
    ORDER BY p.nombre ASC, c.nombre ASC;
  `);

  return result.rows;
};
