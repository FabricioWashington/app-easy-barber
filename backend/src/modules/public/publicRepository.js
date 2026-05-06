const pool = require('../../utils/db');

async function getBarbeariaPorSlug(slug) {
  const { rows } = await pool.query(
    `SELECT b.id, b.nome, b.foto_url, l.online
     FROM barbearias b
     JOIN links_agendamento l ON l.barbearia_id = b.id
     WHERE l.slug = $1`,
    [slug]
  );
  return rows[0] || null;
}

async function getServicosPub(barbearia_id) {
  const { rows } = await pool.query(
    `SELECT id, nome, duracao_min, preco, foto_url
     FROM servicos
     WHERE barbearia_id = $1 AND ativo = TRUE
     ORDER BY ordem, nome`,
    [barbearia_id]
  );
  return rows;
}

async function getBarbeirosPub(barbearia_id, servico_ids) {
  if (!servico_ids || servico_ids.length === 0) {
    const { rows } = await pool.query(
      `SELECT id, nome FROM usuarios
       WHERE barbearia_id = $1 AND ativo = TRUE AND perfil = 'BARBEIRO'
       ORDER BY nome`,
      [barbearia_id]
    );
    return rows;
  }

  const { rows } = await pool.query(
    `SELECT u.id, u.nome
     FROM usuarios u
     WHERE u.barbearia_id = $1 AND u.ativo = TRUE AND u.perfil = 'BARBEIRO'
       AND (
         SELECT COUNT(*) FROM servicos_profissional sp
         WHERE sp.usuario_id = u.id AND sp.servico_id = ANY($2::uuid[])
       ) = $3`,
    [barbearia_id, servico_ids, servico_ids.length]
  );
  return rows;
}

async function upsertCliente(barbearia_id, { nome, email, telefone }) {
  const { rows: existing } = await pool.query(
    `SELECT id FROM clientes WHERE barbearia_id = $1 AND telefone = $2 LIMIT 1`,
    [barbearia_id, telefone]
  );
  if (existing.length) return existing[0];

  const { rows } = await pool.query(
    `INSERT INTO clientes (barbearia_id, nome, email, telefone)
     VALUES ($1, $2, $3, $4) RETURNING id`,
    [barbearia_id, nome, email || null, telefone]
  );
  return rows[0];
}

async function getAgendamentosPub(barbearia_id, telefone) {
  const { rows } = await pool.query(
    `SELECT a.id, a.inicio, a.fim, a.status,
            s.nome AS servico, s.preco,
            u.nome AS barbeiro
     FROM agendamentos a
     JOIN clientes c ON c.id = a.cliente_id
     JOIN servicos s ON s.id = a.servico_id
     JOIN usuarios u ON u.id = a.barbeiro_id
     WHERE a.barbearia_id = $1
       AND c.telefone = $2
       AND a.inicio > NOW()
       AND a.status != 'CANCELADO'
     ORDER BY a.inicio`,
    [barbearia_id, telefone]
  );
  return rows;
}

async function cancelarAgendamentoPub(id, barbearia_id) {
  const { rows } = await pool.query(
    `UPDATE agendamentos SET status = 'CANCELADO'
     WHERE id = $1 AND barbearia_id = $2
     RETURNING id`,
    [id, barbearia_id]
  );
  return rows[0] || null;
}

module.exports = {
  getBarbeariaPorSlug,
  getServicosPub,
  getBarbeirosPub,
  upsertCliente,
  getAgendamentosPub,
  cancelarAgendamentoPub,
};
