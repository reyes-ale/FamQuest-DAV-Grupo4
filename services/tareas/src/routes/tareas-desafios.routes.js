
const express = require('express');
const router = express.Router();

const {
    crearDesafio,
    listarDesafios,
    obtenerDesafio
} = require('../controllers/tareas-desafios.controller');

router.post('/hijos/:idHijo/desafios', crearDesafio);
router.get('/hijos/:idHijo/desafios', listarDesafios);
router.get('/desafios/:idDesafio', obtenerDesafio);

module.exports = router;
