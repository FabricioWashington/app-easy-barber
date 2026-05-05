const subscriptionService = require('./subscriptionService');

async function getSubscription(req, res, next) {
  try {
    const sub = await subscriptionService.getStatus(req.user.barbearia_id);
    if (!sub) return res.status(404).json({ erro: 'Assinatura não encontrada' });
    res.json(sub);
  } catch (err) { next(err); }
}

module.exports = { getSubscription };
