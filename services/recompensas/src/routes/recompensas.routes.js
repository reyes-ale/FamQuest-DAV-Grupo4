const { Router } = require('express');
const c = require('../controllers/recompensas.controller');

const router = Router();

router.post('/padres/:idPadre/recompensas', c.crear);
router.get('/padres/:idPadre/recompensas', c.listarPorPadre);
router.get('/recompensas/:idRecompensa', c.obtener);
router.put('/recompensas/:idRecompensa', c.editar);
router.patch('/recompensas/:idRecompensa', c.cambiarDisponibilidad);
router.delete('/recompensas/:idRecompensa', c.eliminar);

module.exports = router;
