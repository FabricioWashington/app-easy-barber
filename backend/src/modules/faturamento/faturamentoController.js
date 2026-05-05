const repo = require('./faturamentoRepository');

async function getFaturamento(req, res, next) {
  try {
    const { mes, ano, barbeiro_id } = req.query;
    const now = new Date();
    const m = parseInt(mes) || (now.getMonth() + 1);
    const a = parseInt(ano) || now.getFullYear();
    const bid = req.user.perfil === 'BARBEIRO' ? req.user.id : (barbeiro_id || null);

    const [faturamento, horas] = await Promise.all([
      repo.getFaturamento(req.user.barbearia_id, bid, m, a),
      repo.getHorasAtividade(req.user.barbearia_id, bid, m, a),
    ]);

    res.json({ ...faturamento, horas_atividade: horas });
  } catch (e) { next(e); }
}

module.exports = { getFaturamento };
