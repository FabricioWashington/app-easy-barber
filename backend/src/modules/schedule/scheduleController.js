const scheduleService = require('./scheduleService');
const { getSlots } = require('./slotService');
const repo = require('./scheduleRepository');
const { AppError } = require('../../utils/errors');

async function getAgenda(req, res, next) {
  try {
    const { data } = req.query;
    if (!data) return res.status(400).json({ erro: 'Parâmetro data obrigatório (YYYY-MM-DD)' });
    const barbeiro_id = req.user.perfil === 'BARBEIRO' ? req.user.id : null;
    const agendamentos = await repo.getAgendamentosDoDia(req.user.barbearia_id, data, barbeiro_id);
    res.json(agendamentos);
  } catch (err) { next(err); }
}

async function getSlotsController(req, res, next) {
  try {
    const { data, barbeiro_id, servico_id } = req.query;
    if (!data || !barbeiro_id || !servico_id)
      return res.status(400).json({ erro: 'data, barbeiro_id e servico_id são obrigatórios' });
    const slots = await getSlots(req.user.barbearia_id, data, barbeiro_id, servico_id);
    res.json(slots);
  } catch (err) { next(err); }
}

async function criarAgendamento(req, res, next) {
  try {
    const { cliente_id, barbeiro_id, servico_id, inicio } = req.body;
    if (!cliente_id || !barbeiro_id || !servico_id || !inicio)
      return res.status(400).json({ erro: 'cliente_id, barbeiro_id, servico_id e inicio são obrigatórios' });
    const result = await scheduleService.criarAgendamento(req.user.barbearia_id, { cliente_id, barbeiro_id, servico_id, inicio });
    res.status(201).json(result);
  } catch (err) { next(err); }
}

async function atualizarAgendamento(req, res, next) {
  try {
    const { id } = req.params;
    const { inicio, status } = req.body;
    const ag = await repo.getAgendamentoPorId(id);
    if (!ag) return next(new AppError('Agendamento não encontrado', 404));
    if (req.user.perfil === 'BARBEIRO' && ag.barbeiro_id !== req.user.id)
      return next(new AppError('Acesso não autorizado', 403));
    let result;
    if (inicio) result = await scheduleService.reagendar(id, req.user.barbearia_id, inicio);
    else if (status) result = await scheduleService.atualizarStatus(id, req.user.barbearia_id, status);
    else return res.status(400).json({ erro: 'Informe inicio ou status' });
    res.json(result);
  } catch (err) { next(err); }
}

async function cancelarAgendamento(req, res, next) {
  try {
    const { id } = req.params;
    const ag = await repo.getAgendamentoPorId(id);
    if (!ag) return next(new AppError('Agendamento não encontrado', 404));
    if (req.user.perfil === 'BARBEIRO' && ag.barbeiro_id !== req.user.id)
      return next(new AppError('Acesso não autorizado', 403));
    const result = await scheduleService.atualizarStatus(id, req.user.barbearia_id, 'CANCELADO');
    res.json(result);
  } catch (err) { next(err); }
}

async function criarBloqueioController(req, res, next) {
  try {
    const { barbeiro_id, data, inicio, fim, descricao, recorrente } = req.body;
    if (!data || !inicio || !fim) throw new AppError('data, inicio e fim são obrigatórios', 400);
    const bloqueio = await repo.criarBloqueio(req.user.barbearia_id, {
      barbeiro_id: barbeiro_id || req.user.id,
      data, inicio, fim, descricao, recorrente
    });
    res.status(201).json(bloqueio);
  } catch (e) { next(e); }
}

async function getBloqueiosController(req, res, next) {
  try {
    const { data, barbeiro_id } = req.query;
    if (!data) throw new AppError('data é obrigatório', 400);
    const bloqueios = await repo.getBloqueiosDoDia(req.user.barbearia_id, data, barbeiro_id);
    res.json(bloqueios);
  } catch (e) { next(e); }
}

async function excluirBloqueioController(req, res, next) {
  try {
    await repo.excluirBloqueio(req.params.id, req.user.barbearia_id);
    res.status(204).send();
  } catch (e) { next(e); }
}

async function getCanceladosController(req, res, next) {
  try {
    const barbeiro_id = req.user.perfil === 'BARBEIRO' ? req.user.id : req.query.barbeiro_id;
    const agendamentos = await repo.getAgendamentosCancelados(req.user.barbearia_id, barbeiro_id);
    res.json(agendamentos);
  } catch (e) { next(e); }
}

async function getRecorrenciasController(req, res, next) {
  try {
    const barbeiro_id = req.user.perfil === 'BARBEIRO' ? req.user.id : req.query.barbeiro_id;
    const recorrencias = await repo.getRecorrencias(req.user.barbearia_id, barbeiro_id);
    res.json(recorrencias);
  } catch (e) { next(e); }
}

module.exports = {
  getAgenda, getSlotsController, criarAgendamento, atualizarAgendamento, cancelarAgendamento,
  criarBloqueioController, getBloqueiosController, excluirBloqueioController,
  getCanceladosController, getRecorrenciasController,
};
