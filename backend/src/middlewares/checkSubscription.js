const pool = require('../utils/db');
const { AppError } = require('../utils/errors');

const BLOCKED_ACTIONS = ['POST /agendamentos', 'POST /clientes'];

async function checkSubscription(req, res, next) {
  const action = `${req.method} ${req.path}`;
  const isBlockedAction = BLOCKED_ACTIONS.some((a) => action.startsWith(a));

  const { rows } = await pool.query(
    'SELECT status, trial_end, current_period_end FROM subscriptions WHERE barbearia_id = $1',
    [req.user.barbearia_id]
  );

  if (!rows.length) return next();

  const sub = rows[0];
  const now = new Date();

  const isTrialValid = sub.status === 'trial' && new Date(sub.trial_end) > now;
  const isActiveValid = sub.status === 'active' && new Date(sub.current_period_end) > now;

  if (isTrialValid || isActiveValid) return next();

  // Auto-transition trial → blocked
  if (sub.status === 'trial' && new Date(sub.trial_end) <= now) {
    await pool.query(
      "UPDATE subscriptions SET status = 'blocked' WHERE barbearia_id = $1",
      [req.user.barbearia_id]
    );
  }

  if (isBlockedAction) {
    return next(new AppError('Assinatura expirada. Efetue o pagamento para continuar.', 402));
  }

  next();
}

module.exports = { checkSubscription };
