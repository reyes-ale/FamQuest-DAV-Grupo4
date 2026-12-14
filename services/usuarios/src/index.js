const express = require('express');
const cors = require('cors');
const path = require('path');
const YAML = require('yamljs');
const pool = require('./db');
const swaggerUi = require('swagger-ui-express');
const sesionesRoutes = require('./routes/sesiones.routes');
const familiasRoutes = require('./routes/familias.routes');
const padresRoutes = require('./routes/padres.routes');
const hijosRoutes = require('./routes/hijos.routes');
const avataresRoutes = require('./routes/avatares.routes');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;


app.use(cors());
app.use(express.json());
app.use('/famquest/v1/sesiones', sesionesRoutes);
app.use('/famquest/v1/padres', padresRoutes);
app.use('/famquest/v1/familias', familiasRoutes);
app.use('/famquest/v1', hijosRoutes);
app.use('/famquest/v1', avataresRoutes);

// Swagger
const swaggerDocument = YAML.load(
  path.resolve(__dirname, '../../../docs/FamQuestAPI.yaml')
);

swaggerDocument.servers = [
  { url: `http://localhost:${PORT}/famquest/v1` }
];

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));



// Prueba
app.get('/famquest/v1/health', (req, res) => {
  res.status(200).json({
    servicio: 'Usuarios',
    estado: 'funcionando'
  });
});

app.get('/famquest/v1/health/db', async (req, res) => {
  try {
    const resultado = await pool.query('SELECT NOW()');

    res.status(200).json({
      servicio: 'Usuarios',
      baseDatos: 'conectada',
      fecha: resultado.rows[0].now
    });
  } catch (error) {
    console.error('Error al conectar con PostgreSQL:', error);

    res.status(500).json({
      servicio: 'Usuarios',
      baseDatos: 'desconectada',
      error: 'No se pudo conectar con PostgreSQL'
    });
  }
});




// Iniciar servidor
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servicio Usuarios ejecutándose en el puerto ${PORT}`);
  console.log(`Documentación Swagger: http://localhost:${PORT}/docs`);
});
