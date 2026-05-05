const pool = require('../../utils/db');

async function getAgendamentosDoDia(barbearia_id, data, barbeiro_id) {
  const params = [barbearia_id, data];
  let filter = '';
  if (barbeiro_id) { params.push(barbeiro_id); filter = `AND a.barbeiro_id = $${params.length}`; }

  const { rows } = await pool.query(
    `SELECT a.id, a.inicio, a.fim, a.status,
            c.nome AS cliente, s.nome AS servico, s.duracao_min,
            u.nome AS barbeiro, u.id AS barbeiro_id
     FROM agendamentos a
     JOIN clientes c ON c.id = a.cliente_id
     JOIN servicos s ON s.id = a.servico_id
     JOIN usuarios u ON u.id = a.barbeiro_id
     WHERE a.barbearia_id = $1
       AND a.inicio::date = $2::date
       AND a.status != 'CANCELADO'
       ${filter}
     ORDER BY a.inicio`,
    params
  );
  return rows;
}

async function getConflitos(barbeiro_id, inicio, fim, excludeId) {
  const params = [barbeiro_id, inicio, fim];
  let excl = '';
  if (excludeId) { params.push(excludeId); excl = `AND id != $${params.length}`; }

  const { rows } = await pool.query(
    `SELECT id FROM agendamentos
     WHERE barbeiro_id = $1 AND status != 'CANCELADO'
       AND inicio < $3 AND fim > $2 ${excl}`,
    params
  );
  return rows;
}

async function criarAgendamento(barbearia_id, { cliente_id, barbeiro_id, servico_id, inicio, fim }) {
  const { rows } = await pool.query(
    `INSERT INTO agendamentos (barbearia_id, cliente_id, barbeiro_id, servico_id, inicio, fim)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, inicio, fim, status`,
    [barbearia_id, cliente_id, barbeiro_id, servico_id, inicio, fim]
  );
  return rows[0];
}

async function atualizarInicio(id, inicio, fim) {
  const { rows } = await pool.query(
    `UPDATE agendamentos SET inicio = $2, fim = $3 WHERE id = $1
     RETURNING id, inicio, fim, status`,
    [id, inicio, fim]
  );
  return rows[0];
}

async function atualizarStatus(id, status) {
  const { rows } = await pool.query(
    `UPDATE agendamentos SET status = $2 WHERE id = $1 RETURNING id, status`,
    [id, status]
  );
  return rows[0];
}

async function getAgendamentoPorId(id) {
  const { rows } = await pool.query('SELECT * FROM agendamentos WHERE id = $1', [id]);
  return rows[0] || null;
}

async function criarBloqueio(barbearia_id, { barbeiro_id, data, inicio, fim, descricao, recorrente }) {
  const { rows } = await pool.query(
    `INSERT INTO horarios_bloqueados (barbearia_id, barbeiro_id, data, inicio, fim, descricao, recorrente)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [barbearia_id, barbeiro_id, data, inicio, fim, descricao, recorrente || false]
  );
  return rows[0];
}

async function getBloqueiosDoDia(barbearia_id, data, barbeiro_id) {
  const where = barbeiro_id
    ? `WHERE barbearia_id=$1 AND data=$2 AND barbeiro_id=$3`
    : `WHERE barbearia_id=$1 AND data=$2`;
  const params = barbeiro_id ? [barbearia_id, data, barbeiro_id] : [barbearia_id, data];
  const { rows } = await pool.query(`SELECT * FROM horarios_bloqueados ${where}`, params);
  return rows;
}

async function excluirBloqueio(id, barbearia_id) {
  await pool.query(
    `DELETE FROM horarios_bloqueados WHERE id=$1 AND barbearia_id=$2`,
    [id, barbearia_id]
  );
}

async function getAgendamentosCancelados(barbearia_id, barbeiro_id) {
  const where = barbeiro_id
    ? `WHERE a.barbearia_id=$1 AND a.barbeiro_id=$2 AND a.status='CANCELADO'`
    : `WHERE a.barbearia_id=$1 AND a.status='CANCELADO'`;
  const params = barbeiro_id ? [barbearia_id, barbeiro_id] : [barbearia_id];

  const { rows } = await pool.query(
    `SELECT a.*, c.nome AS cliente_nome, s.nome AS servico_nome, u.nome AS barbeiro_nome
     FROM agendamentos a
     JOIN clientes c ON c.id = a.cliente_id
     JOIN servicos s ON s.id = a.servico_id
     LEFT JOIN usuarios u ON u.id = a.barbeiro_id
     ${where}
     ORDER BY a.inicio DESC LIMIT 100`,
    params
  );
  return rows;
}

async function getRecorrencias(barbearia_id, barbeiro_id) {
  const where = barbeiro_id
    ? `WHERE r.barbearia_id=$1 AND r.barbeiro_id=$2 AND r.ativa=TRUE`
    : `WHERE r.barbearia_id=$1 AND r.ativa=TRUE`;
  const params = barbeiro_id ? [barbearia_id, barbeiro_id] : [barbearia_id];
  const { rows } = await pool.query(
    `SELECT r.*, c.nome AS cliente_nome, s.nome AS servico_nome, u.nome AS barbeiro_nome
     FROM recorrencias r
     JOIN clientes c ON c.id = r.cliente_id
     JOIN servicos s ON s.id = r.servico_id
     JOIN usuarios u ON u.id = r.barbeiro_id
     ${where} ORDER BY r.criado_em DESC`,
    params
  );
  return rows;
}

module.exports = {
  getAgendamentosDoDia, getConflitos,
  criarAgendamento, atualizarInicio, atualizarStatus, getAgendamentoPorId,
  criarBloqueio, getBloqueiosDoDia, excluirBloqueio,
  getAgendamentosCancelados, getRecorrencias,
};
