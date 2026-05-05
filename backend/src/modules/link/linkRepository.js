const { pool } = require('../../utils/db');

async function getLink(barbearia_id) {
  const { rows } = await pool.query(
    `SELECT * FROM links_agendamento WHERE barbearia_id=$1`, [barbearia_id]
  );
  return rows[0] || null;
}

async function upsertLink(barbearia_id, { slug, online }) {
  const { rows } = await pool.query(
    `INSERT INTO links_agendamento (barbearia_id, slug, online)
     VALUES ($1,$2,$3)
     ON CONFLICT (barbearia_id) DO UPDATE SET slug=EXCLUDED.slug, online=EXCLUDED.online
     RETURNING *`,
    [barbearia_id, slug, online]
  );
  return rows[0];
}

module.exports = { getLink, upsertLink };
