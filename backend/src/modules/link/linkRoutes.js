const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../../middlewares/auth');
const { checkSubscription } = require('../../middlewares/checkSubscription');
const ctrl = require('./linkController');

router.get('/', authMiddleware, checkSubscription, ctrl.getLink);
router.patch('/', authMiddleware, checkSubscription, ctrl.salvarLink);

module.exports = router;
