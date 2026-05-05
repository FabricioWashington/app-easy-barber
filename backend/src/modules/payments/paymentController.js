const validapay = require('./validapayClient');
const subRepo = require('../subscription/subscriptionRepository');
const { AppError } = require('../../utils/errors');

async function iniciarPagamento(req, res, next) {
  try {
    const { method, customer, card } = req.body;
    if (!method) return res.status(400).json({ erro: 'method é obrigatório (pix|creditcard|boleto)' });

    let result;
    let chargeId;

    if (method === 'pix') {
      result = await validapay.criarPix();
      chargeId = result.chargeId;
    } else if (method === 'creditcard') {
      if (!customer || !card) return res.status(400).json({ erro: 'customer e card são obrigatórios para cartão' });
      result = await validapay.criarCartao({ customer, card });
      chargeId = result.paymentId;
    } else if (method === 'boleto') {
      if (!customer) return res.status(400).json({ erro: 'customer é obrigatório para boleto' });
      result = await validapay.criarBoleto({ customer });
      chargeId = result.paymentId;
    } else {
      return res.status(400).json({ erro: 'method inválido. Use: pix, creditcard ou boleto' });
    }

    await subRepo.updateChargeId(req.user.barbearia_id, chargeId, method);
    res.json({ chargeId, method, ...result });
  } catch (err) {
    if (err.response) {
      return res.status(502).json({ erro: 'Erro no gateway de pagamento', detalhe: err.response.data });
    }
    next(err);
  }
}

async function webhookValidapay(req, res) {
  const { event, chargeId, paidAt } = req.body;

  if (event === 'payment.success' && chargeId) {
    await subRepo.activateByChargeId(chargeId, paidAt || new Date().toISOString());
  }

  res.status(200).json({ ok: true });
}

module.exports = { iniciarPagamento, webhookValidapay };
