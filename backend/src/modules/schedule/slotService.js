const { getHorarioPorDia, getServicoPorId } = require('../barber/barberRepository');
const { getAgendamentosDoDia } = require('./scheduleRepository');

function toMin(timeStr) {
  if (!timeStr) return null;
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

function pad(n) { return String(n).padStart(2, '0'); }

async function getSlots(barbearia_id, data, barbeiro_id, servico_id) {
  const servico = await getServicoPorId(servico_id);
  if (!servico) return [];

  const diaSemana = new Date(data + 'T12:00:00').getDay();
  const horario = await getHorarioPorDia(barbearia_id, diaSemana);
  if (!horario || !horario.abertura) return [];

  const abertura = toMin(horario.abertura.slice(0, 5));
  const fechamento = toMin(horario.fechamento.slice(0, 5));
  const almocoIni = horario.almoco_inicio ? toMin(horario.almoco_inicio.slice(0, 5)) : null;
  const almocoFim = horario.almoco_fim ? toMin(horario.almoco_fim.slice(0, 5)) : null;
  const dur = servico.duracao_min;
  const agora = new Date();

  const existentes = await getAgendamentosDoDia(barbearia_id, data, barbeiro_id);

  const slots = [];
  for (let ini = abertura; ini + dur <= fechamento; ini += dur) {
    const fim = ini + dur;
    if (almocoIni !== null && ini < almocoFim && fim > almocoIni) continue;

    const dtIni = new Date(`${data}T${pad(Math.floor(ini / 60))}:${pad(ini % 60)}:00`);
    const dtFim = new Date(`${data}T${pad(Math.floor(fim / 60))}:${pad(fim % 60)}:00`);

    if (dtIni < agora) continue;

    const conflito = existentes.some(ag => dtIni < new Date(ag.fim) && dtFim > new Date(ag.inicio));
    if (!conflito) slots.push({ inicio: dtIni.toISOString(), fim: dtFim.toISOString() });
  }

  return slots;
}

async function getSlotsPub(barbearia_id, data, barbeiro_id, duracao_total) {
  const diaSemana = new Date(data + 'T12:00:00').getDay();
  const horario = await getHorarioPorDia(barbearia_id, diaSemana);
  if (!horario || !horario.abertura) return [];

  const abertura = toMin(horario.abertura.slice(0, 5));
  const fechamento = toMin(horario.fechamento.slice(0, 5));
  const almocoIni = horario.almoco_inicio ? toMin(horario.almoco_inicio.slice(0, 5)) : null;
  const almocoFim = horario.almoco_fim ? toMin(horario.almoco_fim.slice(0, 5)) : null;
  const dur = duracao_total;
  const agora = new Date();

  const existentes = await getAgendamentosDoDia(barbearia_id, data, barbeiro_id);

  const slots = [];
  for (let ini = abertura; ini + dur <= fechamento; ini += dur) {
    const fim = ini + dur;
    if (almocoIni !== null && ini < almocoFim && fim > almocoIni) continue;

    const dtIni = new Date(`${data}T${pad(Math.floor(ini / 60))}:${pad(ini % 60)}:00`);
    const dtFim = new Date(`${data}T${pad(Math.floor(fim / 60))}:${pad(fim % 60)}:00`);

    if (dtIni < agora) continue;

    const conflito = existentes.some(ag => dtIni < new Date(ag.fim) && dtFim > new Date(ag.inicio));
    if (!conflito) slots.push({ inicio: dtIni.toISOString(), fim: dtFim.toISOString() });
  }

  return slots;
}

module.exports = { getSlots, getSlotsPub };
