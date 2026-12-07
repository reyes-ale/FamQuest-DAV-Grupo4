require('dotenv').config();

const express = require('express');
const cors = require('cors');

const manejarErrores = require('./middlewares/errores');

const app = express();

// Middlewares generales
app.use(cors());
app.use(express.json());

// Ruta principal para comprobar que la API funciona
app.get('/famquest/v1', (req, res) => {
  res.json({
    mensaje: 'Servicio de tareas de FamQuest funcionando correctamente'
  });
});

app.get('/famquest/v1/health', (req, res) => {
  res.json({
    estado: 'OK',
    servicio: 'Tareas'
  });
});

// Middleware para manejar errores
app.use(manejarErrores);

// Puerto del servicio
const PORT = process.env.PORT || 3002;

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servicio de tareas ejecutándose en el puerto ${PORT}`);
});
