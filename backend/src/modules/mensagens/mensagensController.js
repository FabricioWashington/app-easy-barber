const repo = require('./mensagensRepository');
const { AppError } = require('../../utils/errors');

async function listarMensagens(req, res, next) {
  try {
    const mensagens = await repo.getMensagens(req.user.barbearia_id);
    res.json(mensagens);
  } catch (e) { next(e); }
}

async function salvarMensagens(req, res, next) {
  try {
    const mensagens = await repo.upsertMensagens(req.user.barbearia_id, req.body);
    res.json(mensagens);
  } catch (e) { next(e); }
}

async function resetarMensagem(req, res, next) {
  try {
    const { campo } = req.params;
    const campos_validos = ['lembrete', 'confirmacao', 'cancelamento', 'remarketing', 'link_agendamento', 'fila_espera'];
    if (!campos_validos.includes(campo)) throw new AppError('Campo inválido', 400);
    const mensagens = await repo.resetarMensagem(req.user.barbearia_id, campo);
    res.json(mensagens);
  } catch (e) { next(e); }
}

module.exports = { listarMensagens, salvarMensagens, resetarMensagem };
