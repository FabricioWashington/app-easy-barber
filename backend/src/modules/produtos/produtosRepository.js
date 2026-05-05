const { pool } = require('../../utils/db');

async function getProdutos(barbearia_id) {
  const { rows } = await pool.query(
    `SELECT * FROM produtos WHERE barbearia_id=$1 AND ativo=TRUE ORDER BY nome`,
    [barbearia_id]
  );
  return rows;
}

async function criarProduto(barbearia_id, { nome, comissao_pct, quantidade, preco }) {
  const { rows } = await pool.query(
    `INSERT INTO produtos (barbearia_id, nome, comissao_pct, quantidade, preco)
     VALUES ($1,$2,$3,$4,$5) RETURNING *`,
    [barbearia_id, nome, comissao_pct || 0, quantidade || 0, preco || 0]
  );
  return rows[0];
}

async function atualizarProduto(id, barbearia_id, { nome, comissao_pct, quantidade, preco }) {
  const { rows } = await pool.query(
    `UPDATE produtos SET nome=$1, comissao_pct=$2, quantidade=$3, preco=$4
     WHERE id=$5 AND barbearia_id=$6 RETURNING *`,
    [nome, comissao_pct, quantidade, preco, id, barbearia_id]
  );
  return rows[0];
}

async function excluirProduto(id, barbearia_id) {
  await pool.query(
    `UPDATE produtos SET ativo=FALSE WHERE id=$1 AND barbearia_id=$2`,
    [id, barbearia_id]
  );
}

module.exports = { getProdutos, criarProduto, atualizarProduto, excluirProduto };
