const { Router } = require('express');
const { authMiddleware } = require('../../middlewares/auth');
const { getSubscription } = require('./subscriptionController');

const router = Router();
router.use(authMiddleware);
router.get('/subscription', getSubscription);

module.exports = router;
