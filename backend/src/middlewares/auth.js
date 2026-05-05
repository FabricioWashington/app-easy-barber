const jwt = require('jsonwebtoken');
const pool = require('../utils/db');
const { AppError } = require('../utils/errors');

async function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new AppError('Token não fornecido', 401));
  }

  const token = header.split(' ')[1];
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return next(new AppError('Token inválido', 401));
  }

  const { rows } = await pool.query(
    'SELECT id, barbearia_id, perfil, ativo FROM usuarios WHERE id = $1',
    [decoded.sub]
  );

  if (!rows.length || !rows[0].ativo) {
    return next(new AppError('Usuário não encontrado ou inativo', 401));
  }

  req.user = rows[0];
  next();
}

module.exports = { authMiddleware };
