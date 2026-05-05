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

async function criarBarbeiroController(req, res, next) {
  try {
    if (req.user.perfil !== 'ADMIN') throw new AppError('Apenas admins podem cadastrar profissionais', 403);
    const { nome, telefone, email, comissao_pct, is_lider, pode_apagar_agendamento, pode_ver_contato_cliente } = req.body;
    if (!nome) throw new AppError('nome é obrigatório', 400);
    const barbeiro = await repo.criarBarbeiro(req.user.barbearia_id, {
      nome, telefone, email, comissao_pct, is_lider, pode_apagar_agendamento, pode_ver_contato_cliente
    });
    res.status(201).json(barbeiro);
  } catch (e) { next(e); }
}

async function atualizarBarbeiroController(req, res, next) {
  try {
    if (req.user.perfil !== 'ADMIN' && req.user.id !== req.params.id)
      throw new AppError('Sem permissão', 403);
    const barbeiro = await repo.atualizarBarbeiro(req.params.id, req.user.barbearia_id, req.body);
    if (!barbeiro) throw new AppError('Profissional não encontrado', 404);
    res.json(barbeiro);
  } catch (e) { next(e); }
}

async function excluirBarbeiroController(req, res, next) {
  try {
    if (req.user.perfil !== 'ADMIN') throw new AppError('Apenas admins podem excluir profissionais', 403);
    const resultado = await repo.excluirBarbeiro(req.params.id, req.user.barbearia_id);
    if (!resultado) throw new AppError('Profissional não encontrado', 404);
    res.status(204).send();
  } catch (e) { next(e); }
}

async function setHorariosProfissionalController(req, res, next) {
  try {
    const { horarios } = req.body;
    if (!Array.isArray(horarios)) throw new AppError('horarios deve ser um array', 400);
    await repo.setHorariosProfissional(req.params.id, req.user.barbearia_id, horarios);
    res.json({ ok: true });
  } catch (e) { next(e); }
}

async function getHorariosProfissionalController(req, res, next) {
  try {
    const horarios = await repo.getHorariosProfissional(req.params.id);
    res.json(horarios);
  } catch (e) { next(e); }
}

async function setServicosProfissionalController(req, res, next) {
  try {
    const { servico_ids } = req.body;
    if (!Array.isArray(servico_ids)) throw new AppError('servico_ids deve ser um array', 400);
    await repo.setServicosProfissional(req.params.id, servico_ids);
    res.json({ ok: true });
  } catch (e) { next(e); }
}

async function getServicosProfissionalController(req, res, next) {
  try {
    const servicos = await repo.getServicosProfissional(req.params.id);
    res.json(servicos);
  } catch (e) { next(e); }
}

async function banirClienteController(req, res, next) {
  try {
    await repo.banirCliente(req.params.id, req.user.barbearia_id);
    res.json({ ok: true });
  } catch (e) { next(e); }
}

async function desbanirClienteController(req, res, next) {
  try {
    await repo.desbanirCliente(req.params.id, req.user.barbearia_id);
    res.json({ ok: true });
  } catch (e) { next(e); }
}

async function getClientesBanidosController(req, res, next) {
  try {
    const clientes = await repo.getClientesBanidos(req.user.barbearia_id);
    res.json(clientes);
  } catch (e) { next(e); }
}

module.exports = {
  listBarbeiros, listServicos, listClientes, criarCliente, historicoCliente, listHorarios,
  criarServicoController, atualizarServicoController, excluirServicoController, reordenarServicosController,
  criarBarbeiroController, atualizarBarbeiroController, excluirBarbeiroController,
  setHorariosProfissionalController, getHorariosProfissionalController,
  setServicosProfissionalController, getServicosProfissionalController,
  banirClienteController, desbanirClienteController, getClientesBanidosController,
};
