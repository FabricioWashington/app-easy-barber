const repo = require('./configuracoesRepository');

async function listarConfiguracoes(req, res, next) {
  try {
    const cfg = await repo.getConfiguracoes(req.user.barbearia_id);
    res.json(cfg || {});
  } catch (e) { next(e); }
}

async function salvarConfiguracoes(req, res, next) {
  try {
    const cfg = await repo.upsertConfiguracoes(req.user.barbearia_id, req.body);
    res.json(cfg);
  } catch (e) { next(e); }
}

module.exports = { listarConfiguracoes, salvarConfiguracoes };
