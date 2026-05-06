require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { rateLimiter } = require('./middlewares/rateLimiter');
const pool = require('./utils/db');

const authRoutes = require('./modules/auth/authRoutes');
const barberRoutes = require('./modules/barber/barberRoutes');
const scheduleRoutes = require('./modules/schedule/scheduleRoutes');
const subscriptionRoutes = require('./modules/subscription/subscriptionRoutes');
const paymentRoutes = require('./modules/payments/paymentRoutes');
const produtosRoutes = require('./modules/produtos/produtosRoutes');
const mensagensRoutes = require('./modules/mensagens/mensagensRoutes');
const configuracoesRoutes = require('./modules/configuracoes/configuracoesRoutes');
const linkRoutes = require('./modules/link/linkRoutes');
const faturamentoRoutes = require('./modules/faturamento/faturamentoRoutes');
const contaRoutes = require('./modules/conta/contaRoutes');
const publicRoutes = require('./modules/public/publicRoutes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(rateLimiter);

app.use('/auth', authRoutes);
app.use('/', barberRoutes);
app.use('/', scheduleRoutes);
app.use('/', subscriptionRoutes);
app.use('/', paymentRoutes);
app.use('/produtos', produtosRoutes);
app.use('/mensagens', mensagensRoutes);
app.use('/configuracoes', configuracoesRoutes);
app.use('/link', linkRoutes);
app.use('/faturamento', faturamentoRoutes);
app.use('/conta', contaRoutes);

app.use('/p', publicRoutes);

// Servir chatbot web
const chatDir = path.join(__dirname, '../public/chat');
app.use('/chat', require('express').static(chatDir));
app.get('/chat/:slug', (req, res) => {
  res.sendFile(path.join(chatDir, 'index.html'));
});

app.use((err, req, res, next) => {
  const status = err.statusCode || 500;
  res.status(status).json({ erro: err.message || 'Erro interno' });
});

const PORT = process.env.PORT || 3000;

async function startupCheck() {
  console.log('');
  console.log('=== Barbearia SaaS — Backend ===');

  // Env vars
  const requiredEnv = ['DATABASE_URL', 'SUPABASE_URL', 'SUPABASE_SERVICE_KEY', 'JWT_SECRET'];
  const missing = requiredEnv.filter((k) => !process.env[k]);
  if (missing.length) {
    console.log(`❌ Variáveis de ambiente faltando: ${missing.join(', ')}`);
  } else {
    console.log('✅ Variáveis de ambiente OK');
  }

  // DB
  try {
    const { rows } = await pool.query('SELECT NOW() AS agora, current_database() AS db');
    console.log(`✅ Banco conectado — ${rows[0].db} (${new Date(rows[0].agora).toLocaleString('pt-BR')})`);
  } catch (err) {
    console.log(`❌ Banco — ${err.message}`);
  }

  // Validapay
  if (process.env.VALIDAPAY_CLIENT_ID && process.env.VALIDAPAY_CLIENT_SECRET) {
    console.log('✅ Validapay configurado');
  } else {
    console.log('⚠️  Validapay não configurado (pagamentos desabilitados)');
  }

  console.log(`✅ Servidor na porta ${PORT}`);
  console.log('================================');
  console.log('');
}

app.listen(PORT, () => startupCheck());

module.exports = app;
