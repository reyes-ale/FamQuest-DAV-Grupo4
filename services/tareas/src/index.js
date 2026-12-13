
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');

const tareasRoutes = require('./routes/tareas.routes');
const desafiosRoutes = require('./routes/tareas-desafios.routes');
const nivelesRoutes = require('./routes/niveles.routes');
const progresoRoutes = require('./routes/progreso.routes');
const manejarErrores = require('./middlewares/errores');

// Cargar documentación Swagger
const fs = require('fs');

const rutaSwagger = [
    path.join(__dirname, '../FamQuestAPI.yaml'),
    path.join(__dirname, '../../../docs/FamQuestAPI.yaml')
].find(fs.existsSync);

if (!rutaSwagger) {
    throw new Error('No se encontró el archivo FamQuestAPI.yaml');
}

const swaggerDocument = YAML.load(rutaSwagger);

// Configurar el servidor de Tareas
swaggerDocument.servers = [
    { url: 'http://localhost:3002/famquest/v1' }
];

const app = express();

app.use(cors());
app.use(express.json());

// Documentación Swagger
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Ruta principal
app.get('/famquest/v1', (req, res) => {
    res.json({
        mensaje: 'Servicio de tareas de FamQuest funcionando correctamente'
    });
});

// Verificar estado del servicio
app.get('/famquest/v1/health', (req, res) => {
    res.json({
        estado: 'OK',
        servicio: 'Tareas'
    });
});

// Rutas del microservicio
app.use('/famquest/v1', tareasRoutes);
app.use('/famquest/v1', desafiosRoutes);
app.use('/famquest/v1', nivelesRoutes);
app.use('/famquest/v1', progresoRoutes);

// Manejo de errores
app.use(manejarErrores);

// Iniciar servidor
const PORT = process.env.PORT || 3002;

app.listen(PORT, () => {
    console.log(`Servicio de tareas ejecutándose en el puerto ${PORT}`);
    console.log('Documentación Swagger: http://localhost:3002/docs');
});
