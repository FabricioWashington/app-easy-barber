const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../../middlewares/auth');
const { checkSubscription } = require('../../middlewares/checkSubscription');
const ctrl = require('./configuracoesController');

router.get('/', authMiddleware, checkSubscription, ctrl.listarConfiguracoes);
router.patch('/', authMiddleware, checkSubscription, ctrl.salvarConfiguracoes);

module.exports = router;
