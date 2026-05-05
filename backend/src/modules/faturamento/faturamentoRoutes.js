const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../../middlewares/auth');
const { checkSubscription } = require('../../middlewares/checkSubscription');
const ctrl = require('./faturamentoController');

router.get('/', authMiddleware, checkSubscription, ctrl.getFaturamento);

module.exports = router;
