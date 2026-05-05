const { Router } = require('express');
const { authMiddleware } = require('../../middlewares/auth');
const { iniciarPagamento, webhookValidapay } = require('./paymentController');

const router = Router();

router.post('/subscription/pay', authMiddleware, iniciarPagamento);
router.post('/webhooks/validapay', webhookValidapay);

module.exports = router;
