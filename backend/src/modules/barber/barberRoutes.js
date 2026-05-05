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

router.post('/barbeiros', c.criarBarbeiroController);
router.patch('/barbeiros/:id', c.atualizarBarbeiroController);
router.delete('/barbeiros/:id', c.excluirBarbeiroController);
router.get('/barbeiros/:id/horarios', c.getHorariosProfissionalController);
router.patch('/barbeiros/:id/horarios', c.setHorariosProfissionalController);
router.get('/barbeiros/:id/servicos', c.getServicosProfissionalController);
router.patch('/barbeiros/:id/servicos', c.setServicosProfissionalController);

router.get('/clientes/banidos', c.getClientesBanidosController);
router.patch('/clientes/:id/banir', c.banirClienteController);
router.patch('/clientes/:id/desbanir', c.desbanirClienteController);

module.exports = router;
