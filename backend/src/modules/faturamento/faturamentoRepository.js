const { pool } = require('../../utils/db');

async function getFaturamento(barbearia_id, barbeiro_id, mes, ano) {
  const inicio = `${ano}-${String(mes).padStart(2, '0')}-01`;
  const fim = new Date(ano, mes, 0);
  const fimStr = `${ano}-${String(mes).padStart(2, '0')}-${String(fim.getDate()).padStart(2, '0')}`;

  const where = barbeiro_id
    ? `WHERE a.barbearia_id=$1 AND a.barbeiro_id=$4 AND a.status NOT IN ('CANCELADO') AND a.inicio::date BETWEEN $2 AND $3`
    : `WHERE a.barbearia_id=$1 AND a.status NOT IN ('CANCELADO') AND a.inicio::date BETWEEN $2 AND $3`;

  const params = barbeiro_id ? [barbearia_id, inicio, fimStr, barbeiro_id] : [barbearia_id, inicio, fimStr];

  const { rows } = await pool.query(
    `SELECT
       COUNT(*)::int AS total_agendamentos,
       COALESCE(SUM(s.preco),0) AS total_receita,
       ROUND(COALESCE(AVG(s.preco),0),2) AS ticket_medio
     FROM agendamentos a
     JOIN servicos s ON s.id = a.servico_id
     ${where}`,
    params
  );
  return rows[0];
}

async function getHorasAtividade(barbearia_id, barbeiro_id, mes, ano) {
  const inicio = `${ano}-${String(mes).padStart(2, '0')}-01`;
  const fim = new Date(ano, mes, 0);
  const fimStr = `${ano}-${String(mes).padStart(2, '0')}-${String(fim.getDate()).padStart(2, '0')}`;

  const where = barbeiro_id
    ? `WHERE a.barbearia_id=$1 AND a.barbeiro_id=$4 AND a.status NOT IN ('CANCELADO') AND a.inicio::date BETWEEN $2 AND $3`
    : `WHERE a.barbearia_id=$1 AND a.status NOT IN ('CANCELADO') AND a.inicio::date BETWEEN $2 AND $3`;

  const params = barbeiro_id ? [barbearia_id, inicio, fimStr, barbeiro_id] : [barbearia_id, inicio, fimStr];

  const { rows } = await pool.query(
    `SELECT ROUND(COALESCE(SUM(EXTRACT(EPOCH FROM (fim - inicio))/3600),0),1) AS horas_atividade
     FROM agendamentos a
     ${where}`,
    params
  );
  return rows[0].horas_atividade;
}

module.exports = { getFaturamento, getHorasAtividade };
