import axios from 'axios';
import { URL_RECOMPENSAS, URL_USUARIOS } from './config';

const api = axios.create({ baseURL: URL_RECOMPENSAS, timeout: 8000 });

// Mensaje legible a partir de un error de axios
export const mensajeError = (error) =>
  error.response?.data?.mensaje || 'No se pudo conectar con el servidor';

// --- Recompensas ---
export const listarRecompensas = (idPadre, soloDisponibles = false) =>
  api
    .get(`/padres/${idPadre}/recompensas`, {
      params: soloDisponibles ? { disponible: true } : {}
    })
    .then((r) => r.data);

export const crearRecompensa = (idPadre, datos) =>
  api.post(`/padres/${idPadre}/recompensas`, datos).then((r) => r.data);

export const editarRecompensa = (idRecompensa, datos) =>
  api.put(`/recompensas/${idRecompensa}`, datos).then((r) => r.data);

export const cambiarDisponibilidad = (idRecompensa, disponible) =>
  api.patch(`/recompensas/${idRecompensa}`, { disponible }).then((r) => r.data);

export const eliminarRecompensa = (idRecompensa) => api.delete(`/recompensas/${idRecompensa}`);

// --- Canjes ---
export const canjearRecompensa = (idHijo, idRecompensa) =>
  api.post(`/hijos/${idHijo}/canjes`, { idRecompensa }).then((r) => r.data);

export const historialCanjes = (idHijo) => api.get(`/hijos/${idHijo}/canjes`).then((r) => r.data);

export const confirmarEntrega = (idCanje) =>
  api.patch(`/canjes/${idCanje}`, { estado: 'ENTREGADO' }).then((r) => r.data);

// --- Minijuegos ---
export const listarMinijuegos = (edad) =>
  api.get('/minijuegos', { params: edad !== undefined ? { edad } : {} }).then((r) => r.data);

export const registrarPartida = (idMinijuego, idHijo, puntaje) =>
  api.post(`/minijuegos/${idMinijuego}/partidas`, { idHijo, puntaje }).then((r) => r.data);

export const historialPartidas = (idHijo) => api.get(`/hijos/${idHijo}/partidas`).then((r) => r.data);

// Puntos actuales del hijo (viven en el servicio Usuarios)
export const puntosDelHijo = (idHijo) =>
  axios
    .get(`${URL_USUARIOS}/hijos/${idHijo}`, { timeout: 8000 })
    .then((r) => r.data.puntosActuales ?? r.data.puntos_actuales ?? 0);
