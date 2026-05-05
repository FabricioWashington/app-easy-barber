const repo = require('./scheduleRepository');
const { getServicoPorId, getHorarioPorDia } = require('../barber/barberRepository');
const { AppError } = require('../../utils/errors');

function toMin(timeStr) {
  if (!timeStr) return null;
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

function minOfDate(d) { return d.getHours() * 60 + d.getMinutes(); }

async function validarHorario(barbearia_id, barbeiro_id, servico_id, inicioStr, excludeId) {
  const servico = await getServicoPorId(servico_id);
  if (!servico) throw new AppError('Serviço não encontrado', 404);

  const inicio = new Date(inicioStr);
  const fim = new Date(inicio.getTime() + servico.duracao_min * 60000);

  if (inicio < new Date()) throw new AppError('Não é possível agendar no passado', 422);

  const diaSemana = inicio.getDay();
  const horario = await getHorarioPorDia(barbearia_id, diaSemana);
  if (!horario || !horario.abertura) throw new AppError('Barbearia fechada neste dia', 422);

  const aberturaMin = toMin(horario.abertura.slice(0, 5));
  const fechamentoMin = toMin(horario.fechamento.slice(0, 5));
  const iniMin = minOfDate(inicio);
  const fimMin = minOfDate(fim);

  if (iniMin < aberturaMin || fimMin > fechamentoMin) throw new AppError('Fora do horário de funcionamento', 422);

  if (horario.almoco_inicio && horario.almoco_fim) {
    const alIni = toMin(horario.almoco_inicio.slice(0, 5));
    const alFim = toMin(horario.almoco_fim.slice(0, 5));
    if (iniMin < alFim && fimMin > alIni) throw new AppError('Horário coincide com o almoço', 422);
  }

  const conflitos = await repo.getConflitos(barbeiro_id, inicio.toISOString(), fim.toISOString(), excludeId);
  if (conflitos.length) throw new AppError('Barbeiro já possui agendamento neste horário', 422);

  return { inicio: inicio.toISOString(), fim: fim.toISOString(), servico };
}

async function criarAgendamento(barbearia_id, { cliente_id, barbeiro_id, servico_id, inicio }) {
  const { inicio: ini, fim } = await validarHorario(barbearia_id, barbeiro_id, servico_id, inicio, null);
  return repo.criarAgendamento(barbearia_id, { cliente_id, barbeiro_id, servico_id, inicio: ini, fim });
}

async function reagendar(id, barbearia_id, inicioStr) {
  const ag = await repo.getAgendamentoPorId(id);
  if (!ag || ag.barbearia_id !== barbearia_id) throw new AppError('Agendamento não encontrado', 404);
  const { inicio, fim } = await validarHorario(barbearia_id, ag.barbeiro_id, ag.servico_id, inicioStr, id);
  return repo.atualizarInicio(id, inicio, fim);
}

async function atualizarStatus(id, barbearia_id, status) {
  const ag = await repo.getAgendamentoPorId(id);
  if (!ag || ag.barbearia_id !== barbearia_id) throw new AppError('Agendamento não encontrado', 404);
  const validos = ['AGENDADO', 'CONFIRMADO', 'CANCELADO', 'CONCLUIDO'];
  if (!validos.includes(status)) throw new AppError('Status inválido', 422);
  return repo.atualizarStatus(id, status);
}

module.exports = { criarAgendamento, reagendar, atualizarStatus };
