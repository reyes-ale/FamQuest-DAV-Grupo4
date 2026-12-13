
const express = require('express');
const router = express.Router();

const {
    crearTarea,
    listarTareas,
    obtenerTarea,
    actualizarTarea,
    eliminarTarea,
    cambiarEstadoTarea
} = require('../controllers/tareas.controller');

// Rutas de tareas asociadas a un hijo
router.post('/hijos/:idHijo/tareas', crearTarea);
router.get('/hijos/:idHijo/tareas', listarTareas);

// Rutas individuales de tareas
router.get('/tareas/:idTarea', obtenerTarea);
router.put('/tareas/:idTarea', actualizarTarea);
router.delete('/tareas/:idTarea', eliminarTarea);
router.patch('/tareas/:idTarea', cambiarEstadoTarea);

module.exports = router;
