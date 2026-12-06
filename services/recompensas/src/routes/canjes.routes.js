const { Router } = require('express');
const c = require('../controllers/canjes.controller');

const router = Router();

router.post('/hijos/:idHijo/canjes', c.canjear);
router.get('/hijos/:idHijo/canjes', c.historial);
router.get('/canjes/:idCanje', c.obtener);
router.patch('/canjes/:idCanje', c.confirmarEntrega);

module.exports = router;
