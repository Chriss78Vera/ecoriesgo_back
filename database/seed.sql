INSERT INTO provincias (codigo, nombre, latitud, longitud) VALUES
  ('PCH', 'Pichincha', -0.18065300, -78.46783400),
  ('GYS', 'Guayas', -2.17099800, -79.92235900),
  ('AZU', 'Azuay', -2.90012800, -79.00589600),
  ('MNB', 'Manabi', -1.05458000, -80.45445000),
  ('TNG', 'Tungurahua', -1.24167000, -78.61978000)
ON CONFLICT (codigo) DO UPDATE SET
  nombre = EXCLUDED.nombre,
  latitud = EXCLUDED.latitud,
  longitud = EXCLUDED.longitud;

INSERT INTO ciudades (provincia_id, codigo, nombre, latitud, longitud) VALUES
  ((SELECT id FROM provincias WHERE codigo = 'PCH'), 'UIO', 'Quito', -0.18065300, -78.46783400),
  ((SELECT id FROM provincias WHERE codigo = 'GYS'), 'GYE', 'Guayaquil', -2.17099800, -79.92235900),
  ((SELECT id FROM provincias WHERE codigo = 'AZU'), 'CUE', 'Cuenca', -2.90012800, -79.00589600),
  ((SELECT id FROM provincias WHERE codigo = 'MNB'), 'PVO', 'Portoviejo', -1.05458000, -80.45445000),
  ((SELECT id FROM provincias WHERE codigo = 'TNG'), 'AMB', 'Ambato', -1.24167000, -78.61978000)
ON CONFLICT (codigo) DO UPDATE SET
  provincia_id = EXCLUDED.provincia_id,
  nombre = EXCLUDED.nombre,
  latitud = EXCLUDED.latitud,
  longitud = EXCLUDED.longitud;
