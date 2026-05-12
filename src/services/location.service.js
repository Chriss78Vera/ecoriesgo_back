import {
  findAllProvinces,
  findCities,
  findLocationCatalog
} from '../models/location.model.js';

export const listProvincesService = async () => {
  return findAllProvinces();
};

export const listCitiesService = async (provinciaId) => {
  return findCities(provinciaId);
};

export const getLocationCatalogService = async () => {
  const rows = await findLocationCatalog();
  const provincesMap = new Map();

  rows.forEach((row) => {
    if (!provincesMap.has(row.provincia_id)) {
      provincesMap.set(row.provincia_id, {
        id: row.provincia_id,
        codigo: row.provincia_codigo,
        nombre: row.provincia_nombre,
        latitud: row.provincia_latitud,
        longitud: row.provincia_longitud,
        ciudades: []
      });
    }

    const province = provincesMap.get(row.provincia_id);

    if (!row.ciudad_id) return;

    let city = province.ciudades.find((item) => item.id === row.ciudad_id);
    if (!city) {
      city = {
        id: row.ciudad_id,
        provincia_id: row.provincia_id,
        codigo: row.ciudad_codigo,
        nombre: row.ciudad_nombre,
        latitud: row.ciudad_latitud,
        longitud: row.ciudad_longitud
      };
      province.ciudades.push(city);
    }
  });

  return Array.from(provincesMap.values());
};
