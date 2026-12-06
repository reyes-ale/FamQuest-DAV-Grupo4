const axios = require('axios');
const { ErrorHttp } = require('../middlewares/errores');

const USUARIOS_URL = process.env.USUARIOS_URL || 'http://localhost:3001/famquest/v1';

// Convierte los errores de axios en ErrorHttp con el mismo código
function traducir(error) {
  if (error.response) {
    const { status, data } = error.response;
    if (status === 404) return new ErrorHttp(404, 'Hijo no encontrado');
    if (status === 409) return new ErrorHttp(409, 'El hijo no tiene suficientes puntos');
    return new ErrorHttp(status, (data && data.mensaje) || 'Error en el servicio Usuarios');
  }
  return new ErrorHttp(503, 'No se pudo conectar con el servicio Usuarios');
}

// PATCH /hijos/{idHijo}/puntos  Body: { delta }  (negativo para restar)
// 200 -> hijo actualizado | 404 -> no existe | 409 -> no alcanzan los puntos
async function modificarPuntos(idHijo, delta) {
  try {
    const { data } = await axios.patch(`${USUARIOS_URL}/hijos/${idHijo}/puntos`, { delta });
    return data;
  } catch (error) {
    throw traducir(error);
  }
}

// GET /hijos/{idHijo}  (se usa para conocer la edad / verificar que existe)
async function obtenerHijo(idHijo) {
  try {
    const { data } = await axios.get(`${USUARIOS_URL}/hijos/${idHijo}`);
    return data;
  } catch (error) {
    throw traducir(error);
  }
}

module.exports = { modificarPuntos, obtenerHijo };
