import dotenv from 'dotenv';
import app from './app.js';
import { initializeDatabase } from './config/initDatabase.js';

dotenv.config();

const PORT = process.env.PORT || 5050;

const startServer = async () => {
  try {
    await initializeDatabase();

    app.listen(PORT, () => {
      console.log(`EcoRiesgo API escuchando en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('No se pudo inicializar la base de datos:', error.message);
    process.exit(1);
  }
};

startServer();
