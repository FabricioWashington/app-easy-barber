const { pool } = require('../../utils/db');

const DEFAULTS = {
  lembrete: 'Olá, {nome_cliente} tudo bem?\nSeu horário *{data_agendamento} às {hora_agendamento}* está confirmado!\n\n*{servicos}* - {valor_servicos}*',
  confirmacao: '*Agendamento realizado com sucesso pelo estabelecimento!*\n\nOlá {nome_cliente}, tudo bem?\n\nSeu horário *{data_agendamento} às {hora_agendamento}* está confirmado!\n\nEm caso de dúvidas, responda a essa mensagem!',
  cancelamento: '*Agendamento cancelado pelo estabelecimento!*\n\nOlá {nome_cliente}, tudo bem?\n\nSeu horário *{data_agendamento} às {hora_agendamento}* foi cancelado!\n\nEm caso de dúvidas, responda a essa mensagem!',
  remarketing: 'Olá, {nome_cliente}! Sentimos sua falta. Que tal uma nova experiência conosco?\nConfira nossos serviços atualizados e agende sua visita:\n\n{link_agendamento}\n\nEsperamos você!',
  link_agendamento: 'Olá, tudo bem?\n\nSe deseja *agendar algum de nossos serviços* use nosso novo assistente pessoal abaixo, é rápido e fácil.\n\n✅ {link_agendamento}\n\nAguardo você aqui na(o) {nome_estabelecimento} 👊👊',
  fila_espera: 'Olá, {nome_cliente}! O espaço na nossa agenda foi liberado e você pode agendar seu horário agora mesmo. Não perca essa oportunidade!\n\nClique no link para garantir seu atendimento:\n{link_agendamento}\n\nEstamos ansiosos para recebê-lo!',
};

async function getMensagens(barbearia_id) {
  const { rows } = await pool.query(
    `SELECT * FROM mensagens_manuais WHERE barbearia_id=$1`,
    [barbearia_id]
  );
  return rows[0] || { barbearia_id, ...DEFAULTS };
}

async function upsertMensagens(barbearia_id, campos) {
  const { lembrete, confirmacao, cancelamento, remarketing, link_agendamento, fila_espera } = campos;
  const { rows } = await pool.query(
    `INSERT INTO mensagens_manuais (barbearia_id, lembrete, confirmacao, cancelamento, remarketing, link_agendamento, fila_espera)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     ON CONFLICT (barbearia_id) DO UPDATE SET
       lembrete=EXCLUDED.lembrete, confirmacao=EXCLUDED.confirmacao,
       cancelamento=EXCLUDED.cancelamento, remarketing=EXCLUDED.remarketing,
       link_agendamento=EXCLUDED.link_agendamento, fila_espera=EXCLUDED.fila_espera
     RETURNING *`,
    [barbearia_id, lembrete, confirmacao, cancelamento, remarketing, link_agendamento, fila_espera]
  );
  return rows[0];
}

async function resetarMensagem(barbearia_id, campo) {
  if (!DEFAULTS[campo]) throw new Error('Campo inválido');
  const { rows } = await pool.query(
    `UPDATE mensagens_manuais SET ${campo}=$1 WHERE barbearia_id=$2 RETURNING *`,
    [DEFAULTS[campo], barbearia_id]
  );
  return rows[0];
}

module.exports = { getMensagens, upsertMensagens, resetarMensagem, DEFAULTS };
