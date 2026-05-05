# Sistema de Barbearia SaaS — MVP Design Spec (v2)

**Data:** 2026-05-01  
**Status:** Aprovado pelo usuário  
**Abordagem:** Monorepo simples (backend/ + mobile/)

---

## 1. Visão Geral

Sistema interno de gestão de agenda para barbearias com modelo SaaS de assinatura. Apenas admin e barbeiros fazem login — clientes não têm conta. O foco é a agenda visual (um barbeiro deve entender o dia em 3 segundos) e a monetização via trial de 30 dias + pagamento obrigatório pelo gateway Validapay.

**Fora do escopo do MVP:** WhatsApp automático, fidelidade, app do cliente.

---

## 2. Estrutura do Repositório

```
app-in-barber/
  backend/
    src/
      modules/
        auth/
        barber/
        schedule/
        subscription/
        payments/
      middlewares/
      utils/
      server.js
    package.json
    .env.example

  mobile/
    src/
      screens/
      components/
      services/
      hooks/
      store/
      utils/
      theme/
    package.json
    app.json
```

---

## 3. Stack

### Backend
- Node.js + Express.js (JavaScript)
- Supabase JS client (Auth)
- `pg` para queries SQL diretas (pool)
- `jsonwebtoken` para validação de JWT
- `express-rate-limit` — 60 req/min por IP
- `axios` para chamadas à API Validapay

### Mobile
- React Native + Expo
- React Navigation (Stack + Tab)
- Axios para REST
- `date-fns` para formatação de datas
- `@react-native-async-storage/async-storage` para token JWT

### Banco
- Supabase hosted PostgreSQL
- Auth: email + senha via Supabase Auth
- RLS desativado — autorização no backend

---

## 4. Banco de Dados

### Schema

```sql
-- Barbearias
CREATE TABLE barbearias (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome       TEXT NOT NULL,
  cidade     TEXT,
  telefone   TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Usuários (vinculados ao Supabase Auth)
CREATE TABLE usuarios (
  id           UUID PRIMARY KEY,
  barbearia_id UUID NOT NULL REFERENCES barbearias(id),
  nome         TEXT NOT NULL,
  perfil       TEXT NOT NULL CHECK (perfil IN ('ADMIN', 'BARBEIRO')),
  ativo        BOOLEAN DEFAULT TRUE
);

-- Serviços
CREATE TABLE servicos (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  barbearia_id UUID NOT NULL REFERENCES barbearias(id),
  nome         TEXT NOT NULL,
  duracao_min  INTEGER NOT NULL,
  preco        NUMERIC(10,2) NOT NULL,
  ativo        BOOLEAN DEFAULT TRUE
);

-- Clientes (controle interno)
CREATE TABLE clientes (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  barbearia_id UUID NOT NULL REFERENCES barbearias(id),
  nome         TEXT NOT NULL,
  telefone     TEXT,
  observacao   TEXT
);

-- Horários de funcionamento
CREATE TABLE horarios_funcionamento (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  barbearia_id  UUID NOT NULL REFERENCES barbearias(id),
  dia_semana    INTEGER NOT NULL CHECK (dia_semana BETWEEN 0 AND 6),
  abertura      TIME,
  fechamento    TIME,
  almoco_inicio TIME,
  almoco_fim    TIME
);

-- Agendamentos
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

-- Assinaturas
CREATE TABLE subscriptions (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  barbearia_id          UUID NOT NULL REFERENCES barbearias(id) UNIQUE,
  status                TEXT NOT NULL DEFAULT 'trial'
                        CHECK (status IN ('trial','active','expired','blocked')),
  trial_start           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  trial_end             TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '30 days'),
  current_period_start  TIMESTAMPTZ,
  current_period_end    TIMESTAMPTZ,
  payment_method        TEXT CHECK (payment_method IN ('pix','creditcard','boleto')),
  validapay_charge_id   TEXT,
  created_at            TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX ON agendamentos(barbeiro_id, inicio, fim);
CREATE INDEX ON agendamentos(barbearia_id, inicio);
CREATE INDEX ON subscriptions(barbearia_id);
```

---

## 5. Pré-configuração Automática

Ao criar uma barbearia, o backend executa um seed em **uma única transaction**:

| O que | Dados |
|---|---|
| Barbeiro padrão | "Barbeiro Principal", perfil: BARBEIRO |
| Corte Masculino | 30min, R$ 30,00 |
| Barba | 20min, R$ 20,00 |
| Corte + Barba | 45min, R$ 45,00 |
| Sobrancelha | 10min, R$ 10,00 |
| Corte Infantil | 30min, R$ 25,00 |
| Seg–Sex | 08:00–18:00, almoço 12:00–13:00 |
| Sábado | 08:00–13:00, sem almoço |
| Domingo | fechado |
| Cliente teste | "Cliente Teste" |
| Subscription | status: trial, trial_end: NOW() + 30 dias |

---

## 6. Modelo de Assinatura

### Estados

| Status | Significado |
|---|---|
| `trial` | Dentro dos 30 dias gratuitos |
| `active` | Assinatura paga e válida |
| `expired` | Período pago expirou (aguarda renovação) |
| `blocked` | Trial expirou sem pagamento ou inadimplente |

### Regras de bloqueio

O middleware `checkSubscription` verifica, em toda requisição autenticada:

- Se `status = trial` e `NOW() <= trial_end` → libera tudo
- Se `status = active` e `NOW() <= current_period_end` → libera tudo
- Caso contrário → aplica bloqueio parcial:
  - **Bloqueia** (HTTP 402): criação de agendamentos, cadastro de clientes
  - **Libera**: visualização de agenda, histórico, endpoints de pagamento

### Transições automáticas

- Cron/consulta no middleware: se `status = trial` e `NOW() > trial_end` → atualiza para `blocked`
- Webhook Validapay `payment.success` → atualiza para `active`, define `current_period_start/end` (+ 30 dias)

---

## 7. API REST

Todos os endpoints (exceto `/auth/login` e `/webhooks/validapay`) exigem header `Authorization: Bearer <jwt>`.

O middleware de autenticação valida o JWT, busca o usuário em `usuarios`, injeta `req.user = { id, barbearia_id, perfil }`. Toda query usa `barbearia_id` de `req.user`.

### Módulo auth
```
POST /auth/login
  body: { email, senha }
  return: { token, usuario: { id, nome, perfil } }
```

### Módulo schedule (agenda)
```
GET  /agenda?data=YYYY-MM-DD
GET  /agenda/slots?data=&barbeiro_id=&servico_id=
POST /agendamentos                        [bloqueado se subscription blocked]
PATCH /agendamentos/:id
DELETE /agendamentos/:id
```

### Módulo barber
```
GET /barbeiros
GET /servicos
GET /clientes?busca=
POST /clientes                            [bloqueado se subscription blocked]
GET /clientes/:id/historico
GET /horarios
```

### Módulo subscription
```
GET  /subscription                        → status atual da assinatura
POST /subscription/pay                    → inicia cobrança (pix|creditcard|boleto)
  body: { method: 'pix'|'creditcard'|'boleto', card?: {...} }
  return: { chargeId, pix?: { emv }, boleto?: {} }
```

### Módulo payments (webhook)
```
POST /webhooks/validapay                  → sem auth, recebe eventos do Validapay
  body: { event, chargeId, amount, paymentMethod, paidAt, ... }
  → se event='payment.success': atualiza subscription para active
```

### Autorização por perfil
- ADMIN: acesso total
- BARBEIRO: `PATCH/DELETE /agendamentos/:id` apenas nos próprios

---

## 8. Integração Validapay

### Credenciais
```env
VALIDAPAY_CLIENT_ID=
VALIDAPAY_CLIENT_SECRET=
VALIDAPAY_BASE_URL=https://api.validapay.com.br
VALIDAPAY_OAUTH_URL=https://oauth2.validapay.com.br
VALIDAPAY_PRICE_ID=       # price pré-cadastrado no painel para plano mensal
```

### Autenticação OAuth2 (client_credentials)
```
POST https://oauth2.validapay.com.br/auth/token
Content-Type: application/x-www-form-urlencoded
body: grant_type=client_credentials&client_id=...&client_secret=...&scope=pix.cob/write pix.cob/read checkouts/write checkouts/read
→ { access_token, expires_in: 3600 }
```

O token é cacheado em memória e renovado quando expirar (expires_in - 60s).

### PIX
```
POST /v1/charges/pix
Authorization: Bearer <access_token>
body: { amount: 29.90 }
→ { chargeId, emv }   ← emv é o Pix Copia e Cola / QR Code
```

### Cartão de Crédito
```
POST /v1/charges
body: {
  paymentMethod: 'creditcard',
  customer: { name, email, documentNumber, phone, address: {...} },
  card: { number, cvv, name, expiration },
  items: [{ priceId: VALIDAPAY_PRICE_ID, quantity: 1 }]
}
→ { success, customerId, paymentId }
```

### Boleto
```
POST /v1/charges
body: {
  paymentMethod: 'boleto',
  customer: { name, email, documentNumber, phone, address: {...} },
  items: [{ priceId: VALIDAPAY_PRICE_ID, quantity: 1 }]
}
→ { success, customerId, paymentId }
  (campos de barcode/PDF não estão documentados — retornar resposta crua ao frontend)
```

### Webhook
```
POST /webhooks/validapay
body: { event, chargeId, amount, paymentMethod, paidAt, payer? }
→ se event = 'payment.success':
    UPDATE subscriptions
    SET status = 'active',
        current_period_start = paidAt,
        current_period_end = paidAt + 30 days,
        validapay_charge_id = chargeId
    WHERE validapay_charge_id = chargeId
→ responder sempre HTTP 200
```

**Nota:** A documentação Validapay não descreve HMAC/assinatura de webhook. Validar apenas que `chargeId` existe na tabela `subscriptions`.

---

## 9. Regras de Negócio da Agenda

Toda validação no `scheduleService`, nunca no controller.

### Criar / Reagendar
1. Verificar subscription ativa (middleware já faz isso)
2. Calcular `fim = inicio + duracao_min`
3. `inicio` não pode ser no passado
4. Verificar expediente do dia (`horarios_funcionamento`)
5. `inicio >= abertura` e `fim <= fechamento`
6. Se almoço: `fim <= almoco_inicio` OR `inicio >= almoco_fim`
7. Verificar conflito de barbeiro (agendamentos ativos sobrepostos)
8. Qualquer falha → HTTP 422 com mensagem descritiva

### Geração de slots
```
entrada: data, barbeiro_id, servico_id

1. buscar horario_funcionamento do dia_semana
2. se fechado → retorna []
3. gerar todos os slots de duracao_min em duracao_min
4. remover slots no almoço
5. remover slots no passado
6. remover slots com conflito de barbeiro
7. retornar [{ inicio, fim }]
```

---

## 10. Segurança

- JWT via Supabase Auth, validado com `jsonwebtoken` no backend
- `barbearia_id` sempre de `req.user`, nunca do body
- Middleware `checkSubscription` em todas as rotas protegidas (após auth)
- Rate limit: 60 req/min por IP
- Variáveis sensíveis apenas no `.env`
- Webhook Validapay: validar que `chargeId` existe na tabela antes de processar

---

## 11. Telas Mobile

### Navegação
```
Stack
  └── LoginScreen
  └── PaywallScreen          ← exibida quando subscription = blocked/expired
  └── AppTabs
        ├── AgendaScreen
        ├── NovoAgendamentoScreen
        └── ClientesScreen
```

### LoginScreen
- Email + senha + botão Entrar
- Erro inline

### PaywallScreen (nova)
- Exibida automaticamente quando subscription está `blocked` ou `expired`
- Mostra dias restantes se ainda em trial
- 3 opções de pagamento: PIX, Cartão, Boleto
- PIX: exibe QR Code (emv) + Pix Copia e Cola
- Cartão: formulário com number, name, cvv, expiration + campos de endereço obrigatórios
- Boleto: botão para gerar + exibe resposta crua
- Polling a cada 10s para verificar se pagamento foi confirmado (GET /subscription)
- Após confirmação → redireciona para AgendaScreen

### AgendaScreen
- Header: data + setas `<` `>`
- Lista vertical estilo agenda de papel
- Cada bloco: horário bold, cliente, serviço, barbeiro (admin), cor por status
- Altura proporcional à duração do serviço
- Pull-to-refresh
- FAB `+` → NovoAgendamentoScreen
- Banner de aviso quando trial expira em ≤ 7 dias

### NovoAgendamentoScreen
- Passo 1: cliente (busca ou cria)
- Passo 2: serviço
- Passo 3: barbeiro (admin escolhe, barbeiro fixo)
- Passo 4: data + slot disponível
- Confirmar → volta à agenda

### ClientesScreen
- Lista + busca
- Tap → histórico em modal

---

## 12. Design System

| Token | Valor |
|---|---|
| Fundo | `#F5F4F0` |
| Texto | `#1A1A1A` |
| Primário | `#2D6A4F` |
| Agendado | `#F4A261` |
| Confirmado | `#2D6A4F` |
| Cancelado | `#9E9E9E` |
| Concluído | `#607D8B` |
| Branco | `#FFFFFF` |
| Borda | `#E0DED8` |
| Texto suave | `#666666` |
| Alerta | `#E74C3C` |
| Botão mín. altura | 48px |

---

## 13. Estrutura de Pastas Detalhada

### Backend

```
backend/src/
  server.js                         ← Express setup + listen
  modules/
    auth/
      authRoutes.js
      authController.js
      authService.js
    barber/
      barberRoutes.js
      barberController.js
      barberRepository.js           ← barbeiros, servicos, clientes, horarios
    schedule/
      scheduleRoutes.js
      scheduleController.js
      scheduleService.js            ← regras de negócio críticas
      slotService.js                ← geração de slots
      scheduleRepository.js        ← queries de agendamentos + horarios
    subscription/
      subscriptionRoutes.js
      subscriptionController.js
      subscriptionService.js       ← lógica de trial/status
      subscriptionRepository.js
    payments/
      paymentRoutes.js              ← POST /subscription/pay + POST /webhooks/validapay
      paymentController.js
      validapayClient.js            ← OAuth2 token cache + chamadas à API Validapay
  middlewares/
    auth.js                         ← valida JWT, injeta req.user
    checkSubscription.js            ← verifica trial/active, bloqueia se necessário
    rateLimiter.js
  utils/
    db.js                           ← pg Pool
    errors.js                       ← AppError
```

### Mobile

```
mobile/src/
  theme/
    colors.js
  utils/
    storage.js
    dateHelpers.js
  services/
    api.js
    authService.js
    agendaService.js
    agendamentoService.js
    clienteService.js
    barbeiroService.js
    servicoService.js
    subscriptionService.js
  hooks/
    useAuth.js
    useAgenda.js
    useSubscription.js
  navigation/
    AppNavigator.js
  components/
    AgendaBloco.js
    SlotList.js
    ClienteBusca.js
    PixQRCode.js
  screens/
    LoginScreen.js
    PaywallScreen.js
    AgendaScreen.js
    NovoAgendamentoScreen.js
    ClientesScreen.js
```

---

## 14. Variáveis de Ambiente

```env
# backend/.env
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
