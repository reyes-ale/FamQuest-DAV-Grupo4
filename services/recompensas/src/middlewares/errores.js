// Error con código HTTP, para lanzarlo desde los controllers
class ErrorHttp extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
  }
}

// Envuelve un controller async para que sus errores lleguen al manejador
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// Ruta no encontrada
const noEncontrada = (req, res) => {
  res.status(404).json({ mensaje: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
};

// Manejador general de errores
// eslint-disable-next-line no-unused-vars
const manejadorErrores = (err, req, res, next) => {
  if (err.status) {
    return res.status(err.status).json({ mensaje: err.message });
  }
  console.error(err);
  res.status(500).json({ mensaje: 'Error interno del servidor' });
};

module.exports = { ErrorHttp, asyncHandler, noEncontrada, manejadorErrores };
