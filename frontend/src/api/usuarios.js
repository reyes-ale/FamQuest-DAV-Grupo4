import axios from 'axios';
import { URL_USUARIOS } from './config';

const api = axios.create({ baseURL: URL_USUARIOS, timeout: 8000 });

// Mensaje legible a partir de un error de axios
export const mensajeError = (error) =>
  error.response?.data?.mensaje || 'No se pudo conectar con el servidor';

// --- Sesión ---
export const iniciarSesion = (correo, contrasena) =>
  api.post('/sesiones', { correo, contrasena }).then((r) => r.data);

// --- Padres ---
export const registrarPadre = (padre) => api.post('/padres', padre).then((r) => r.data);
export const obtenerPadre = (idPadre) => api.get(`/padres/${idPadre}`).then((r) => r.data);
export const actualizarPadre = (idPadre, padre) =>
  api.put(`/padres/${idPadre}`, padre).then((r) => r.data);

// --- Familias ---
export const crearFamilia = (nombre, idPadre) =>
  api.post('/familias', { nombre, idPadre }).then((r) => r.data);
export const obtenerFamilia = (idFamilia) =>
  api.get(`/familias/${idFamilia}`).then((r) => r.data);

// --- Hijos ---
export const listarHijos = (idFamilia) =>
  api.get(`/familias/${idFamilia}/hijos`).then((r) => r.data);
export const crearHijo = (idFamilia, hijo) =>
  api.post(`/familias/${idFamilia}/hijos`, hijo).then((r) => r.data);
export const obtenerHijo = (idHijo) => api.get(`/hijos/${idHijo}`).then((r) => r.data);
export const actualizarHijo = (idHijo, hijo) =>
  api.put(`/hijos/${idHijo}`, hijo).then((r) => r.data);
export const eliminarHijo = (idHijo) => api.delete(`/hijos/${idHijo}`);

// --- Avatar ---
export const obtenerAvatar = (idHijo) => api.get(`/hijos/${idHijo}/avatar`).then((r) => r.data);
export const actualizarAvatar = (idHijo, avatar) =>
  api.put(`/hijos/${idHijo}/avatar`, avatar).then((r) => r.data);
