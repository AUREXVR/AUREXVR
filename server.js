require('dotenv').config();
const express = require('express');
const path = require('path');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

// Conexión a Neon PostgreSQL mediante variable de entorno DATABASE_URL
const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: {
        rejectUnauthorized: false,
      },
    })
  : null;

// Servir archivos estáticos de la plataforma web AUREX
app.use(express.static(path.join(__dirname)));

// Endpoint de salud y verificación de conexión con Neon PostgreSQL
app.get(['/health', '/api/health'], async (req, res) => {
  if (!pool) {
    return res.status(200).json({
      status: 'ok',
      database: 'not_configured',
      message: 'DATABASE_URL no definida en el entorno',
    });
  }

  try {
    const result = await pool.query('SELECT NOW() AS server_time');
    return res.status(200).json({
      status: 'ok',
      database: 'connected',
      serverTime: result.rows[0].server_time,
    });
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      database: 'disconnected',
      error: error.message,
    });
  }
});

// Ruta principal
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Servidor AUREX VR escuchando en el puerto ${PORT}`);
});
