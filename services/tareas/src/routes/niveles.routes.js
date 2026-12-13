
const express = require('express');
const router = express.Router();

const {
    listarNiveles,
    listarInsignias,
    listarInsigniasHijo
} = require('../controllers/niveles.controller');

// Consultar niveles
router.get('/niveles', listarNiveles);

// Consultar insignias disponibles
router.get('/insignias', listarInsignias);

// Consultar insignias obtenidas por un hijo
router.get('/hijos/:idHijo/insignias', listarInsigniasHijo);

module.exports = router;
