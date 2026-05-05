const { Router } = require('express');
const { authMiddleware } = require('../../middlewares/auth');
const { checkSubscription } = require('../../middlewares/checkSubscription');
const c = require('./barberController');

const router = Router();
router.use(authMiddleware, checkSubscription);

router.get('/barbeiros', c.listBarbeiros);
router.get('/servicos', c.listServicos);
router.get('/clientes', c.listClientes);
router.post('/clientes', c.criarCliente);
router.get('/clientes/:id/historico', c.historicoCliente);
router.get('/horarios', c.listHorarios);

router.post('/servicos', c.criarServicoController);
router.patch('/servicos/reordenar', c.reordenarServicosController);
router.patch('/servicos/:id', c.atualizarServicoController);
router.delete('/servicos/:id', c.excluirServicoController);

module.exports = router;
