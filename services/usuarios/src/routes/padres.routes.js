const express = require('express');
const router = express.Router();

const {
    registrarPadre,
    obtenerPadre,
    actualizarPadre
} = require('../controllers/padres.controller');

router.post('/', registrarPadre);
router.get('/:idPadre', obtenerPadre);
router.put('/:idPadre', actualizarPadre);

module.exports = router;
