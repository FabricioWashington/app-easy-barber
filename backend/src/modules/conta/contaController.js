const { pool } = require('../../utils/db');
const { supabase } = require('../../utils/supabaseClient');
const { AppError } = require('../../utils/errors');

async function getInfoConta(req, res, next) {
  try {
    const barbearia_id = req.user.barbearia_id;
    const [profRes, servRes, subRes] = await Promise.all([
      pool.query(`SELECT COUNT(*)::int AS total FROM usuarios WHERE barbearia_id=$1 AND ativo=TRUE AND perfil='BARBEIRO'`, [barbearia_id]),
      pool.query(`SELECT COUNT(*)::int AS total FROM servicos WHERE barbearia_id=$1 AND ativo=TRUE`, [barbearia_id]),
      pool.query(`SELECT created_at FROM subscriptions WHERE barbearia_id=$1`, [barbearia_id]),
    ]);
    res.json({
      data_registro: subRes.rows[0]?.created_at || null,
      profissionais: profRes.rows[0].total,
      servicos: servRes.rows[0].total,
    });
  } catch (e) { next(e); }
}

async function deslogarTodos(req, res, next) {
  try {
    await supabase.auth.admin.signOut(req.user.id, 'global');
    res.json({ ok: true });
  } catch (e) { next(e); }
}

async function excluirConta(req, res, next) {
  try {
    if (req.user.perfil !== 'ADMIN') throw new AppError('Apenas o admin pode excluir a conta', 403);
    const barbearia_id = req.user.barbearia_id;
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(`DELETE FROM agendamentos WHERE barbearia_id=$1`, [barbearia_id]);
      await client.query(`DELETE FROM clientes WHERE barbearia_id=$1`, [barbearia_id]);
      await client.query(`DELETE FROM servicos WHERE barbearia_id=$1`, [barbearia_id]);
      await client.query(`DELETE FROM produtos WHERE barbearia_id=$1`, [barbearia_id]);
      await client.query(`DELETE FROM usuarios WHERE barbearia_id=$1`, [barbearia_id]);
      await client.query(`DELETE FROM subscriptions WHERE barbearia_id=$1`, [barbearia_id]);
      await client.query(`DELETE FROM barbearias WHERE id=$1`, [barbearia_id]);
      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
    await supabase.auth.admin.deleteUser(req.user.id);
    res.status(204).send();
  } catch (e) { next(e); }
}

module.exports = { getInfoConta, deslogarTodos, excluirConta };
