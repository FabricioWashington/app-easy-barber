const { Router } = require('express');
const ctrl = require('./publicController');

const router = Router();

router.get('/:slug', ctrl.getBarbearia);
router.get('/:slug/servicos', ctrl.getServicos);
router.get('/:slug/barbeiros', ctrl.getBarbeiros);
router.get('/:slug/slots', ctrl.getSlots);
router.post('/:slug/agendar', ctrl.agendar);
router.get('/:slug/agendamentos', ctrl.getAgendamentos);
router.patch('/:slug/agendamentos/:id/cancelar', ctrl.cancelarAgendamento);

module.exports = router;
