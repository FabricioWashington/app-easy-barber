const { Router } = require('express');
const { authMiddleware } = require('../../middlewares/auth');
const { checkSubscription } = require('../../middlewares/checkSubscription');
const c = require('./scheduleController');

const router = Router();
router.use(authMiddleware, checkSubscription);

router.get('/agenda', c.getAgenda);
router.get('/agenda/slots', c.getSlotsController);
router.post('/agendamentos', c.criarAgendamento);
router.patch('/agendamentos/:id', c.atualizarAgendamento);
router.delete('/agendamentos/:id', c.cancelarAgendamento);

router.get('/bloqueios', c.getBloqueiosController);
router.post('/bloqueios', c.criarBloqueioController);
router.delete('/bloqueios/:id', c.excluirBloqueioController);

router.get('/cancelados', c.getCanceladosController);
router.get('/recorrencias', c.getRecorrenciasController);

module.exports = router;
