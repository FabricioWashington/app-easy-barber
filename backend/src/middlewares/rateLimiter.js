const rateLimit = require('express-rate-limit');

const rateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  message: { erro: 'Muitas requisições. Tente novamente em 1 minuto.' },
});

module.exports = { rateLimiter };
