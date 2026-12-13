
import axios from 'axios';
import { URL_TAREAS } from './config';

const api = axios.create({
  baseURL: URL_TAREAS,
  timeout: 8000
});

export const crearTarea = (idHijo, datos) =>
  api.post(`/hijos/${idHijo}/tareas`, datos).then((r) => r.data);

export const listarTareas = (idHijo, estado) =>
  api.get(`/hijos/${idHijo}/tareas`, {
    params: estado ? { estado } : {}
  }).then((r) => r.data);

export const obtenerTarea = (idTarea) =>
  api.get(`/tareas/${idTarea}`).then((r) => r.data);

export const actualizarTarea = (idTarea, datos) =>
  api.put(`/tareas/${idTarea}`, datos).then((r) => r.data);

export const eliminarTarea = (idTarea) =>
  api.delete(`/tareas/${idTarea}`).then((r) => r.data);

export const cambiarEstadoTarea = (idTarea, datos) =>
  api.patch(`/tareas/${idTarea}`, datos).then((r) => r.data);
