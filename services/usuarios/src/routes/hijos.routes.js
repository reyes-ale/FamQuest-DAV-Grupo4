const express = require('express');
const router = express.Router();

const {
    crearHijo,
    listarHijos,
    obtenerHijo,
    actualizarHijo,
    eliminarHijo,
    modificarPuntos
} = require('../controllers/hijos.controller');

router.post('/familias/:idFamilia/hijos', crearHijo);
router.get('/familias/:idFamilia/hijos', listarHijos);

router.get('/hijos/:idHijo', obtenerHijo);
router.put('/hijos/:idHijo', actualizarHijo);
router.delete('/hijos/:idHijo', eliminarHijo);
router.patch('/hijos/:idHijo/puntos', modificarPuntos);

module.exports = router;
