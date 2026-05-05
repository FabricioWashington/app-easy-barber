const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../../middlewares/auth');
const { checkSubscription } = require('../../middlewares/checkSubscription');
const ctrl = require('./produtosController');

router.get('/', authMiddleware, checkSubscription, ctrl.listarProdutos);
router.post('/', authMiddleware, checkSubscription, ctrl.criarProduto);
router.patch('/:id', authMiddleware, checkSubscription, ctrl.atualizarProduto);
router.delete('/:id', authMiddleware, checkSubscription, ctrl.excluirProduto);

module.exports = router;
