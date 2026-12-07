const express = require('express');
const router = express.Router();

const {
    registrarPadre
} = require('../controllers/padres.controller');

router.post('/', registrarPadre);

module.exports = router;
