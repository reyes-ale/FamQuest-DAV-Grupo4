const { Router } = require('express');
const c = require('../controllers/minijuegos.controller');

const router = Router();

router.get('/minijuegos', c.listar);
router.get('/minijuegos/:idMinijuego', c.obtener);
router.post('/minijuegos/:idMinijuego/partidas', c.registrarPartida);
router.get('/hijos/:idHijo/partidas', c.historial);

module.exports = router;
