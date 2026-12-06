require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');

const { noEncontrada, manejadorErrores } = require('./middlewares/errores');
const recompensasRoutes = require('./routes/recompensas.routes');
const canjesRoutes = require('./routes/canjes.routes');
const minijuegosRoutes = require('./routes/minijuegos.routes');

const PORT = process.env.PORT || 3003;
const PREFIJO = '/famquest/v1';

const app = express();
app.use(cors());
app.use(express.json());

// Swagger UI en /docs (en Docker el yaml está en /app; en local, en docs/)
const candidatos = [
  path.join(__dirname, '..', 'FamQuestAPI.yaml'),
  path.join(__dirname, '..', '..', '..', 'docs', 'FamQuestAPI.yaml')
];
const rutaYaml = candidatos.find((p) => fs.existsSync(p));
if (rutaYaml) {
  const documento = YAML.load(rutaYaml);
  documento.servers = [{ url: `http://localhost:${PORT}${PREFIJO}` }];
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(documento));
}

app.get(`${PREFIJO}/salud`, (req, res) => res.json({ servicio: 'recompensas', estado: 'ok' }));

app.use(PREFIJO, recompensasRoutes);
app.use(PREFIJO, canjesRoutes);
app.use(PREFIJO, minijuegosRoutes);

app.use(noEncontrada);
app.use(manejadorErrores);

app.listen(PORT, () => {
  console.log(`Servicio Recompensas en http://localhost:${PORT}${PREFIJO} (docs en /docs)`);
});
