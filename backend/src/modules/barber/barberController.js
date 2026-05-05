const repo = require('./barberRepository');
const { AppError } = require('../../utils/errors');

async function listBarbeiros(req, res, next) {
  try { res.json(await repo.getBarbeiros(req.user.barbearia_id)); }
  catch (err) { next(err); }
}

async function listServicos(req, res, next) {
  try { res.json(await repo.getServicos(req.user.barbearia_id)); }
  catch (err) { next(err); }
}

async function listClientes(req, res, next) {
  try { res.json(await repo.getClientes(req.user.barbearia_id, req.query.busca)); }
  catch (err) { next(err); }
}

async function criarCliente(req, res, next) {
  try {
    const { nome, telefone, observacao } = req.body;
    if (!nome) return res.status(400).json({ erro: 'Nome é obrigatório' });
    const cliente = await repo.criarCliente(req.user.barbearia_id, { nome, telefone, observacao });
    res.status(201).json(cliente);
  } catch (err) { next(err); }
}

async function historicoCliente(req, res, next) {
  try {
    res.json(await repo.getHistoricoCliente(req.params.id, req.user.barbearia_id));
  } catch (err) { next(err); }
}

async function listHorarios(req, res, next) {
  try { res.json(await repo.getHorarios(req.user.barbearia_id)); }
  catch (err) { next(err); }
}

async function criarServicoController(req, res, next) {
  try {
    const { nome, duracao_min, preco, foto_url,
      preco_domingo, preco_segunda, preco_terca, preco_quarta,
      preco_quinta, preco_sexta, preco_sabado } = req.body;
    if (!nome || !duracao_min) throw new AppError('nome e duracao_min são obrigatórios', 400);
    const servico = await repo.criarServico(req.user.barbearia_id, {
      nome, duracao_min, preco: preco || 0, foto_url,
      preco_domingo, preco_segunda, preco_terca, preco_quarta,
      preco_quinta, preco_sexta, preco_sabado
    });
    res.status(201).json(servico);
  } catch (e) { next(e); }
}

async function atualizarServicoController(req, res, next) {
  try {
    const servico = await repo.atualizarServico(req.params.id, req.user.barbearia_id, req.body);
    if (!servico) throw new AppError('Serviço não encontrado', 404);
    res.json(servico);
  } catch (e) { next(e); }
}

async function excluirServicoController(req, res, next) {
  try {
    await repo.excluirServico(req.params.id, req.user.barbearia_id);
    res.status(204).send();
  } catch (e) { next(e); }
}

async function reordenarServicosController(req, res, next) {
  try {
    const { ordens } = req.body;
    if (!Array.isArray(ordens)) throw new AppError('ordens deve ser um array', 400);
    await repo.reordenarServicos(req.user.barbearia_id, ordens);
    res.json({ ok: true });
  } catch (e) { next(e); }
}

module.exports = {
  listBarbeiros, listServicos, listClientes, criarCliente, historicoCliente, listHorarios,
  criarServicoController, atualizarServicoController, excluirServicoController, reordenarServicosController,
};
