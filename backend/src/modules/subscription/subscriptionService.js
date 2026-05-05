const repo = require('./subscriptionRepository');

async function getStatus(barbearia_id) {
  const sub = await repo.getByBarbearia(barbearia_id);
  if (!sub) return null;

  const now = new Date();

  if (sub.status === 'trial') {
    const trialEnd = new Date(sub.trial_end);
    const diasRestantes = Math.max(0, Math.ceil((trialEnd - now) / (1000 * 60 * 60 * 24)));
    return { ...sub, diasRestantes, expirado: trialEnd <= now };
  }

  if (sub.status === 'active') {
    const periodEnd = new Date(sub.current_period_end);
    const diasRestantes = Math.max(0, Math.ceil((periodEnd - now) / (1000 * 60 * 60 * 24)));
    return { ...sub, diasRestantes, expirado: periodEnd <= now };
  }

  return { ...sub, diasRestantes: 0, expirado: true };
}

module.exports = { getStatus };
