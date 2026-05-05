# Barbearia SaaS MVP — Implementation Plan (v2)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a complete barbershop SaaS MVP with Node.js/Express backend (modular structure), React Native/Expo mobile app, 30-day trial, and Validapay payment integration (PIX, credit card, boleto).

**Architecture:** Monorepo — `backend/` uses domain modules (`auth`, `barber`, `schedule`, `subscription`, `payments`). `mobile/` is a thin REST consumer. All business logic in backend. JWT auth validated in middleware, never delegated to Supabase RLS. Subscription middleware blocks new bookings/clients when trial expired or payment missing.

**Tech Stack:** Node.js, Express.js, pg, jsonwebtoken, express-rate-limit, axios, Supabase Auth, React Native, Expo, React Navigation, Axios, date-fns, AsyncStorage.

**DO NOT commit any code.** User will commit manually.

---

## File Map

### Backend

| File | Responsibility |
|---|---|
| `backend/package.json` | Dependencies and scripts |
| `backend/.env.example` | Env template |
| `backend/src/server.js` | Express app + listen |
| `backend/src/utils/db.js` | pg Pool singleton |
| `backend/src/utils/errors.js` | AppError class |
| `backend/src/middlewares/rateLimiter.js` | 60 req/min per IP |
| `backend/src/middlewares/auth.js` | JWT validation, injects req.user |
| `backend/src/middlewares/checkSubscription.js` | Trial/active check, blocks if expired |
| `backend/src/modules/auth/authService.js` | Supabase login, user lookup |
| `backend/src/modules/auth/authController.js` | Thin — calls authService |
| `backend/src/modules/auth/authRoutes.js` | POST /auth/login |
| `backend/src/modules/barber/barberRepository.js` | SQL: barbeiros, servicos, clientes, horarios |
| `backend/src/modules/barber/barberController.js` | Thin — calls barberRepository |
| `backend/src/modules/barber/barberRoutes.js` | GET /barbeiros /servicos /clientes /horarios |
| `backend/src/modules/schedule/scheduleRepository.js` | SQL: agendamentos + horarios_funcionamento |
| `backend/src/modules/schedule/slotService.js` | Generates available time slots |
| `backend/src/modules/schedule/scheduleService.js` | Business rules: validate + create/update |
| `backend/src/modules/schedule/scheduleController.js` | Thin — calls scheduleService + slotService |
| `backend/src/modules/schedule/scheduleRoutes.js` | GET /agenda /agenda/slots POST/PATCH/DELETE /agendamentos |
| `backend/src/modules/subscription/subscriptionRepository.js` | SQL: subscriptions |
| `backend/src/modules/subscription/subscriptionService.js` | Trial logic, status transitions |
| `backend/src/modules/subscription/subscriptionController.js` | Thin — calls subscriptionService |
| `backend/src/modules/subscription/subscriptionRoutes.js` | GET /subscription |
| `backend/src/modules/payments/validapayClient.js` | OAuth2 token cache + Validapay API calls |
| `backend/src/modules/payments/paymentController.js` | POST /subscription/pay + POST /webhooks/validapay |
| `backend/src/modules/payments/paymentRoutes.js` | Mounts payment + webhook routes |
| `backend/migrations/001_schema.sql` | Full schema + indexes |

### Mobile

| File | Responsibility |
|---|---|
| `mobile/package.json` | Dependencies and scripts |
| `mobile/app.json` | Expo config |
| `mobile/App.js` | Root — AuthProvider + AppNavigator |
| `mobile/src/theme/colors.js` | Design system tokens |
| `mobile/src/utils/storage.js` | AsyncStorage wrapper |
| `mobile/src/utils/dateHelpers.js` | date-fns helpers |
| `mobile/src/services/api.js` | Axios instance + auth interceptor |
| `mobile/src/services/authService.js` | login(), logout() |
| `mobile/src/services/agendaService.js` | getAgenda(), getSlots() |
| `mobile/src/services/agendamentoService.js` | create/update/cancel agendamento |
| `mobile/src/services/clienteService.js` | getClientes(), createCliente(), getHistorico() |
| `mobile/src/services/barbeiroService.js` | getBarbeiros() |
| `mobile/src/services/servicoService.js` | getServicos() |
| `mobile/src/services/subscriptionService.js` | getSubscription(), startPayment() |
| `mobile/src/hooks/useAuth.js` | AuthContext + provider |
| `mobile/src/hooks/useAgenda.js` | agenda state + refresh |
| `mobile/src/hooks/useSubscription.js` | subscription status + polling |
| `mobile/src/navigation/AppNavigator.js` | Stack (Login, Paywall) + Tabs |
| `mobile/src/components/AgendaBloco.js` | Visual booking block |
| `mobile/src/components/SlotList.js` | Available slots grid |
| `mobile/src/components/ClienteBusca.js` | Search + quick-create |
| `mobile/src/components/PixQRCode.js` | PIX EMV + copy button |
| `mobile/src/screens/LoginScreen.js` | Email/password form |
| `mobile/src/screens/PaywallScreen.js` | Payment wall (PIX/card/boleto) |
| `mobile/src/screens/AgendaScreen.js` | Main schedule view |
| `mobile/src/screens/NovoAgendamentoScreen.js` | 4-step booking flow |
| `mobile/src/screens/ClientesScreen.js` | Client list + history |

---

## Task 1: Backend scaffold + utilities

**Files:**
- Create: `backend/package.json`
- Create: `backend/.env.example`
- Create: `backend/src/utils/errors.js`
- Create: `backend/src/utils/db.js`
- Create: `backend/src/middlewares/rateLimiter.js`
- Create: `backend/src/server.js`

- [ ] **Step 1: Create backend/package.json**

```json
{
  "name": "barber-backend",
  "version": "1.0.0",
  "main": "src/server.js",
  "scripts": {
    "start": "node src/server.js",
    "dev": "nodemon src/server.js"
  },
  "dependencies": {
    "@supabase/supabase-js": "^2.39.0",
    "axios": "^1.6.8",
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.18.3",
    "express-rate-limit": "^7.2.0",
    "jsonwebtoken": "^9.0.2",
    "pg": "^8.11.3"
  },
  "devDependencies": {
    "nodemon": "^3.1.0"
  }
}
```

- [ ] **Step 2: Create backend/.env.example**

```env
PORT=3000
DATABASE_URL=postgresql://postgres:password@db.your-project.supabase.co:5432/postgres
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key
JWT_SECRET=your-jwt-secret

VALIDAPAY_CLIENT_ID=
VALIDAPAY_CLIENT_SECRET=
VALIDAPAY_BASE_URL=https://api.validapay.com.br
VALIDAPAY_OAUTH_URL=https://oauth2.validapay.com.br
VALIDAPAY_PRICE_ID=
VALIDAPAY_PLAN_AMOUNT=29.90
```

- [ ] **Step 3: Create backend/src/utils/errors.js**

```js
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

module.exports = { AppError };
```

- [ ] **Step 4: Create backend/src/utils/db.js**

```js
const { Pool } = require('pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

module.exports = pool;
```

- [ ] **Step 5: Create backend/src/middlewares/rateLimiter.js**

```js
const rateLimit = require('express-rate-limit');

const rateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  message: { erro: 'Muitas requisições. Tente novamente em 1 minuto.' },
});

module.exports = { rateLimiter };
```

- [ ] **Step 6: Create backend/src/server.js**

```js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { rateLimiter } = require('./middlewares/rateLimiter');

const authRoutes = require('./modules/auth/authRoutes');
const barberRoutes = require('./modules/barber/barberRoutes');
const scheduleRoutes = require('./modules/schedule/scheduleRoutes');
const subscriptionRoutes = require('./modules/subscription/subscriptionRoutes');
const paymentRoutes = require('./modules/payments/paymentRoutes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(rateLimiter);

app.use('/auth', authRoutes);
app.use('/', barberRoutes);
app.use('/', scheduleRoutes);
app.use('/', subscriptionRoutes);
app.use('/', paymentRoutes);

app.use((err, req, res, next) => {
  const status = err.statusCode || 500;
  res.status(status).json({ erro: err.message || 'Erro interno' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Backend rodando na porta ${PORT}`));

module.exports = app;
```

- [ ] **Step 7: Install dependencies**

```bash
cd /home/fabricio/git/app-in-barber/backend && npm install
```

Expected: `node_modules/` created, no errors.

---

## Task 2: Database schema

**Files:**
- Create: `backend/migrations/001_schema.sql`

- [ ] **Step 1: Create backend/migrations/001_schema.sql**

```sql
-- Run this in your Supabase SQL Editor

CREATE TABLE barbearias (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome       TEXT NOT NULL,
  cidade     TEXT,
  telefone   TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE usuarios (
  id           UUID PRIMARY KEY,
  barbearia_id UUID NOT NULL REFERENCES barbearias(id),
  nome         TEXT NOT NULL,
  perfil       TEXT NOT NULL CHECK (perfil IN ('ADMIN', 'BARBEIRO')),
  ativo        BOOLEAN DEFAULT TRUE
);

CREATE TABLE servicos (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  barbearia_id UUID NOT NULL REFERENCES barbearias(id),
  nome         TEXT NOT NULL,
  duracao_min  INTEGER NOT NULL,
  preco        NUMERIC(10,2) NOT NULL,
  ativo        BOOLEAN DEFAULT TRUE
);

CREATE TABLE clientes (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  barbearia_id UUID NOT NULL REFERENCES barbearias(id),
  nome         TEXT NOT NULL,
  telefone     TEXT,
  observacao   TEXT
);

CREATE TABLE horarios_funcionamento (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  barbearia_id  UUID NOT NULL REFERENCES barbearias(id),
  dia_semana    INTEGER NOT NULL CHECK (dia_semana BETWEEN 0 AND 6),
  abertura      TIME,
  fechamento    TIME,
  almoco_inicio TIME,
  almoco_fim    TIME
);

CREATE TABLE agendamentos (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  barbearia_id UUID NOT NULL REFERENCES barbearias(id),
  cliente_id   UUID NOT NULL REFERENCES clientes(id),
  barbeiro_id  UUID NOT NULL REFERENCES usuarios(id),
  servico_id   UUID NOT NULL REFERENCES servicos(id),
  inicio       TIMESTAMPTZ NOT NULL,
  fim          TIMESTAMPTZ NOT NULL,
  status       TEXT NOT NULL DEFAULT 'AGENDADO'
               CHECK (status IN ('AGENDADO','CONFIRMADO','CANCELADO','CONCLUIDO'))
);

CREATE TABLE subscriptions (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  barbearia_id         UUID NOT NULL REFERENCES barbearias(id) UNIQUE,
  status               TEXT NOT NULL DEFAULT 'trial'
                       CHECK (status IN ('trial','active','expired','blocked')),
  trial_start          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  trial_end            TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '30 days'),
  current_period_start TIMESTAMPTZ,
  current_period_end   TIMESTAMPTZ,
  payment_method       TEXT CHECK (payment_method IN ('pix','creditcard','boleto')),
  validapay_charge_id  TEXT,
  created_at           TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX ON agendamentos(barbeiro_id, inicio, fim);
CREATE INDEX ON agendamentos(barbearia_id, inicio);
CREATE INDEX ON subscriptions(barbearia_id);
```

- [ ] **Step 2: Note for Supabase**

This file must be run manually in the Supabase SQL Editor before the backend starts. There is no automated migration runner in this MVP.

---

## Task 3: Auth middleware + checkSubscription middleware

**Files:**
- Create: `backend/src/middlewares/auth.js`
- Create: `backend/src/middlewares/checkSubscription.js`

- [ ] **Step 1: Create backend/src/middlewares/auth.js**

```js
const jwt = require('jsonwebtoken');
const pool = require('../utils/db');
const { AppError } = require('../utils/errors');

async function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new AppError('Token não fornecido', 401));
  }

  const token = header.split(' ')[1];
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return next(new AppError('Token inválido', 401));
  }

  const { rows } = await pool.query(
    'SELECT id, barbearia_id, perfil, ativo FROM usuarios WHERE id = $1',
    [decoded.sub]
  );

  if (!rows.length || !rows[0].ativo) {
    return next(new AppError('Usuário não encontrado ou inativo', 401));
  }

  req.user = rows[0];
  next();
}

module.exports = { authMiddleware };
```

- [ ] **Step 2: Create backend/src/middlewares/checkSubscription.js**

```js
const pool = require('../utils/db');
const { AppError } = require('../utils/errors');

const BLOCKED_ACTIONS = ['POST /agendamentos', 'POST /clientes'];

async function checkSubscription(req, res, next) {
  const action = `${req.method} ${req.path}`;
  const isBlockedAction = BLOCKED_ACTIONS.some((a) => action.startsWith(a));

  const { rows } = await pool.query(
    'SELECT status, trial_end, current_period_end FROM subscriptions WHERE barbearia_id = $1',
    [req.user.barbearia_id]
  );

  if (!rows.length) return next();

  const sub = rows[0];
  const now = new Date();

  const isTrialValid = sub.status === 'trial' && new Date(sub.trial_end) > now;
  const isActiveValid = sub.status === 'active' && new Date(sub.current_period_end) > now;

  if (isTrialValid || isActiveValid) return next();

  // Auto-transition trial → blocked
  if (sub.status === 'trial' && new Date(sub.trial_end) <= now) {
    await pool.query(
      "UPDATE subscriptions SET status = 'blocked' WHERE barbearia_id = $1",
      [req.user.barbearia_id]
    );
  }

  if (isBlockedAction) {
    return next(new AppError('Assinatura expirada. Efetue o pagamento para continuar.', 402));
  }

  next();
}

module.exports = { checkSubscription };
```

---

## Task 4: Auth module

**Files:**
- Create: `backend/src/modules/auth/authService.js`
- Create: `backend/src/modules/auth/authController.js`
- Create: `backend/src/modules/auth/authRoutes.js`

- [ ] **Step 1: Create backend/src/modules/auth/authService.js**

```js
const { createClient } = require('@supabase/supabase-js');
const pool = require('../../utils/db');
const { AppError } = require('../../utils/errors');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function login(email, senha) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password: senha,
  });

  if (error || !data.session) {
    throw new AppError('Email ou senha inválidos', 401);
  }

  const { rows } = await pool.query(
    'SELECT id, barbearia_id, nome, perfil FROM usuarios WHERE id = $1 AND ativo = TRUE',
    [data.user.id]
  );

  if (!rows.length) {
    throw new AppError('Usuário não cadastrado no sistema', 401);
  }

  return { token: data.session.access_token, usuario: rows[0] };
}

module.exports = { login };
```

- [ ] **Step 2: Create backend/src/modules/auth/authController.js**

```js
const authService = require('./authService');

async function loginController(req, res, next) {
  try {
    const { email, senha } = req.body;
    if (!email || !senha) {
      return res.status(400).json({ erro: 'Email e senha são obrigatórios' });
    }
    const result = await authService.login(email, senha);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { loginController };
```

- [ ] **Step 3: Create backend/src/modules/auth/authRoutes.js**

```js
const { Router } = require('express');
const { loginController } = require('./authController');

const router = Router();
router.post('/login', loginController);

module.exports = router;
```

---

## Task 5: Barber module (barbeiros, serviços, clientes, horários)

**Files:**
- Create: `backend/src/modules/barber/barberRepository.js`
- Create: `backend/src/modules/barber/barberController.js`
- Create: `backend/src/modules/barber/barberRoutes.js`

- [ ] **Step 1: Create backend/src/modules/barber/barberRepository.js**

```js
const pool = require('../../utils/db');

async function getBarbeiros(barbearia_id) {
  const { rows } = await pool.query(
    `SELECT id, nome FROM usuarios
     WHERE barbearia_id = $1 AND ativo = TRUE AND perfil = 'BARBEIRO'
     ORDER BY nome`,
    [barbearia_id]
  );
  return rows;
}

async function getServicos(barbearia_id) {
  const { rows } = await pool.query(
    `SELECT id, nome, duracao_min, preco FROM servicos
     WHERE barbearia_id = $1 AND ativo = TRUE ORDER BY nome`,
    [barbearia_id]
  );
  return rows;
}

async function getServicoPorId(id) {
  const { rows } = await pool.query(
    'SELECT id, nome, duracao_min, preco FROM servicos WHERE id = $1 AND ativo = TRUE',
    [id]
  );
  return rows[0] || null;
}

async function getClientes(barbearia_id, busca) {
  const { rows } = await pool.query(
    `SELECT id, nome, telefone FROM clientes
     WHERE barbearia_id = $1
       AND ($2::text IS NULL OR nome ILIKE '%' || $2 || '%')
     ORDER BY nome`,
    [barbearia_id, busca || null]
  );
  return rows;
}

async function criarCliente(barbearia_id, { nome, telefone, observacao }) {
  const { rows } = await pool.query(
    `INSERT INTO clientes (barbearia_id, nome, telefone, observacao)
     VALUES ($1, $2, $3, $4) RETURNING id, nome, telefone`,
    [barbearia_id, nome, telefone || null, observacao || null]
  );
  return rows[0];
}

async function getHistoricoCliente(cliente_id, barbearia_id) {
  const { rows } = await pool.query(
    `SELECT a.id, a.inicio, a.fim, a.status,
            s.nome AS servico, u.nome AS barbeiro
     FROM agendamentos a
     JOIN servicos s ON s.id = a.servico_id
     JOIN usuarios u ON u.id = a.barbeiro_id
     WHERE a.cliente_id = $1 AND a.barbearia_id = $2
     ORDER BY a.inicio DESC`,
    [cliente_id, barbearia_id]
  );
  return rows;
}

async function getHorarios(barbearia_id) {
  const { rows } = await pool.query(
    `SELECT dia_semana, abertura, fechamento, almoco_inicio, almoco_fim
     FROM horarios_funcionamento WHERE barbearia_id = $1 ORDER BY dia_semana`,
    [barbearia_id]
  );
  return rows;
}

async function getHorarioPorDia(barbearia_id, dia_semana) {
  const { rows } = await pool.query(
    `SELECT abertura, fechamento, almoco_inicio, almoco_fim
     FROM horarios_funcionamento WHERE barbearia_id = $1 AND dia_semana = $2`,
    [barbearia_id, dia_semana]
  );
  return rows[0] || null;
}

module.exports = {
  getBarbeiros, getServicos, getServicoPorId,
  getClientes, criarCliente, getHistoricoCliente,
  getHorarios, getHorarioPorDia,
};
```

- [ ] **Step 2: Create backend/src/modules/barber/barberController.js**

```js
const repo = require('./barberRepository');
const { checkSubscription } = require('../../middlewares/checkSubscription');

async function listBarbeiros(req, res, next) {
  try { res.json(await repo.getBarbeiros(req.user.barbearia_id)); }
  catch (err) { next(err); }
}

async function listServicos(req, res, next) {
  try { res.json(await repo.getServicos(req.user.barbearia_id)); }
  catch (err) { next(err); }
}

async function listClientes(req, res, next) {
  try { res.json(await repo.getClientes(req.user.barbearia_id, req.query.busca)); }
  catch (err) { next(err); }
}

async function criarCliente(req, res, next) {
  try {
    const { nome, telefone, observacao } = req.body;
    if (!nome) return res.status(400).json({ erro: 'Nome é obrigatório' });
    const cliente = await repo.criarCliente(req.user.barbearia_id, { nome, telefone, observacao });
    res.status(201).json(cliente);
  } catch (err) { next(err); }
}

async function historicoCliente(req, res, next) {
  try {
    res.json(await repo.getHistoricoCliente(req.params.id, req.user.barbearia_id));
  } catch (err) { next(err); }
}

async function listHorarios(req, res, next) {
  try { res.json(await repo.getHorarios(req.user.barbearia_id)); }
  catch (err) { next(err); }
}

module.exports = { listBarbeiros, listServicos, listClientes, criarCliente, historicoCliente, listHorarios };
```

- [ ] **Step 3: Create backend/src/modules/barber/barberRoutes.js**

```js
const { Router } = require('express');
const { authMiddleware } = require('../../middlewares/auth');
const { checkSubscription } = require('../../middlewares/checkSubscription');
const c = require('./barberController');

const router = Router();
router.use(authMiddleware, checkSubscription);

router.get('/barbeiros', c.listBarbeiros);
router.get('/servicos', c.listServicos);
router.get('/clientes', c.listClientes);
router.post('/clientes', c.criarCliente);
router.get('/clientes/:id/historico', c.historicoCliente);
router.get('/horarios', c.listHorarios);

module.exports = router;
```

---

## Task 6: Schedule module (agenda + slots + agendamentos)

**Files:**
- Create: `backend/src/modules/schedule/scheduleRepository.js`
- Create: `backend/src/modules/schedule/slotService.js`
- Create: `backend/src/modules/schedule/scheduleService.js`
- Create: `backend/src/modules/schedule/scheduleController.js`
- Create: `backend/src/modules/schedule/scheduleRoutes.js`

- [ ] **Step 1: Create backend/src/modules/schedule/scheduleRepository.js**

```js
const pool = require('../../utils/db');

async function getAgendamentosDoDia(barbearia_id, data, barbeiro_id) {
  const params = [barbearia_id, data];
  let filter = '';
  if (barbeiro_id) { params.push(barbeiro_id); filter = `AND a.barbeiro_id = $${params.length}`; }

  const { rows } = await pool.query(
    `SELECT a.id, a.inicio, a.fim, a.status,
            c.nome AS cliente, s.nome AS servico, s.duracao_min,
            u.nome AS barbeiro, u.id AS barbeiro_id
     FROM agendamentos a
     JOIN clientes c ON c.id = a.cliente_id
     JOIN servicos s ON s.id = a.servico_id
     JOIN usuarios u ON u.id = a.barbeiro_id
     WHERE a.barbearia_id = $1
       AND a.inicio::date = $2::date
       AND a.status != 'CANCELADO'
       ${filter}
     ORDER BY a.inicio`,
    params
  );
  return rows;
}

async function getConflitos(barbeiro_id, inicio, fim, excludeId) {
  const params = [barbeiro_id, inicio, fim];
  let excl = '';
  if (excludeId) { params.push(excludeId); excl = `AND id != $${params.length}`; }

  const { rows } = await pool.query(
    `SELECT id FROM agendamentos
     WHERE barbeiro_id = $1 AND status != 'CANCELADO'
       AND inicio < $3 AND fim > $2 ${excl}`,
    params
  );
  return rows;
}

async function criarAgendamento(barbearia_id, { cliente_id, barbeiro_id, servico_id, inicio, fim }) {
  const { rows } = await pool.query(
    `INSERT INTO agendamentos (barbearia_id, cliente_id, barbeiro_id, servico_id, inicio, fim)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, inicio, fim, status`,
    [barbearia_id, cliente_id, barbeiro_id, servico_id, inicio, fim]
  );
  return rows[0];
}

async function atualizarInicio(id, inicio, fim) {
  const { rows } = await pool.query(
    `UPDATE agendamentos SET inicio = $2, fim = $3 WHERE id = $1
     RETURNING id, inicio, fim, status`,
    [id, inicio, fim]
  );
  return rows[0];
}

async function atualizarStatus(id, status) {
  const { rows } = await pool.query(
    `UPDATE agendamentos SET status = $2 WHERE id = $1 RETURNING id, status`,
    [id, status]
  );
  return rows[0];
}

async function getAgendamentoPorId(id) {
  const { rows } = await pool.query('SELECT * FROM agendamentos WHERE id = $1', [id]);
  return rows[0] || null;
}

module.exports = {
  getAgendamentosDoDia, getConflitos,
  criarAgendamento, atualizarInicio, atualizarStatus, getAgendamentoPorId,
};
```

- [ ] **Step 2: Create backend/src/modules/schedule/slotService.js**

```js
const { getHorarioPorDia } = require('../barber/barberRepository');
const { getAgendamentosDoDia } = require('./scheduleRepository');
const { getServicoPorId } = require('../barber/barberRepository');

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

    if (dtFim <= agora) continue;

    const conflito = existentes.some(ag => dtIni < new Date(ag.fim) && dtFim > new Date(ag.inicio));
    if (!conflito) slots.push({ inicio: dtIni.toISOString(), fim: dtFim.toISOString() });
  }

  return slots;
}

module.exports = { getSlots };
```

- [ ] **Step 3: Create backend/src/modules/schedule/scheduleService.js**

```js
const repo = require('./scheduleRepository');
const { getServicoPorId, getHorarioPorDia } = require('../barber/barberRepository');
const { AppError } = require('../../utils/errors');

function toMin(timeStr) {
  if (!timeStr) return null;
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

function minOfDate(d) { return d.getHours() * 60 + d.getMinutes(); }

async function validarHorario(barbearia_id, barbeiro_id, servico_id, inicioStr, excludeId) {
  const servico = await getServicoPorId(servico_id);
  if (!servico) throw new AppError('Serviço não encontrado', 404);

  const inicio = new Date(inicioStr);
  const fim = new Date(inicio.getTime() + servico.duracao_min * 60000);

  if (inicio < new Date()) throw new AppError('Não é possível agendar no passado', 422);

  const diaSemana = inicio.getDay();
  const horario = await getHorarioPorDia(barbearia_id, diaSemana);
  if (!horario || !horario.abertura) throw new AppError('Barbearia fechada neste dia', 422);

  const aberturaMin = toMin(horario.abertura.slice(0, 5));
  const fechamentoMin = toMin(horario.fechamento.slice(0, 5));
  const iniMin = minOfDate(inicio);
  const fimMin = minOfDate(fim);

  if (iniMin < aberturaMin || fimMin > fechamentoMin) throw new AppError('Fora do horário de funcionamento', 422);

  if (horario.almoco_inicio && horario.almoco_fim) {
    const alIni = toMin(horario.almoco_inicio.slice(0, 5));
    const alFim = toMin(horario.almoco_fim.slice(0, 5));
    if (iniMin < alFim && fimMin > alIni) throw new AppError('Horário coincide com o almoço', 422);
  }

  const conflitos = await repo.getConflitos(barbeiro_id, inicio.toISOString(), fim.toISOString(), excludeId);
  if (conflitos.length) throw new AppError('Barbeiro já possui agendamento neste horário', 422);

  return { inicio: inicio.toISOString(), fim: fim.toISOString(), servico };
}

async function criarAgendamento(barbearia_id, { cliente_id, barbeiro_id, servico_id, inicio }) {
  const { inicio: ini, fim } = await validarHorario(barbearia_id, barbeiro_id, servico_id, inicio, null);
  return repo.criarAgendamento(barbearia_id, { cliente_id, barbeiro_id, servico_id, inicio: ini, fim });
}

async function reagendar(id, barbearia_id, inicioStr) {
  const ag = await repo.getAgendamentoPorId(id);
  if (!ag || ag.barbearia_id !== barbearia_id) throw new AppError('Agendamento não encontrado', 404);
  const { inicio, fim } = await validarHorario(barbearia_id, ag.barbeiro_id, ag.servico_id, inicioStr, id);
  return repo.atualizarInicio(id, inicio, fim);
}

async function atualizarStatus(id, barbearia_id, status) {
  const ag = await repo.getAgendamentoPorId(id);
  if (!ag || ag.barbearia_id !== barbearia_id) throw new AppError('Agendamento não encontrado', 404);
  const validos = ['AGENDADO', 'CONFIRMADO', 'CANCELADO', 'CONCLUIDO'];
  if (!validos.includes(status)) throw new AppError('Status inválido', 422);
  return repo.atualizarStatus(id, status);
}

module.exports = { criarAgendamento, reagendar, atualizarStatus };
```

- [ ] **Step 4: Create backend/src/modules/schedule/scheduleController.js**

```js
const scheduleService = require('./scheduleService');
const { getSlots } = require('./slotService');
const repo = require('./scheduleRepository');
const { AppError } = require('../../utils/errors');

async function getAgenda(req, res, next) {
  try {
    const { data } = req.query;
    if (!data) return res.status(400).json({ erro: 'Parâmetro data obrigatório (YYYY-MM-DD)' });
    const barbeiro_id = req.user.perfil === 'BARBEIRO' ? req.user.id : null;
    const agendamentos = await repo.getAgendamentosDoDia(req.user.barbearia_id, data, barbeiro_id);
    res.json(agendamentos);
  } catch (err) { next(err); }
}

async function getSlotsController(req, res, next) {
  try {
    const { data, barbeiro_id, servico_id } = req.query;
    if (!data || !barbeiro_id || !servico_id)
      return res.status(400).json({ erro: 'data, barbeiro_id e servico_id são obrigatórios' });
    const slots = await getSlots(req.user.barbearia_id, data, barbeiro_id, servico_id);
    res.json(slots);
  } catch (err) { next(err); }
}

async function criarAgendamento(req, res, next) {
  try {
    const { cliente_id, barbeiro_id, servico_id, inicio } = req.body;
    if (!cliente_id || !barbeiro_id || !servico_id || !inicio)
      return res.status(400).json({ erro: 'cliente_id, barbeiro_id, servico_id e inicio são obrigatórios' });
    const result = await scheduleService.criarAgendamento(req.user.barbearia_id, { cliente_id, barbeiro_id, servico_id, inicio });
    res.status(201).json(result);
  } catch (err) { next(err); }
}

async function atualizarAgendamento(req, res, next) {
  try {
    const { id } = req.params;
    const { inicio, status } = req.body;
    const ag = await repo.getAgendamentoPorId(id);
    if (!ag) return next(new AppError('Agendamento não encontrado', 404));
    if (req.user.perfil === 'BARBEIRO' && ag.barbeiro_id !== req.user.id)
      return next(new AppError('Acesso não autorizado', 403));
    let result;
    if (inicio) result = await scheduleService.reagendar(id, req.user.barbearia_id, inicio);
    else if (status) result = await scheduleService.atualizarStatus(id, req.user.barbearia_id, status);
    else return res.status(400).json({ erro: 'Informe inicio ou status' });
    res.json(result);
  } catch (err) { next(err); }
}

async function cancelarAgendamento(req, res, next) {
  try {
    const { id } = req.params;
    const ag = await repo.getAgendamentoPorId(id);
    if (!ag) return next(new AppError('Agendamento não encontrado', 404));
    if (req.user.perfil === 'BARBEIRO' && ag.barbeiro_id !== req.user.id)
      return next(new AppError('Acesso não autorizado', 403));
    const result = await scheduleService.atualizarStatus(id, req.user.barbearia_id, 'CANCELADO');
    res.json(result);
  } catch (err) { next(err); }
}

module.exports = { getAgenda, getSlotsController, criarAgendamento, atualizarAgendamento, cancelarAgendamento };
```

- [ ] **Step 5: Create backend/src/modules/schedule/scheduleRoutes.js**

```js
const { Router } = require('express');
const { authMiddleware } = require('../../middlewares/auth');
const { checkSubscription } = require('../../middlewares/checkSubscription');
const c = require('./scheduleController');

const router = Router();
router.use(authMiddleware, checkSubscription);

router.get('/agenda', c.getAgenda);
router.get('/agenda/slots', c.getSlotsController);
router.post('/agendamentos', c.criarAgendamento);
router.patch('/agendamentos/:id', c.atualizarAgendamento);
router.delete('/agendamentos/:id', c.cancelarAgendamento);

module.exports = router;
```

---

## Task 7: Subscription module

**Files:**
- Create: `backend/src/modules/subscription/subscriptionRepository.js`
- Create: `backend/src/modules/subscription/subscriptionService.js`
- Create: `backend/src/modules/subscription/subscriptionController.js`
- Create: `backend/src/modules/subscription/subscriptionRoutes.js`

- [ ] **Step 1: Create backend/src/modules/subscription/subscriptionRepository.js**

```js
const pool = require('../../utils/db');

async function getByBarbearia(barbearia_id) {
  const { rows } = await pool.query(
    `SELECT id, status, trial_start, trial_end,
            current_period_start, current_period_end,
            payment_method, validapay_charge_id
     FROM subscriptions WHERE barbearia_id = $1`,
    [barbearia_id]
  );
  return rows[0] || null;
}

async function create(barbearia_id) {
  const { rows } = await pool.query(
    `INSERT INTO subscriptions (barbearia_id)
     VALUES ($1) RETURNING *`,
    [barbearia_id]
  );
  return rows[0];
}

async function updateChargeId(barbearia_id, chargeId, method) {
  await pool.query(
    `UPDATE subscriptions
     SET validapay_charge_id = $2, payment_method = $3
     WHERE barbearia_id = $1`,
    [barbearia_id, chargeId, method]
  );
}

async function activateByChargeId(chargeId, paidAt) {
  const periodEnd = new Date(paidAt);
  periodEnd.setDate(periodEnd.getDate() + 30);

  await pool.query(
    `UPDATE subscriptions
     SET status = 'active',
         current_period_start = $2,
         current_period_end = $3
     WHERE validapay_charge_id = $1`,
    [chargeId, paidAt, periodEnd.toISOString()]
  );
}

module.exports = { getByBarbearia, create, updateChargeId, activateByChargeId };
```

- [ ] **Step 2: Create backend/src/modules/subscription/subscriptionService.js**

```js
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
```

- [ ] **Step 3: Create backend/src/modules/subscription/subscriptionController.js**

```js
const subscriptionService = require('./subscriptionService');

async function getSubscription(req, res, next) {
  try {
    const sub = await subscriptionService.getStatus(req.user.barbearia_id);
    if (!sub) return res.status(404).json({ erro: 'Assinatura não encontrada' });
    res.json(sub);
  } catch (err) { next(err); }
}

module.exports = { getSubscription };
```

- [ ] **Step 4: Create backend/src/modules/subscription/subscriptionRoutes.js**

```js
const { Router } = require('express');
const { authMiddleware } = require('../../middlewares/auth');
const { getSubscription } = require('./subscriptionController');

const router = Router();
router.use(authMiddleware);
router.get('/subscription', getSubscription);

module.exports = router;
```

---

## Task 8: Payments module (Validapay)

**Files:**
- Create: `backend/src/modules/payments/validapayClient.js`
- Create: `backend/src/modules/payments/paymentController.js`
- Create: `backend/src/modules/payments/paymentRoutes.js`

- [ ] **Step 1: Create backend/src/modules/payments/validapayClient.js**

```js
const axios = require('axios');
const qs = require('querystring');

let tokenCache = { token: null, expiresAt: 0 };

async function getToken() {
  if (tokenCache.token && Date.now() < tokenCache.expiresAt) {
    return tokenCache.token;
  }

  const { data } = await axios.post(
    `${process.env.VALIDAPAY_OAUTH_URL}/auth/token`,
    qs.stringify({
      grant_type: 'client_credentials',
      client_id: process.env.VALIDAPAY_CLIENT_ID,
      client_secret: process.env.VALIDAPAY_CLIENT_SECRET,
      scope: 'pix.cob/write pix.cob/read checkouts/write checkouts/read',
    }),
    { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
  );

  tokenCache = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in - 60) * 1000,
  };

  return tokenCache.token;
}

async function criarPix() {
  const token = await getToken();
  const { data } = await axios.post(
    `${process.env.VALIDAPAY_BASE_URL}/v1/charges/pix`,
    { amount: parseFloat(process.env.VALIDAPAY_PLAN_AMOUNT) },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return data; // { chargeId, emv }
}

async function criarCartao({ customer, card }) {
  const token = await getToken();
  const { data } = await axios.post(
    `${process.env.VALIDAPAY_BASE_URL}/v1/charges`,
    {
      paymentMethod: 'creditcard',
      customer,
      card,
      items: [{ priceId: process.env.VALIDAPAY_PRICE_ID, quantity: 1 }],
    },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return data; // { success, customerId, paymentId }
}

async function criarBoleto({ customer }) {
  const token = await getToken();
  const { data } = await axios.post(
    `${process.env.VALIDAPAY_BASE_URL}/v1/charges`,
    {
      paymentMethod: 'boleto',
      customer,
      items: [{ priceId: process.env.VALIDAPAY_PRICE_ID, quantity: 1 }],
    },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return data;
}

module.exports = { criarPix, criarCartao, criarBoleto };
```

- [ ] **Step 2: Create backend/src/modules/payments/paymentController.js**

```js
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
```

- [ ] **Step 3: Create backend/src/modules/payments/paymentRoutes.js**

```js
const { Router } = require('express');
const { authMiddleware } = require('../../middlewares/auth');
const { iniciarPagamento, webhookValidapay } = require('./paymentController');

const router = Router();

router.post('/subscription/pay', authMiddleware, iniciarPagamento);
router.post('/webhooks/validapay', webhookValidapay);

module.exports = router;
```

---

## Task 9: Seed service + first barbearia setup docs

**Files:**
- Create: `backend/src/modules/subscription/seedService.js`
- Create: `backend/migrations/002_seed_instructions.md`

- [ ] **Step 1: Create backend/src/modules/subscription/seedService.js**

```js
const pool = require('../../utils/db');

async function seedBarbearia(barbearia_id) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const servicos = [
      { nome: 'Corte Masculino', duracao_min: 30, preco: 30.00 },
      { nome: 'Barba', duracao_min: 20, preco: 20.00 },
      { nome: 'Corte + Barba', duracao_min: 45, preco: 45.00 },
      { nome: 'Sobrancelha', duracao_min: 10, preco: 10.00 },
      { nome: 'Corte Infantil', duracao_min: 30, preco: 25.00 },
    ];

    for (const s of servicos) {
      await client.query(
        `INSERT INTO servicos (barbearia_id, nome, duracao_min, preco) VALUES ($1, $2, $3, $4)`,
        [barbearia_id, s.nome, s.duracao_min, s.preco]
      );
    }

    for (let dia = 1; dia <= 5; dia++) {
      await client.query(
        `INSERT INTO horarios_funcionamento
         (barbearia_id, dia_semana, abertura, fechamento, almoco_inicio, almoco_fim)
         VALUES ($1, $2, '08:00', '18:00', '12:00', '13:00')`,
        [barbearia_id, dia]
      );
    }

    await client.query(
      `INSERT INTO horarios_funcionamento (barbearia_id, dia_semana, abertura, fechamento)
       VALUES ($1, 6, '08:00', '13:00')`,
      [barbearia_id]
    );

    await client.query(
      `INSERT INTO horarios_funcionamento (barbearia_id, dia_semana) VALUES ($1, 0)`,
      [barbearia_id]
    );

    await client.query(
      `INSERT INTO clientes (barbearia_id, nome) VALUES ($1, 'Cliente Teste')`,
      [barbearia_id]
    );

    await client.query(
      `INSERT INTO subscriptions (barbearia_id) VALUES ($1)`,
      [barbearia_id]
    );

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { seedBarbearia };
```

- [ ] **Step 2: Create backend/migrations/002_seed_instructions.md**

````markdown
# First Barbearia Setup

## Step 1 — Run schema migration
Run `001_schema.sql` in Supabase SQL Editor.

## Step 2 — Create admin in Supabase Auth
Dashboard → Authentication → Users → Add user
Email: admin@barbearia.com / Password: <your password>
Note the user UUID.

## Step 3 — Insert barbearia
```sql
INSERT INTO barbearias (nome, cidade, telefone)
VALUES ('Barbearia do João', 'São Paulo', '(11) 99999-9999')
RETURNING id;
```
Note the barbearia_id.

## Step 4 — Insert admin user
```sql
INSERT INTO usuarios (id, barbearia_id, nome, perfil)
VALUES ('<user_id>', '<barbearia_id>', 'Admin', 'ADMIN');
```

## Step 5 — Run seed (services, horarios, test client, subscription)
```bash
cd backend
node -e "
require('dotenv').config();
const { seedBarbearia } = require('./src/modules/subscription/seedService');
seedBarbearia('<barbearia_id>').then(() => { console.log('Seed OK'); process.exit(0); });
"
```
Expected: Seed OK
````

---

## Task 10: Mobile scaffold + theme + utilities

**Files:**
- Create: `mobile/package.json`
- Create: `mobile/app.json`
- Create: `mobile/App.js`
- Create: `mobile/src/theme/colors.js`
- Create: `mobile/src/utils/storage.js`
- Create: `mobile/src/utils/dateHelpers.js`

- [ ] **Step 1: Create mobile/package.json**

```json
{
  "name": "barber-mobile",
  "version": "1.0.0",
  "main": "App.js",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios"
  },
  "dependencies": {
    "@react-native-async-storage/async-storage": "1.21.0",
    "@react-navigation/bottom-tabs": "^6.5.20",
    "@react-navigation/native": "^6.1.17",
    "@react-navigation/native-stack": "^6.9.26",
    "axios": "^1.6.8",
    "date-fns": "^3.6.0",
    "expo": "~50.0.14",
    "expo-status-bar": "~1.11.1",
    "react": "18.2.0",
    "react-native": "0.73.6",
    "react-native-safe-area-context": "4.8.2",
    "react-native-screens": "~3.29.0"
  }
}
```

- [ ] **Step 2: Create mobile/app.json**

```json
{
  "expo": {
    "name": "Barbearia",
    "slug": "barbearia-app",
    "version": "1.0.0",
    "orientation": "portrait",
    "userInterfaceStyle": "light",
    "splash": { "backgroundColor": "#2D6A4F" },
    "ios": { "supportsTablet": false },
    "android": { "adaptiveIcon": { "backgroundColor": "#2D6A4F" } }
  }
}
```

- [ ] **Step 3: Create mobile/src/theme/colors.js**

```js
export const colors = {
  background: '#F5F4F0',
  text: '#1A1A1A',
  primary: '#2D6A4F',
  statusAgendado: '#F4A261',
  statusConfirmado: '#2D6A4F',
  statusCancelado: '#9E9E9E',
  statusConcluido: '#607D8B',
  white: '#FFFFFF',
  border: '#E0DED8',
  textMuted: '#666666',
  danger: '#E74C3C',
  warning: '#F39C12',
};
```

- [ ] **Step 4: Create mobile/src/utils/storage.js**

```js
import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = '@barber:token';
const USER_KEY = '@barber:user';

export const saveToken = (t) => AsyncStorage.setItem(TOKEN_KEY, t);
export const getToken = () => AsyncStorage.getItem(TOKEN_KEY);
export const saveUser = (u) => AsyncStorage.setItem(USER_KEY, JSON.stringify(u));
export const getUser = async () => {
  const raw = await AsyncStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
};
export const clearAuth = () => AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
```

- [ ] **Step 5: Create mobile/src/utils/dateHelpers.js**

```js
import { format, parseISO, isToday, isTomorrow, isYesterday } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export const formatTime = (iso) => format(parseISO(iso), 'HH:mm');
export const toDateParam = (date) => format(date, 'yyyy-MM-dd');
export const addDays = (date, n) => {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
};
export function formatDate(iso) {
  const d = parseISO(iso);
  if (isToday(d)) return 'Hoje';
  if (isTomorrow(d)) return 'Amanhã';
  if (isYesterday(d)) return 'Ontem';
  return format(d, "dd 'de' MMMM", { locale: ptBR });
}
```

- [ ] **Step 6: Create mobile/App.js**

```js
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/hooks/useAuth';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <AppNavigator />
    </AuthProvider>
  );
}
```

- [ ] **Step 7: Install mobile dependencies**

```bash
cd /home/fabricio/git/app-in-barber/mobile && npm install
```

Expected: no errors.

---

## Task 11: Mobile services layer

**Files:**
- Create: `mobile/src/services/api.js`
- Create: `mobile/src/services/authService.js`
- Create: `mobile/src/services/agendaService.js`
- Create: `mobile/src/services/agendamentoService.js`
- Create: `mobile/src/services/clienteService.js`
- Create: `mobile/src/services/barbeiroService.js`
- Create: `mobile/src/services/servicoService.js`
- Create: `mobile/src/services/subscriptionService.js`

- [ ] **Step 1: Create mobile/src/services/api.js**

Replace `192.168.1.100` with the actual local IP of the machine running the backend (visible to the device/emulator).

```js
import axios from 'axios';
import { getToken, clearAuth } from '../utils/storage';

const api = axios.create({
  baseURL: 'http://192.168.1.100:3000',
  timeout: 10000,
});

api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  async (err) => {
    if (err.response?.status === 401) await clearAuth();
    return Promise.reject(err);
  }
);

export default api;
```

- [ ] **Step 2: Create mobile/src/services/authService.js**

```js
import api from './api';
import { saveToken, saveUser, clearAuth } from '../utils/storage';

export async function login(email, senha) {
  const { data } = await api.post('/auth/login', { email, senha });
  await saveToken(data.token);
  await saveUser(data.usuario);
  return data.usuario;
}

export async function logout() {
  await clearAuth();
}
```

- [ ] **Step 3: Create mobile/src/services/agendaService.js**

```js
import api from './api';

export const getAgenda = async (data) => (await api.get('/agenda', { params: { data } })).data;
export const getSlots = async (data, barbeiro_id, servico_id) =>
  (await api.get('/agenda/slots', { params: { data, barbeiro_id, servico_id } })).data;
```

- [ ] **Step 4: Create mobile/src/services/agendamentoService.js**

```js
import api from './api';

export const createAgendamento = async (p) => (await api.post('/agendamentos', p)).data;
export const updateAgendamento = async (id, p) => (await api.patch(`/agendamentos/${id}`, p)).data;
export const cancelAgendamento = async (id) => (await api.delete(`/agendamentos/${id}`)).data;
```

- [ ] **Step 5: Create remaining services**

`mobile/src/services/clienteService.js`:
```js
import api from './api';

export const getClientes = async (busca) => (await api.get('/clientes', { params: { busca } })).data;
export const createCliente = async (p) => (await api.post('/clientes', p)).data;
export const getHistorico = async (id) => (await api.get(`/clientes/${id}/historico`)).data;
```

`mobile/src/services/barbeiroService.js`:
```js
import api from './api';
export const getBarbeiros = async () => (await api.get('/barbeiros')).data;
```

`mobile/src/services/servicoService.js`:
```js
import api from './api';
export const getServicos = async () => (await api.get('/servicos')).data;
```

`mobile/src/services/subscriptionService.js`:
```js
import api from './api';

export const getSubscription = async () => (await api.get('/subscription')).data;
export const startPayment = async (payload) => (await api.post('/subscription/pay', payload)).data;
```

---

## Task 12: Mobile hooks + navigation

**Files:**
- Create: `mobile/src/hooks/useAuth.js`
- Create: `mobile/src/hooks/useAgenda.js`
- Create: `mobile/src/hooks/useSubscription.js`
- Create: `mobile/src/navigation/AppNavigator.js`

- [ ] **Step 1: Create mobile/src/hooks/useAuth.js**

```js
import React, { useState, useEffect, createContext, useContext } from 'react';
import { getUser } from '../utils/storage';
import { login as loginService, logout as logoutService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUser().then((u) => { setUser(u); setLoading(false); });
  }, []);

  async function login(email, senha) {
    const u = await loginService(email, senha);
    setUser(u);
    return u;
  }

  async function logout() {
    await logoutService();
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
```

- [ ] **Step 2: Create mobile/src/hooks/useAgenda.js**

```js
import { useState, useCallback } from 'react';
import { getAgenda } from '../services/agendaService';
import { toDateParam } from '../utils/dateHelpers';

export function useAgenda() {
  const [agendamentos, setAgendamentos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());

  const refresh = useCallback(async (date) => {
    const target = date || selectedDate;
    setLoading(true);
    try {
      setAgendamentos(await getAgenda(toDateParam(target)));
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  function changeDate(date) {
    setSelectedDate(date);
    refresh(date);
  }

  return { agendamentos, loading, selectedDate, refresh, changeDate };
}
```

- [ ] **Step 3: Create mobile/src/hooks/useSubscription.js**

```js
import { useState, useEffect, useCallback } from 'react';
import { getSubscription } from '../services/subscriptionService';

export function useSubscription(pollWhenBlocked = false) {
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      setSubscription(await getSubscription());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  useEffect(() => {
    if (!pollWhenBlocked) return;
    const sub = subscription;
    if (!sub || sub.status === 'active') return;
    const interval = setInterval(refresh, 10000);
    return () => clearInterval(interval);
  }, [subscription, pollWhenBlocked]);

  const isBlocked = subscription && subscription.status !== 'trial' && subscription.status !== 'active'
    || (subscription?.status === 'trial' && subscription?.expirado)
    || (subscription?.status === 'active' && subscription?.expirado);

  return { subscription, loading, refresh, isBlocked };
}
```

- [ ] **Step 4: Create mobile/src/navigation/AppNavigator.js**

```js
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';

import { useAuth } from '../hooks/useAuth';
import { useSubscription } from '../hooks/useSubscription';
import { colors } from '../theme/colors';

import LoginScreen from '../screens/LoginScreen';
import PaywallScreen from '../screens/PaywallScreen';
import AgendaScreen from '../screens/AgendaScreen';
import NovoAgendamentoScreen from '../screens/NovoAgendamentoScreen';
import ClientesScreen from '../screens/ClientesScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.white },
      }}
    >
      <Tab.Screen name="Agenda" component={AgendaScreen}
        options={{ tabBarIcon: ({ color }) => <Text style={{ color }}>📅</Text> }} />
      <Tab.Screen name="NovoAgendamento" component={NovoAgendamentoScreen}
        options={{ tabBarLabel: 'Novo', tabBarIcon: ({ color }) => <Text style={{ color }}>➕</Text> }} />
      <Tab.Screen name="Clientes" component={ClientesScreen}
        options={{ tabBarIcon: ({ color }) => <Text style={{ color }}>👥</Text> }} />
    </Tab.Navigator>
  );
}

function AuthenticatedApp() {
  const { isBlocked, loading } = useSubscription();
  if (loading) return null;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isBlocked ? (
        <Stack.Screen name="Paywall" component={PaywallScreen} />
      ) : (
        <Stack.Screen name="App" component={AppTabs} />
      )}
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { user, loading } = useAuth();
  if (loading) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <Stack.Screen name="Authenticated" component={AuthenticatedApp} />
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
```

---

## Task 13: Mobile components

**Files:**
- Create: `mobile/src/components/AgendaBloco.js`
- Create: `mobile/src/components/SlotList.js`
- Create: `mobile/src/components/ClienteBusca.js`
- Create: `mobile/src/components/PixQRCode.js`

- [ ] **Step 1: Create mobile/src/components/AgendaBloco.js**

```js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { formatTime } from '../utils/dateHelpers';

const STATUS_COLOR = {
  AGENDADO: colors.statusAgendado,
  CONFIRMADO: colors.statusConfirmado,
  CANCELADO: colors.statusCancelado,
  CONCLUIDO: colors.statusConcluido,
};

export default function AgendaBloco({ agendamento, isAdmin, onPress }) {
  const cor = STATUS_COLOR[agendamento.status] || colors.statusAgendado;
  const altura = Math.max(64, ((agendamento.duracao_min || 30) / 30) * 64);

  return (
    <TouchableOpacity onPress={() => onPress && onPress(agendamento)} activeOpacity={0.8}>
      <View style={[styles.bloco, { borderLeftColor: cor, minHeight: altura }]}>
        <Text style={styles.horario}>{formatTime(agendamento.inicio)} — {formatTime(agendamento.fim)}</Text>
        <Text style={styles.cliente}>{agendamento.cliente}</Text>
        <Text style={styles.servico}>{agendamento.servico}</Text>
        {isAdmin && <Text style={styles.barbeiro}>{agendamento.barbeiro}</Text>}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  bloco: {
    backgroundColor: colors.white, borderLeftWidth: 4, borderRadius: 6,
    padding: 12, marginVertical: 4, marginHorizontal: 16,
    elevation: 1, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4,
  },
  horario: { fontSize: 16, fontWeight: 'bold', color: colors.text },
  cliente: { fontSize: 14, color: colors.text, marginTop: 2 },
  servico: { fontSize: 13, color: colors.textMuted, marginTop: 1 },
  barbeiro: { fontSize: 12, color: colors.primary, marginTop: 2 },
});
```

- [ ] **Step 2: Create mobile/src/components/SlotList.js**

```js
import React from 'react';
import { FlatList, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { formatTime } from '../utils/dateHelpers';

export default function SlotList({ slots, selected, onSelect }) {
  return (
    <FlatList
      data={slots}
      keyExtractor={(item) => item.inicio}
      numColumns={3}
      renderItem={({ item }) => {
        const sel = selected === item.inicio;
        return (
          <TouchableOpacity
            style={[styles.slot, sel && styles.slotSel]}
            onPress={() => onSelect(item.inicio)}
          >
            <Text style={[styles.txt, sel && styles.txtSel]}>{formatTime(item.inicio)}</Text>
          </TouchableOpacity>
        );
      }}
      ListEmptyComponent={<Text style={styles.vazio}>Nenhum horário disponível</Text>}
    />
  );
}

const styles = StyleSheet.create({
  slot: {
    flex: 1, margin: 4, padding: 12, borderRadius: 6,
    backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, alignItems: 'center',
  },
  slotSel: { backgroundColor: colors.primary, borderColor: colors.primary },
  txt: { fontSize: 14, color: colors.text },
  txtSel: { color: colors.white, fontWeight: 'bold' },
  vazio: { color: colors.textMuted, textAlign: 'center', padding: 20 },
});
```

- [ ] **Step 3: Create mobile/src/components/ClienteBusca.js**

```js
import React, { useState } from 'react';
import { View, TextInput, FlatList, TouchableOpacity, Text, StyleSheet, Modal } from 'react-native';
import { colors } from '../theme/colors';
import { getClientes, createCliente } from '../services/clienteService';

export default function ClienteBusca({ onSelect }) {
  const [busca, setBusca] = useState('');
  const [resultados, setResultados] = useState([]);
  const [showNovo, setShowNovo] = useState(false);
  const [nome, setNome] = useState('');
  const [tel, setTel] = useState('');

  async function pesquisar(t) {
    setBusca(t);
    if (t.length < 2) { setResultados([]); return; }
    setResultados(await getClientes(t));
  }

  async function criar() {
    if (!nome.trim()) return;
    const c = await createCliente({ nome, telefone: tel });
    setShowNovo(false); setNome(''); setTel('');
    onSelect(c);
  }

  return (
    <View>
      <TextInput style={styles.input} placeholder="Buscar cliente..." value={busca}
        onChangeText={pesquisar} placeholderTextColor={colors.textMuted} />
      <FlatList data={resultados} keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.item} onPress={() => onSelect(item)}>
            <Text style={styles.nome}>{item.nome}</Text>
            {item.telefone && <Text style={styles.tel}>{item.telefone}</Text>}
          </TouchableOpacity>
        )} />
      <TouchableOpacity style={styles.btnNovo} onPress={() => setShowNovo(true)}>
        <Text style={styles.btnNovoTxt}>+ Novo cliente</Text>
      </TouchableOpacity>

      <Modal visible={showNovo} transparent animationType="slide">
        <View style={styles.modal}>
          <Text style={styles.modalTitle}>Novo Cliente</Text>
          <TextInput style={styles.input} placeholder="Nome *" value={nome}
            onChangeText={setNome} placeholderTextColor={colors.textMuted} />
          <TextInput style={styles.input} placeholder="Telefone" value={tel}
            onChangeText={setTel} keyboardType="phone-pad" placeholderTextColor={colors.textMuted} />
          <TouchableOpacity style={styles.btnConfirmar} onPress={criar}>
            <Text style={styles.btnConfirmarTxt}>Salvar</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowNovo(false)}>
            <Text style={styles.btnCancelar}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  input: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: 12, fontSize: 15, marginBottom: 8, color: colors.text },
  item: { padding: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  nome: { fontSize: 15, color: colors.text },
  tel: { fontSize: 13, color: colors.textMuted },
  btnNovo: { padding: 12, alignItems: 'center' },
  btnNovoTxt: { color: colors.primary, fontSize: 15, fontWeight: 'bold' },
  modal: { margin: 24, marginTop: 'auto', backgroundColor: colors.background, borderRadius: 16, padding: 24, elevation: 10 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16, color: colors.text },
  btnConfirmar: { backgroundColor: colors.primary, borderRadius: 8, padding: 14, alignItems: 'center', marginBottom: 8 },
  btnConfirmarTxt: { color: colors.white, fontSize: 16, fontWeight: 'bold' },
  btnCancelar: { color: colors.textMuted, textAlign: 'center', padding: 8 },
});
```

- [ ] **Step 4: Create mobile/src/components/PixQRCode.js**

```js
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, TextInput, Alert } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { colors } from '../theme/colors';

export default function PixQRCode({ emv, chargeId }) {
  async function copiar() {
    await Clipboard.setStringAsync(emv);
    Alert.alert('Copiado!', 'Código PIX copiado para a área de transferência.');
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Pix Copia e Cola</Text>
      <View style={styles.codigoBox}>
        <Text style={styles.codigo} numberOfLines={3} selectable>{emv}</Text>
      </View>
      <TouchableOpacity style={styles.btn} onPress={copiar}>
        <Text style={styles.btnTxt}>Copiar código PIX</Text>
      </TouchableOpacity>
      <Text style={styles.info}>Abra o app do seu banco e cole o código para pagar</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  label: { fontSize: 15, fontWeight: 'bold', color: colors.text, marginBottom: 8 },
  codigoBox: { backgroundColor: colors.white, borderRadius: 8, padding: 12, borderWidth: 1, borderColor: colors.border, marginBottom: 12 },
  codigo: { fontSize: 11, color: colors.textMuted, fontFamily: 'monospace' },
  btn: { backgroundColor: colors.primary, borderRadius: 8, padding: 14, alignItems: 'center', marginBottom: 8 },
  btnTxt: { color: colors.white, fontSize: 15, fontWeight: 'bold' },
  info: { fontSize: 12, color: colors.textMuted, textAlign: 'center' },
});
```

Note: `expo-clipboard` must be added to `mobile/package.json` dependencies: `"expo-clipboard": "~5.0.1"`. Add it to `mobile/package.json` and run `npm install` again.

---

## Task 14: LoginScreen + PaywallScreen

**Files:**
- Create: `mobile/src/screens/LoginScreen.js`
- Create: `mobile/src/screens/PaywallScreen.js`

- [ ] **Step 1: Create mobile/src/screens/LoginScreen.js**

```js
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { colors } from '../theme/colors';

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email || !senha) { setErro('Preencha email e senha'); return; }
    setErro(''); setLoading(true);
    try { await login(email, senha); }
    catch { setErro('Email ou senha inválidos'); }
    finally { setLoading(false); }
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Text style={styles.titulo}>Barbearia</Text>
      <Text style={styles.sub}>Acesso restrito à equipe</Text>
      <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail}
        autoCapitalize="none" keyboardType="email-address" placeholderTextColor={colors.textMuted} />
      <TextInput style={styles.input} placeholder="Senha" value={senha} onChangeText={setSenha}
        secureTextEntry placeholderTextColor={colors.textMuted} />
      {erro ? <Text style={styles.erro}>{erro}</Text> : null}
      <TouchableOpacity style={styles.btn} onPress={handleLogin} disabled={loading}>
        {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.btnTxt}>Entrar</Text>}
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 32, justifyContent: 'center' },
  titulo: { fontSize: 32, fontWeight: 'bold', color: colors.primary, marginBottom: 4 },
  sub: { fontSize: 14, color: colors.textMuted, marginBottom: 40 },
  input: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 14, fontSize: 16, marginBottom: 12, color: colors.text },
  erro: { color: colors.danger, marginBottom: 12, fontSize: 14 },
  btn: { backgroundColor: colors.primary, borderRadius: 10, padding: 16, alignItems: 'center', marginTop: 8 },
  btnTxt: { color: colors.white, fontSize: 16, fontWeight: 'bold' },
});
```

- [ ] **Step 2: Create mobile/src/screens/PaywallScreen.js**

```js
import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  TextInput, ActivityIndicator, Alert,
} from 'react-native';
import { useSubscription } from '../hooks/useSubscription';
import { startPayment } from '../services/subscriptionService';
import PixQRCode from '../components/PixQRCode';
import { useAuth } from '../hooks/useAuth';
import { colors } from '../theme/colors';

const METHODS = [
  { key: 'pix', label: 'PIX', icon: '⚡' },
  { key: 'creditcard', label: 'Cartão', icon: '💳' },
  { key: 'boleto', label: 'Boleto', icon: '📄' },
];

export default function PaywallScreen() {
  const { subscription, refresh } = useSubscription(true);
  const { logout } = useAuth();
  const [method, setMethod] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pixResult, setPixResult] = useState(null);

  // Cartão fields
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardExp, setCardExp] = useState('');

  // Customer fields (required for card/boleto)
  const [custName, setCustName] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custDoc, setCustDoc] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custStreet, setCustStreet] = useState('');
  const [custNumber, setCustNumber] = useState('');
  const [custNeigh, setCustNeigh] = useState('');
  const [custCity, setCustCity] = useState('');
  const [custState, setCustState] = useState('');
  const [custZip, setCustZip] = useState('');

  async function pagar() {
    setLoading(true);
    try {
      let payload = { method };

      if (method === 'creditcard' || method === 'boleto') {
        if (!custName || !custEmail || !custDoc) {
          Alert.alert('Atenção', 'Nome, email e CPF são obrigatórios');
          setLoading(false);
          return;
        }
        payload.customer = {
          name: custName, email: custEmail, documentNumber: custDoc,
          phone: custPhone,
          address: {
            type: 'BILLING', street: custStreet, number: custNumber,
            neighborhood: custNeigh, city: custCity, state: custState,
            zipCode: custZip, country: 'BR',
          },
        };
      }

      if (method === 'creditcard') {
        if (!cardNumber || !cardName || !cardCvv || !cardExp) {
          Alert.alert('Atenção', 'Preencha todos os dados do cartão');
          setLoading(false);
          return;
        }
        payload.card = { number: cardNumber, name: cardName, cvv: cardCvv, expiration: cardExp };
      }

      const result = await startPayment(payload);

      if (method === 'pix') {
        setPixResult(result);
      } else {
        Alert.alert('Pagamento enviado', 'Aguardando confirmação do pagamento.');
      }
    } catch (err) {
      const msg = err.response?.data?.erro || err.response?.data?.detalhe?.error?.message || 'Erro ao processar pagamento';
      Alert.alert('Erro', msg);
    } finally {
      setLoading(false);
    }
  }

  const diasRestantes = subscription?.diasRestantes || 0;
  const isExpired = subscription?.expirado;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.titulo}>Assine para continuar</Text>
        {!isExpired && diasRestantes > 0 && (
          <Text style={styles.trial}>⏳ {diasRestantes} dias restantes de trial</Text>
        )}
        {isExpired && (
          <Text style={styles.expirado}>Seu período gratuito expirou</Text>
        )}
        <Text style={styles.preco}>R$ 29,90/mês</Text>
      </View>

      {/* Seleção de método */}
      {!pixResult && (
        <>
          <Text style={styles.label}>Escolha como pagar</Text>
          <View style={styles.methods}>
            {METHODS.map((m) => (
              <TouchableOpacity
                key={m.key}
                style={[styles.method, method === m.key && styles.methodSel]}
                onPress={() => setMethod(m.key)}
              >
                <Text style={styles.methodIcon}>{m.icon}</Text>
                <Text style={[styles.methodLabel, method === m.key && styles.methodLabelSel]}>{m.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Campos cartão/boleto */}
          {(method === 'creditcard' || method === 'boleto') && (
            <View>
              <Text style={styles.sectionLabel}>Dados do titular</Text>
              <TextInput style={styles.input} placeholder="Nome completo" value={custName} onChangeText={setCustName} placeholderTextColor={colors.textMuted} />
              <TextInput style={styles.input} placeholder="Email" value={custEmail} onChangeText={setCustEmail} keyboardType="email-address" autoCapitalize="none" placeholderTextColor={colors.textMuted} />
              <TextInput style={styles.input} placeholder="CPF (somente números)" value={custDoc} onChangeText={setCustDoc} keyboardType="numeric" placeholderTextColor={colors.textMuted} />
              <TextInput style={styles.input} placeholder="Telefone (DDD + número)" value={custPhone} onChangeText={setCustPhone} keyboardType="phone-pad" placeholderTextColor={colors.textMuted} />
              <Text style={styles.sectionLabel}>Endereço de cobrança</Text>
              <TextInput style={styles.input} placeholder="Rua" value={custStreet} onChangeText={setCustStreet} placeholderTextColor={colors.textMuted} />
              <TextInput style={styles.input} placeholder="Número" value={custNumber} onChangeText={setCustNumber} placeholderTextColor={colors.textMuted} />
              <TextInput style={styles.input} placeholder="Bairro" value={custNeigh} onChangeText={setCustNeigh} placeholderTextColor={colors.textMuted} />
              <TextInput style={styles.input} placeholder="Cidade" value={custCity} onChangeText={setCustCity} placeholderTextColor={colors.textMuted} />
              <TextInput style={styles.input} placeholder="Estado (ex: SP)" value={custState} onChangeText={setCustState} autoCapitalize="characters" placeholderTextColor={colors.textMuted} />
              <TextInput style={styles.input} placeholder="CEP (somente números)" value={custZip} onChangeText={setCustZip} keyboardType="numeric" placeholderTextColor={colors.textMuted} />
            </View>
          )}

          {method === 'creditcard' && (
            <View>
              <Text style={styles.sectionLabel}>Dados do cartão</Text>
              <TextInput style={styles.input} placeholder="Número do cartão" value={cardNumber} onChangeText={setCardNumber} keyboardType="numeric" placeholderTextColor={colors.textMuted} />
              <TextInput style={styles.input} placeholder="Nome no cartão" value={cardName} onChangeText={setCardName} autoCapitalize="characters" placeholderTextColor={colors.textMuted} />
              <View style={styles.row}>
                <TextInput style={[styles.input, styles.half]} placeholder="Validade (MM/AAAA)" value={cardExp} onChangeText={setCardExp} placeholderTextColor={colors.textMuted} />
                <TextInput style={[styles.input, styles.half]} placeholder="CVV" value={cardCvv} onChangeText={setCardCvv} keyboardType="numeric" secureTextEntry placeholderTextColor={colors.textMuted} />
              </View>
            </View>
          )}

          {method && (
            <TouchableOpacity style={styles.btnPagar} onPress={pagar} disabled={loading}>
              {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.btnPagarTxt}>Pagar R$ 29,90</Text>}
            </TouchableOpacity>
          )}
        </>
      )}

      {/* PIX result */}
      {pixResult && (
        <View>
          <PixQRCode emv={pixResult.emv} chargeId={pixResult.chargeId} />
          <Text style={styles.polling}>Aguardando confirmação do pagamento...</Text>
          <TouchableOpacity style={styles.btnRefresh} onPress={refresh}>
            <Text style={styles.btnRefreshTxt}>Verificar pagamento</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Sair */}
      <TouchableOpacity onPress={logout} style={styles.btnSair}>
        <Text style={styles.btnSairTxt}>Sair</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, paddingTop: 64 },
  header: { marginBottom: 32, alignItems: 'center' },
  titulo: { fontSize: 24, fontWeight: 'bold', color: colors.text, marginBottom: 8 },
  trial: { fontSize: 14, color: colors.warning, marginBottom: 4 },
  expirado: { fontSize: 14, color: colors.danger, marginBottom: 4 },
  preco: { fontSize: 28, fontWeight: 'bold', color: colors.primary },
  label: { fontSize: 15, fontWeight: 'bold', color: colors.text, marginBottom: 12 },
  methods: { flexDirection: 'row', gap: 8, marginBottom: 24 },
  method: { flex: 1, borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 16, alignItems: 'center', backgroundColor: colors.white },
  methodSel: { borderColor: colors.primary, backgroundColor: '#EAF4EF' },
  methodIcon: { fontSize: 24, marginBottom: 4 },
  methodLabel: { fontSize: 13, color: colors.textMuted },
  methodLabelSel: { color: colors.primary, fontWeight: 'bold' },
  sectionLabel: { fontSize: 14, fontWeight: 'bold', color: colors.text, marginTop: 16, marginBottom: 8 },
  input: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: 12, fontSize: 15, marginBottom: 8, color: colors.text },
  row: { flexDirection: 'row', gap: 8 },
  half: { flex: 1 },
  btnPagar: { backgroundColor: colors.primary, borderRadius: 10, padding: 16, alignItems: 'center', marginTop: 24 },
  btnPagarTxt: { color: colors.white, fontSize: 16, fontWeight: 'bold' },
  polling: { textAlign: 'center', color: colors.textMuted, marginTop: 16, fontSize: 14 },
  btnRefresh: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.primary, borderRadius: 8, padding: 12, alignItems: 'center', marginTop: 8 },
  btnRefreshTxt: { color: colors.primary, fontWeight: 'bold' },
  btnSair: { marginTop: 32, alignItems: 'center' },
  btnSairTxt: { color: colors.textMuted, fontSize: 14 },
});
```

---

## Task 15: AgendaScreen + NovoAgendamentoScreen + ClientesScreen

**Files:**
- Create: `mobile/src/screens/AgendaScreen.js`
- Create: `mobile/src/screens/NovoAgendamentoScreen.js`
- Create: `mobile/src/screens/ClientesScreen.js`

- [ ] **Step 1: Create mobile/src/screens/AgendaScreen.js**

```js
import React, { useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../hooks/useAuth';
import { useAgenda } from '../hooks/useAgenda';
import { useSubscription } from '../hooks/useSubscription';
import AgendaBloco from '../components/AgendaBloco';
import { colors } from '../theme/colors';
import { formatDate, addDays, toDateParam } from '../utils/dateHelpers';
import { updateAgendamento } from '../services/agendamentoService';

export default function AgendaScreen() {
  const { user } = useAuth();
  const { agendamentos, loading, selectedDate, refresh, changeDate } = useAgenda();
  const { subscription } = useSubscription();
  const navigation = useNavigation();

  useEffect(() => { refresh(); }, []);

  const diasRestantes = subscription?.diasRestantes || 0;
  const showTrialBanner = subscription?.status === 'trial' && diasRestantes <= 7 && !subscription?.expirado;

  return (
    <View style={styles.container}>
      {showTrialBanner && (
        <View style={styles.banner}>
          <Text style={styles.bannerTxt}>⏳ Trial expira em {diasRestantes} dia(s) — Assine para continuar</Text>
        </View>
      )}

      <View style={styles.header}>
        <TouchableOpacity onPress={() => changeDate(addDays(selectedDate, -1))} style={styles.seta}>
          <Text style={styles.setaTxt}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.data}>{formatDate(toDateParam(selectedDate) + 'T12:00:00')}</Text>
        <TouchableOpacity onPress={() => changeDate(addDays(selectedDate, 1))} style={styles.seta}>
          <Text style={styles.setaTxt}>›</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
      ) : (
        <FlatList
          data={agendamentos}
          keyExtractor={(item) => item.id}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={() => refresh()} />}
          renderItem={({ item }) => (
            <AgendaBloco
              agendamento={item}
              isAdmin={user?.perfil === 'ADMIN'}
              onPress={async (ag) => {
                if (ag.status === 'AGENDADO') {
                  await updateAgendamento(ag.id, { status: 'CONFIRMADO' });
                  refresh();
                }
              }}
            />
          )}
          ListEmptyComponent={<Text style={styles.vazio}>Nenhum agendamento neste dia</Text>}
          contentContainerStyle={{ paddingVertical: 8 }}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('NovoAgendamento')}>
        <Text style={styles.fabTxt}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  banner: { backgroundColor: colors.warning, padding: 10, alignItems: 'center' },
  bannerTxt: { color: colors.white, fontSize: 13, fontWeight: 'bold' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 56, paddingBottom: 12, backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.border },
  seta: { padding: 8 },
  setaTxt: { fontSize: 28, color: colors.primary },
  data: { fontSize: 18, fontWeight: 'bold', color: colors.text },
  vazio: { textAlign: 'center', marginTop: 60, color: colors.textMuted, fontSize: 15 },
  fab: { position: 'absolute', bottom: 24, right: 24, backgroundColor: colors.primary, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', elevation: 6 },
  fabTxt: { color: colors.white, fontSize: 28, lineHeight: 32 },
});
```

- [ ] **Step 2: Create mobile/src/screens/NovoAgendamentoScreen.js**

```js
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../hooks/useAuth';
import ClienteBusca from '../components/ClienteBusca';
import SlotList from '../components/SlotList';
import { getServicos } from '../services/servicoService';
import { getBarbeiros } from '../services/barbeiroService';
import { getSlots } from '../services/agendaService';
import { createAgendamento } from '../services/agendamentoService';
import { colors } from '../theme/colors';
import { toDateParam, addDays, formatDate } from '../utils/dateHelpers';

const PASSOS = ['Cliente', 'Serviço', 'Barbeiro', 'Horário'];

export default function NovoAgendamentoScreen() {
  const { user } = useAuth();
  const navigation = useNavigation();
  const [passo, setPasso] = useState(0);
  const [cliente, setCliente] = useState(null);
  const [servico, setServico] = useState(null);
  const [barbeiro, setBarbeiro] = useState(null);
  const [data, setData] = useState(new Date());
  const [slot, setSlot] = useState(null);
  const [servicos, setServicos] = useState([]);
  const [barbeiros, setBarbeiros] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getServicos().then(setServicos);
    if (user.perfil === 'ADMIN') getBarbeiros().then(setBarbeiros);
    else setBarbeiro({ id: user.id, nome: user.nome });
  }, []);

  useEffect(() => {
    if (passo === 3 && servico && barbeiro) carregarSlots();
  }, [passo, data]);

  async function carregarSlots() {
    setLoading(true);
    try { setSlots(await getSlots(toDateParam(data), barbeiro.id, servico.id)); }
    finally { setLoading(false); }
  }

  async function confirmar() {
    if (!cliente || !servico || !barbeiro || !slot) return;
    setLoading(true);
    try {
      await createAgendamento({ cliente_id: cliente.id, barbeiro_id: barbeiro.id, servico_id: servico.id, inicio: slot });
      navigation.navigate('Agenda');
    } catch (err) {
      Alert.alert('Erro', err.response?.data?.erro || 'Não foi possível criar o agendamento');
    } finally { setLoading(false); }
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.titulo}>Novo Agendamento</Text>
        <View style={styles.passos}>
          {PASSOS.map((p, i) => (
            <View key={p} style={[styles.passo, i === passo && styles.passoAtivo]}>
              <Text style={[styles.passoTxt, i === passo && styles.passoTxtAtivo]}>{p}</Text>
            </View>
          ))}
        </View>
      </View>

      <ScrollView style={styles.corpo}>
        {passo === 0 && <View><Text style={styles.label}>Selecione o cliente</Text><ClienteBusca onSelect={(c) => { setCliente(c); setPasso(1); }} /></View>}

        {passo === 1 && (
          <View>
            <Text style={styles.label}>Selecione o serviço</Text>
            {servicos.map((s) => (
              <TouchableOpacity key={s.id} style={[styles.opcao, servico?.id === s.id && styles.opcaoSel]} onPress={() => { setServico(s); setPasso(user.perfil === 'ADMIN' ? 2 : 3); }}>
                <Text style={styles.opcaoNome}>{s.nome}</Text>
                <Text style={styles.opcaoDet}>{s.duracao_min}min · R$ {Number(s.preco).toFixed(2)}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {passo === 2 && user.perfil === 'ADMIN' && (
          <View>
            <Text style={styles.label}>Selecione o barbeiro</Text>
            {barbeiros.map((b) => (
              <TouchableOpacity key={b.id} style={[styles.opcao, barbeiro?.id === b.id && styles.opcaoSel]} onPress={() => { setBarbeiro(b); setPasso(3); }}>
                <Text style={styles.opcaoNome}>{b.nome}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {passo === 3 && (
          <View>
            <Text style={styles.label}>Selecione o dia</Text>
            <View style={styles.navData}>
              <TouchableOpacity onPress={() => setData(addDays(data, -1))}><Text style={styles.setaTxt}>‹</Text></TouchableOpacity>
              <Text style={styles.dataTxt}>{formatDate(toDateParam(data) + 'T12:00:00')}</Text>
              <TouchableOpacity onPress={() => { setData(addDays(data, 1)); }}><Text style={styles.setaTxt}>›</Text></TouchableOpacity>
            </View>
            <Text style={styles.label}>Horários disponíveis</Text>
            {loading ? <ActivityIndicator color={colors.primary} /> : <SlotList slots={slots} selected={slot} onSelect={setSlot} />}
          </View>
        )}
      </ScrollView>

      <View style={styles.rodape}>
        {passo > 0 && <TouchableOpacity style={styles.btnVoltar} onPress={() => setPasso(passo - 1)}><Text style={styles.btnVoltarTxt}>Voltar</Text></TouchableOpacity>}
        {passo === 3 && slot && (
          <TouchableOpacity style={styles.btnConfirmar} onPress={confirmar} disabled={loading}>
            {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.btnConfirmarTxt}>Confirmar</Text>}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingTop: 56, paddingHorizontal: 16, paddingBottom: 12, backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.border },
  titulo: { fontSize: 20, fontWeight: 'bold', color: colors.text, marginBottom: 12 },
  passos: { flexDirection: 'row', gap: 8 },
  passo: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, backgroundColor: colors.border },
  passoAtivo: { backgroundColor: colors.primary },
  passoTxt: { fontSize: 12, color: colors.textMuted },
  passoTxtAtivo: { color: colors.white, fontWeight: 'bold' },
  corpo: { flex: 1, padding: 16 },
  label: { fontSize: 15, fontWeight: 'bold', color: colors.text, marginBottom: 12, marginTop: 8 },
  opcao: { backgroundColor: colors.white, borderRadius: 8, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: colors.border },
  opcaoSel: { borderColor: colors.primary, backgroundColor: '#EAF4EF' },
  opcaoNome: { fontSize: 15, color: colors.text },
  opcaoDet: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  navData: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 16, gap: 24 },
  setaTxt: { fontSize: 28, color: colors.primary },
  dataTxt: { fontSize: 16, fontWeight: 'bold', color: colors.text },
  rodape: { flexDirection: 'row', padding: 16, gap: 12, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.border },
  btnVoltar: { flex: 1, borderRadius: 10, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
  btnVoltarTxt: { color: colors.text, fontSize: 16 },
  btnConfirmar: { flex: 2, backgroundColor: colors.primary, borderRadius: 10, padding: 14, alignItems: 'center' },
  btnConfirmarTxt: { color: colors.white, fontSize: 16, fontWeight: 'bold' },
});
```

- [ ] **Step 3: Create mobile/src/screens/ClientesScreen.js**

```js
import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, Modal, ActivityIndicator } from 'react-native';
import { colors } from '../theme/colors';
import { getClientes, getHistorico } from '../services/clienteService';
import { formatTime, formatDate } from '../utils/dateHelpers';

export default function ClientesScreen() {
  const [clientes, setClientes] = useState([]);
  const [busca, setBusca] = useState('');
  const [loading, setLoading] = useState(false);
  const [selecionado, setSelecionado] = useState(null);
  const [historico, setHistorico] = useState([]);

  useEffect(() => { carregar(''); }, []);

  async function carregar(texto) {
    setBusca(texto); setLoading(true);
    try { setClientes(await getClientes(texto || undefined)); }
    finally { setLoading(false); }
  }

  async function abrirHistorico(c) {
    setSelecionado(c);
    setHistorico(await getHistorico(c.id));
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.titulo}>Clientes</Text>
        <TextInput style={styles.input} placeholder="Buscar por nome..." value={busca}
          onChangeText={carregar} placeholderTextColor={colors.textMuted} />
      </View>

      {loading ? <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} /> : (
        <FlatList data={clientes} keyExtractor={(i) => i.id}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.item} onPress={() => abrirHistorico(item)}>
              <Text style={styles.nome}>{item.nome}</Text>
              {item.telefone && <Text style={styles.tel}>{item.telefone}</Text>}
            </TouchableOpacity>
          )}
          ListEmptyComponent={<Text style={styles.vazio}>Nenhum cliente</Text>} />
      )}

      <Modal visible={!!selecionado} animationType="slide" transparent>
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitulo}>{selecionado?.nome}</Text>
            <Text style={styles.modalSub}>Histórico de agendamentos</Text>
            <FlatList data={historico} keyExtractor={(i) => i.id}
              renderItem={({ item }) => (
                <View style={styles.histItem}>
                  <Text style={styles.histData}>{formatDate(item.inicio)}</Text>
                  <Text style={styles.histHora}>{formatTime(item.inicio)} — {item.servico}</Text>
                  <Text style={styles.histStatus}>{item.status}</Text>
                </View>
              )}
              ListEmptyComponent={<Text style={styles.vazio}>Sem agendamentos</Text>} />
            <TouchableOpacity style={styles.btnFechar} onPress={() => setSelecionado(null)}>
              <Text style={styles.btnFecharTxt}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingTop: 56, paddingHorizontal: 16, paddingBottom: 12, backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.border },
  titulo: { fontSize: 20, fontWeight: 'bold', color: colors.text, marginBottom: 12 },
  input: { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: 10, fontSize: 15, color: colors.text },
  item: { padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.white },
  nome: { fontSize: 16, color: colors.text },
  tel: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  vazio: { textAlign: 'center', marginTop: 40, color: colors.textMuted },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modal: { backgroundColor: colors.background, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, maxHeight: '70%' },
  modalTitulo: { fontSize: 20, fontWeight: 'bold', color: colors.text },
  modalSub: { fontSize: 14, color: colors.textMuted, marginBottom: 16 },
  histItem: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  histData: { fontSize: 13, color: colors.textMuted },
  histHora: { fontSize: 15, color: colors.text },
  histStatus: { fontSize: 12, color: colors.primary, marginTop: 2 },
  btnFechar: { backgroundColor: colors.primary, borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 16 },
  btnFecharTxt: { color: colors.white, fontSize: 16, fontWeight: 'bold' },
});
```

---

## Task 16: Final verification

- [ ] **Step 1: Verify backend starts**

```bash
cd /home/fabricio/git/app-in-barber/backend && node src/server.js
```

Expected: `Backend rodando na porta 3000`

- [ ] **Step 2: Verify all backend files exist**

```bash
find /home/fabricio/git/app-in-barber/backend/src -name "*.js" | sort
```

Expected: all files from the File Map section present.

- [ ] **Step 3: Verify all mobile files exist**

```bash
find /home/fabricio/git/app-in-barber/mobile/src -name "*.js" | sort
```

Expected: all files from the File Map section present.

- [ ] **Step 4: Verify no commits were made**

```bash
cd /home/fabricio/git/app-in-barber && git status 2>/dev/null || echo "Not a git repo — OK"
```

Expected: either untracked files listed (no commits) or "Not a git repo — OK".
