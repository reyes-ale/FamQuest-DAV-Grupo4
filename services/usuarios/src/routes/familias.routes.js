const express = require('express');
const router = express.Router();

const {
    crearFamilia,
    obtenerFamilia,
    agregarMiembro,
    eliminarMiembro
} = require('../controllers/familias.controller');

router.post('/', crearFamilia);

router.get('/:idFamilia', obtenerFamilia);

router.post('/:idFamilia/miembros', agregarMiembro);

router.delete('/:idFamilia/miembros/:idUsuario', eliminarMiembro);

module.exports = router;
