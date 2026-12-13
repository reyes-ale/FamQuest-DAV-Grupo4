
const express = require('express');
const router = express.Router();

const {
    consultarProgreso
} = require('../controllers/progreso.controller');

router.get('/hijos/:idHijo/progreso', consultarProgreso);

module.exports = router;
