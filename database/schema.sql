CREATE TABLE IF NOT EXISTS provincias (
  id SERIAL PRIMARY KEY,
  codigo VARCHAR(10) UNIQUE NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  latitud DECIMAL(10,8),
  longitud DECIMAL(11,8),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ciudades (
  id SERIAL PRIMARY KEY,
  provincia_id INTEGER NOT NULL REFERENCES provincias(id) ON DELETE CASCADE,
  codigo VARCHAR(10) UNIQUE NOT NULL,
  nombre VARCHAR(120) NOT NULL,
  latitud DECIMAL(10,8),
  longitud DECIMAL(11,8),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS evaluaciones (
  id SERIAL PRIMARY KEY,
  provincia_id INTEGER REFERENCES provincias(id),
  ciudad_id INTEGER REFERENCES ciudades(id),
  zona VARCHAR(150) NOT NULL,
  descripcion TEXT,
  latitud DECIMAL(10,8) NOT NULL,
  longitud DECIMAL(11,8) NOT NULL,
  vegetacion VARCHAR(20) NOT NULL,
  basura BOOLEAN NOT NULL,
  cerca_rio BOOLEAN NOT NULL,
  tala BOOLEAN NOT NULL,
  pendiente VARCHAR(20) NOT NULL,
  inundaciones VARCHAR(30) NOT NULL,
  deslizamientos VARCHAR(30) NOT NULL,
  puntaje INTEGER NOT NULL,
  nivel_riesgo VARCHAR(20) NOT NULL,
  color_riesgo VARCHAR(20) NOT NULL,
  recomendaciones TEXT[],
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_vegetacion CHECK (vegetacion IN ('alta', 'media', 'baja')),
  CONSTRAINT chk_pendiente CHECK (pendiente IN ('baja', 'media', 'alta')),
  CONSTRAINT chk_inundaciones CHECK (inundaciones IN ('nunca', 'a_veces', 'frecuente')),
  CONSTRAINT chk_deslizamientos CHECK (deslizamientos IN ('nunca', 'a_veces', 'frecuente')),
  CONSTRAINT chk_nivel_riesgo CHECK (nivel_riesgo IN ('bajo', 'medio', 'alto')),
  CONSTRAINT chk_color_riesgo CHECK (color_riesgo IN ('verde', 'amarillo', 'rojo')),
  CONSTRAINT chk_puntaje CHECK (puntaje >= 0 AND puntaje <= 100)
);

CREATE INDEX IF NOT EXISTS idx_ciudades_provincia_id ON ciudades(provincia_id);
CREATE INDEX IF NOT EXISTS idx_evaluaciones_fecha_registro ON evaluaciones(fecha_registro DESC);
CREATE INDEX IF NOT EXISTS idx_evaluaciones_nivel_riesgo ON evaluaciones(nivel_riesgo);
