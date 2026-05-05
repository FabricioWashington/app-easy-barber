const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../../middlewares/auth');
const ctrl = require('./contaController');

router.get('/', authMiddleware, ctrl.getInfoConta);
router.post('/deslogar-todos', authMiddleware, ctrl.deslogarTodos);
router.delete('/', authMiddleware, ctrl.excluirConta);

module.exports = router;
