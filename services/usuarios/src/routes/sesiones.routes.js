
const express = require('express');
const router = express.Router();

const {
    iniciarSesion
} = require('../controllers/sesiones.controller');

router.post('/', iniciarSesion);

module.exports = router;
