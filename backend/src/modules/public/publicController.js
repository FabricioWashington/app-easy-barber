const repo = require('./publicRepository');
const { getSlotsPub } = require('../schedule/slotService');
const { criarAgendamento } = require('../schedule/scheduleService');

async function getBarbearia(req, res, next) {
  try {
    const barbearia = await repo.getBarbeariaPorSlug(req.params.slug);
    if (!barbearia) return res.status(404).json({ erro: 'Barbearia não encontrada' });
    if (!barbearia.online) return res.status(403).json({ erro: 'Agendamentos desativados no momento' });
    res.json(barbearia);
  } catch (e) { next(e); }
}

async function getServicos(req, res, next) {
  try {
    const barbearia = await repo.getBarbeariaPorSlug(req.params.slug);
    if (!barbearia || !barbearia.online) return res.status(404).json({ erro: 'Não encontrado' });
    res.json(await repo.getServicosPub(barbearia.id));
  } catch (e) { next(e); }
}

async function getBarbeiros(req, res, next) {
  try {
    const barbearia = await repo.getBarbeariaPorSlug(req.params.slug);
    if (!barbearia || !barbearia.online) return res.status(404).json({ erro: 'Não encontrado' });

    let ids = req.query['servico_id[]'] || req.query.servico_id || [];
    if (typeof ids === 'string') ids = [ids];

    res.json(await repo.getBarbeirosPub(barbearia.id, ids));
  } catch (e) { next(e); }
}

async function getSlots(req, res, next) {
  try {
    const barbearia = await repo.getBarbeariaPorSlug(req.params.slug);
    if (!barbearia || !barbearia.online) return res.status(404).json({ erro: 'Não encontrado' });

    const { data, barbeiro_id, duracao_total } = req.query;
    if (!data || !barbeiro_id || !duracao_total)
      return res.status(400).json({ erro: 'data, barbeiro_id e duracao_total são obrigatórios' });

    const slots = await getSlotsPub(barbearia.id, data, barbeiro_id, parseInt(duracao_total, 10));
    res.json(slots);
  } catch (e) { next(e); }
}

async function agendar(req, res, next) {
  try {
    const barbearia = await repo.getBarbeariaPorSlug(req.params.slug);
    if (!barbearia || !barbearia.online) return res.status(404).json({ erro: 'Não encontrado' });

    const { nome, email, telefone, servico_id, barbeiro_id, inicio } = req.body;
    if (!nome || !telefone || !servico_id || !barbeiro_id || !inicio)
      return res.status(400).json({ erro: 'nome, telefone, servico_id, barbeiro_id e inicio são obrigatórios' });

    const cliente = await repo.upsertCliente(barbearia.id, { nome, email, telefone });
    const agendamento = await criarAgendamento(barbearia.id, {
      cliente_id: cliente.id,
      barbeiro_id,
      servico_id,
      inicio,
    });
    res.status(201).json(agendamento);
  } catch (e) { next(e); }
}

async function getAgendamentos(req, res, next) {
  try {
    const barbearia = await repo.getBarbeariaPorSlug(req.params.slug);
    if (!barbearia) return res.status(404).json({ erro: 'Não encontrado' });

    const { telefone } = req.query;
    if (!telefone) return res.status(400).json({ erro: 'telefone é obrigatório' });

    res.json(await repo.getAgendamentosPub(barbearia.id, telefone));
  } catch (e) { next(e); }
}

async function cancelarAgendamento(req, res, next) {
  try {
    const barbearia = await repo.getBarbeariaPorSlug(req.params.slug);
    if (!barbearia) return res.status(404).json({ erro: 'Não encontrado' });

    const result = await repo.cancelarAgendamentoPub(req.params.id, barbearia.id);
    if (!result) return res.status(404).json({ erro: 'Agendamento não encontrado' });
    res.json({ ok: true });
  } catch (e) { next(e); }
}

module.exports = { getBarbearia, getServicos, getBarbeiros, getSlots, agendar, getAgendamentos, cancelarAgendamento };
