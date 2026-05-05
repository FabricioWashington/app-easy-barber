const repo = require('./produtosRepository');
const { AppError } = require('../../utils/errors');

async function listarProdutos(req, res, next) {
  try {
    const produtos = await repo.getProdutos(req.user.barbearia_id);
    res.json(produtos);
  } catch (e) { next(e); }
}

async function criarProduto(req, res, next) {
  try {
    const { nome, comissao_pct, quantidade, preco } = req.body;
    if (!nome) throw new AppError('nome é obrigatório', 400);
    const produto = await repo.criarProduto(req.user.barbearia_id, { nome, comissao_pct, quantidade, preco });
    res.status(201).json(produto);
  } catch (e) { next(e); }
}

async function atualizarProduto(req, res, next) {
  try {
    const produto = await repo.atualizarProduto(req.params.id, req.user.barbearia_id, req.body);
    if (!produto) throw new AppError('Produto não encontrado', 404);
    res.json(produto);
  } catch (e) { next(e); }
}

async function excluirProduto(req, res, next) {
  try {
    await repo.excluirProduto(req.params.id, req.user.barbearia_id);
    res.status(204).send();
  } catch (e) { next(e); }
}

module.exports = { listarProdutos, criarProduto, atualizarProduto, excluirProduto };
