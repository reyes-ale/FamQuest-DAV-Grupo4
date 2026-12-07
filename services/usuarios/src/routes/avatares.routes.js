const express = require('express');
const router = express.Router();

const {
    obtenerAvatar,
    actualizarAvatar
} = require('../controllers/avatares.controller');

router.get('/hijos/:idHijo/avatar', obtenerAvatar);
router.put('/hijos/:idHijo/avatar', actualizarAvatar);

module.exports = router;
