const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../../middlewares/auth');
const { checkSubscription } = require('../../middlewares/checkSubscription');
const ctrl = require('./mensagensController');

router.get('/', authMiddleware, checkSubscription, ctrl.listarMensagens);
router.patch('/', authMiddleware, checkSubscription, ctrl.salvarMensagens);
router.post('/reset/:campo', authMiddleware, checkSubscription, ctrl.resetarMensagem);

module.exports = router;
