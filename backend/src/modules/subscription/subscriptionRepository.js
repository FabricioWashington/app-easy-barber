const pool = require('../../utils/db');

async function getByBarbearia(barbearia_id) {
  const { rows } = await pool.query(
    `SELECT id, status, trial_start, trial_end,
            current_period_start, current_period_end,
            payment_method, validapay_charge_id
     FROM subscriptions WHERE barbearia_id = $1`,
    [barbearia_id]
  );
  return rows[0] || null;
}

async function create(barbearia_id) {
  const { rows } = await pool.query(
    `INSERT INTO subscriptions (barbearia_id)
     VALUES ($1) RETURNING *`,
    [barbearia_id]
  );
  return rows[0];
}

async function updateChargeId(barbearia_id, chargeId, method) {
  await pool.query(
    `UPDATE subscriptions
     SET validapay_charge_id = $2, payment_method = $3
     WHERE barbearia_id = $1`,
    [barbearia_id, chargeId, method]
  );
}

async function activateByChargeId(chargeId, paidAt) {
  const periodEnd = new Date(paidAt);
  periodEnd.setDate(periodEnd.getDate() + 30);

  await pool.query(
    `UPDATE subscriptions
     SET status = 'active',
         current_period_start = $2,
         current_period_end = $3
     WHERE validapay_charge_id = $1`,
    [chargeId, paidAt, periodEnd.toISOString()]
  );
}

module.exports = { getByBarbearia, create, updateChargeId, activateByChargeId };
