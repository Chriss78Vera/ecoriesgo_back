# EcoRiesgo Backend

API REST para registrar evaluaciones de riesgo ambiental, calcular un nivel de riesgo y entregar datos al frontend para mapas, listados y dashboard.

## Autores

- Christopher Vera
- Jordan Paillacho
- Lenin Simaliza

## Tecnologias

- Node.js
- Express
- PostgreSQL
- Neon PostgreSQL
- pg
- dotenv
- cors
- morgan
- nodemon
- JavaScript con ES Modules

## Instalacion

```bash
npm install
```

Crea el archivo `.env` desde `.env.example`:

```bash
cp .env.example .env
```

## Variables De Entorno

Para usar Neon se recomienda configurar `DATABASE_URL`:

```env
PORT=5050
NODE_ENV=development
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require
```

Si no usas `DATABASE_URL`, el backend toma la configuracion local:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ecoriesgo_db
DB_USER=postgres
DB_PASSWORD=postgres
```

## Base De Datos

Al iniciar el proyecto, el backend crea automaticamente las tablas si no existen:

- `provincias`
- `ciudades`
- `evaluaciones`

Tambien carga provincias y ciudades de ejemplo sin duplicarlas.

Con Neon no necesitas crear la base localmente si la base `neondb` ya existe en el panel. Solo debes tener correcta la variable `DATABASE_URL`.

## Ejecutar

Desarrollo:

```bash
npm run dev
```

Produccion:

```bash
npm start
```

La API queda disponible en:

```txt
http://localhost:5050/api
```

## Rutas

### Salud

```txt
GET /api/health
```

Verifica que la API este funcionando.

### Ubicaciones

```txt
GET /api/ubicaciones/provincias
GET /api/ubicaciones/ciudades
GET /api/ubicaciones/ciudades?provinciaId=1
GET /api/ubicaciones/catalogo
```

### Evaluaciones

```txt
POST /api/evaluaciones
GET /api/evaluaciones
GET /api/evaluaciones/:id
DELETE /api/evaluaciones/:id
GET /api/evaluaciones/resumen/dashboard
```

## Crear Evaluacion

```http
POST /api/evaluaciones
Content-Type: application/json
```

Body:

```json
{
  "provincia_id": 1,
  "ciudad_id": 1,
  "zona": "Parque cercano a quebrada",
  "descripcion": "Zona con basura acumulada y poca vegetacion",
  "latitud": -0.19812,
  "longitud": -78.48264,
  "vegetacion": "baja",
  "basura": true,
  "cerca_rio": true,
  "tala": false,
  "pendiente": "media",
  "inundaciones": "a_veces",
  "deslizamientos": "nunca"
}
```

Valores permitidos:

```txt
vegetacion: alta | media | baja
pendiente: baja | media | alta
inundaciones: nunca | a_veces | frecuente
deslizamientos: nunca | a_veces | frecuente
basura: true | false
cerca_rio: true | false
tala: true | false
```

El backend calcula automaticamente:

- `puntaje`
- `nivel_riesgo`
- `color_riesgo`
- `recomendaciones`

Antes de guardar, valida que no exista otra evaluacion dentro de un rango de `420 metros` usando latitud y longitud.

## Respuesta Exitosa

```json
{
  "success": true,
  "message": "Evaluacion creada correctamente",
  "data": {
    "id": 1,
    "provincia_id": 1,
    "provincia_nombre": "Pichincha",
    "ciudad_id": 1,
    "ciudad_nombre": "Quito",
    "zona": "Parque cercano a quebrada",
    "puntaje": 58,
    "nivel_riesgo": "medio",
    "color_riesgo": "amarillo"
  }
}
```

## Error Por Evaluacion Cercana

```json
{
  "success": false,
  "message": "Ya existe una evaluacion registrada a 2 metros de esta ubicacion."
}
```

## Postman

La coleccion esta en:

```txt
postman/ecoriesgo.postman_collection.json
```

El environment local esta en:

```txt
postman/ecoriesgo.postman_environment.json
```
