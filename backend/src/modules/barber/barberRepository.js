const pool = require('../../utils/db');

async function getBarbeiros(barbearia_id) {
  const { rows } = await pool.query(
    `SELECT id, nome FROM usuarios
     WHERE barbearia_id = $1 AND ativo = TRUE AND perfil = 'BARBEIRO'
     ORDER BY nome`,
    [barbearia_id]
  );
  return rows;
}

async function getServicos(barbearia_id) {
  const { rows } = await pool.query(
    `SELECT id, nome, duracao_min, preco FROM servicos
     WHERE barbearia_id = $1 AND ativo = TRUE ORDER BY nome`,
    [barbearia_id]
  );
  return rows;
}

async function getServicoPorId(id) {
  const { rows } = await pool.query(
    'SELECT id, nome, duracao_min, preco FROM servicos WHERE id = $1 AND ativo = TRUE',
    [id]
  );
  return rows[0] || null;
}

async function getClientes(barbearia_id, busca) {
  const { rows } = await pool.query(
    `SELECT id, nome, telefone FROM clientes
     WHERE barbearia_id = $1
       AND ($2::text IS NULL OR nome ILIKE '%' || $2 || '%')
     ORDER BY nome`,
    [barbearia_id, busca || null]
  );
  return rows;
}

async function criarCliente(barbearia_id, { nome, telefone, observacao }) {
  const { rows } = await pool.query(
    `INSERT INTO clientes (barbearia_id, nome, telefone, observacao)
     VALUES ($1, $2, $3, $4) RETURNING id, nome, telefone`,
    [barbearia_id, nome, telefone || null, observacao || null]
  );
  return rows[0];
}

async function getHistoricoCliente(cliente_id, barbearia_id) {
  const { rows } = await pool.query(
    `SELECT a.id, a.inicio, a.fim, a.status,
            s.nome AS servico, u.nome AS barbeiro
     FROM agendamentos a
     JOIN servicos s ON s.id = a.servico_id
     JOIN usuarios u ON u.id = a.barbeiro_id
     WHERE a.cliente_id = $1 AND a.barbearia_id = $2
     ORDER BY a.inicio DESC`,
    [cliente_id, barbearia_id]
  );
  return rows;
}

async function getHorarios(barbearia_id) {
  const { rows } = await pool.query(
    `SELECT dia_semana, abertura, fechamento, almoco_inicio, almoco_fim
     FROM horarios_funcionamento WHERE barbearia_id = $1 ORDER BY dia_semana`,
    [barbearia_id]
  );
  return rows;
}

async function getHorarioPorDia(barbearia_id, dia_semana) {
  const { rows } = await pool.query(
    `SELECT abertura, fechamento, almoco_inicio, almoco_fim
     FROM horarios_funcionamento WHERE barbearia_id = $1 AND dia_semana = $2`,
    [barbearia_id, dia_semana]
  );
  return rows[0] || null;
}

async function criarServico(barbearia_id, { nome, duracao_min, preco, foto_url, preco_domingo, preco_segunda, preco_terca, preco_quarta, preco_quinta, preco_sexta, preco_sabado }) {
  const { rows } = await pool.query(
    `INSERT INTO servicos (barbearia_id, nome, duracao_min, preco, foto_url,
      preco_domingo, preco_segunda, preco_terca, preco_quarta, preco_quinta, preco_sexta, preco_sabado)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
    [barbearia_id, nome, duracao_min, preco, foto_url,
     preco_domingo, preco_segunda, preco_terca, preco_quarta, preco_quinta, preco_sexta, preco_sabado]
  );
  return rows[0];
}

async function atualizarServico(id, barbearia_id, { nome, duracao_min, preco, foto_url, preco_domingo, preco_segunda, preco_terca, preco_quarta, preco_quinta, preco_sexta, preco_sabado }) {
  const { rows } = await pool.query(
    `UPDATE servicos SET nome=$1, duracao_min=$2, preco=$3, foto_url=$4,
      preco_domingo=$5, preco_segunda=$6, preco_terca=$7, preco_quarta=$8,
      preco_quinta=$9, preco_sexta=$10, preco_sabado=$11
     WHERE id=$12 AND barbearia_id=$13 RETURNING *`,
    [nome, duracao_min, preco, foto_url,
     preco_domingo, preco_segunda, preco_terca, preco_quarta, preco_quinta, preco_sexta, preco_sabado,
     id, barbearia_id]
  );
  return rows[0];
}

async function excluirServico(id, barbearia_id) {
  await pool.query(
    `UPDATE servicos SET ativo=FALSE WHERE id=$1 AND barbearia_id=$2`,
    [id, barbearia_id]
  );
}

async function reordenarServicos(barbearia_id, ordens) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const { id, ordem } of ordens) {
      await client.query(
        `UPDATE servicos SET ordem=$1 WHERE id=$2 AND barbearia_id=$3`,
        [ordem, id, barbearia_id]
      );
    }
    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

module.exports = {
  getBarbeiros, getServicos, getServicoPorId,
  getClientes, criarCliente, getHistoricoCliente,
  getHorarios, getHorarioPorDia,
  criarServico, atualizarServico, excluirServico, reordenarServicos,
};
