# Backend Refactor — InBarber Feature Parity

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expandir o backend Express existente para suportar todos os módulos do InBarber: serviços CRUD, profissionais CRUD, produtos, mensagens manuais, configurações gerais, link de agendamento, faturamento, fechar agenda, clientes banidos, recorrências, cancelados, e gerenciamento de conta.

**Architecture:** Cada novo módulo segue o padrão já estabelecido no projeto: `routes → controller → repository` dentro de `src/modules/<nome>/`. Novas tabelas são adicionadas via migration SQL incremental (`002_schema.sql`). Módulos existentes (barber, schedule) são estendidos com novos endpoints sem quebrar os existentes.

**Tech Stack:** Node.js, Express, PostgreSQL (via `pg` pool), Supabase Auth, JWT, padrão AppError existente.

---

## Mapa de Arquivos

### Novos arquivos a criar
```
backend/migrations/002_schema.sql

backend/src/modules/barber/barberRoutes.js          (modificar — adicionar rotas CRUD)
backend/src/modules/barber/barberController.js      (modificar — adicionar handlers)
backend/src/modules/barber/barberRepository.js      (modificar — adicionar queries)

backend/src/modules/produtos/produtosRoutes.js
backend/src/modules/produtos/produtosController.js
backend/src/modules/produtos/produtosRepository.js

backend/src/modules/mensagens/mensagensRoutes.js
backend/src/modules/mensagens/mensagensController.js
backend/src/modules/mensagens/mensagensRepository.js

backend/src/modules/configuracoes/configuracoesRoutes.js
backend/src/modules/configuracoes/configuracoesController.js
backend/src/modules/configuracoes/configuracoesRepository.js

backend/src/modules/link/linkRoutes.js
backend/src/modules/link/linkController.js
backend/src/modules/link/linkRepository.js

backend/src/modules/faturamento/faturamentoRoutes.js
backend/src/modules/faturamento/faturamentoController.js
backend/src/modules/faturamento/faturamentoRepository.js

backend/src/modules/conta/contaRoutes.js
backend/src/modules/conta/contaController.js

backend/src/modules/schedule/scheduleRoutes.js      (modificar — fechar agenda, recorrências, cancelados)
backend/src/modules/schedule/scheduleController.js  (modificar)
backend/src/modules/schedule/scheduleRepository.js  (modificar)

backend/src/server.js                               (modificar — montar novos módulos)
```

---

## Task 1: Migration SQL — Novas Tabelas

**Files:**
- Create: `backend/migrations/002_schema.sql`

- [ ] **Step 1: Criar o arquivo de migration**

```sql
-- backend/migrations/002_schema.sql

-- Adicionar campos em usuarios
ALTER TABLE usuarios
  ADD COLUMN IF NOT EXISTS telefone TEXT,
  ADD COLUMN IF NOT EXISTS email TEXT,
  ADD COLUMN IF NOT EXISTS foto_url TEXT,
  ADD COLUMN IF NOT EXISTS comissao_pct INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS is_lider BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS pode_apagar_agendamento BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS pode_ver_contato_cliente BOOLEAN DEFAULT FALSE;

-- Adicionar campos em servicos
ALTER TABLE servicos
  ADD COLUMN IF NOT EXISTS foto_url TEXT,
  ADD COLUMN IF NOT EXISTS ordem INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS preco_domingo NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS preco_segunda NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS preco_terca NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS preco_quarta NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS preco_quinta NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS preco_sexta NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS preco_sabado NUMERIC(10,2);

-- Adicionar campos em clientes
ALTER TABLE clientes
  ADD COLUMN IF NOT EXISTS banido BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS mes_aniversario INTEGER,
  ADD COLUMN IF NOT EXISTS cliente_assinante BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS endereco TEXT,
  ADD COLUMN IF NOT EXISTS numero TEXT,
  ADD COLUMN IF NOT EXISTS complemento TEXT,
  ADD COLUMN IF NOT EXISTS bairro TEXT,
  ADD COLUMN IF NOT EXISTS cidade TEXT,
  ADD COLUMN IF NOT EXISTS estado TEXT;

-- Adicionar campos em barbearias
ALTER TABLE barbearias
  ADD COLUMN IF NOT EXISTS foto_url TEXT,
  ADD COLUMN IF NOT EXISTS endereco TEXT,
  ADD COLUMN IF NOT EXISTS numero TEXT,
  ADD COLUMN IF NOT EXISTS complemento TEXT,
  ADD COLUMN IF NOT EXISTS bairro TEXT,
  ADD COLUMN IF NOT EXISTS estado TEXT;

-- Adicionar campos em agendamentos
ALTER TABLE agendamentos
  ADD COLUMN IF NOT EXISTS recorrente BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS recorrencia_id UUID,
  ADD COLUMN IF NOT EXISTS observacao TEXT;

-- Tabela: horarios_funcionamento por profissional
CREATE TABLE IF NOT EXISTS horarios_profissional (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  barbearia_id UUID NOT NULL REFERENCES barbearias(id) ON DELETE CASCADE,
  dia_semana INTEGER NOT NULL CHECK (dia_semana BETWEEN 0 AND 6),
  atendendo BOOLEAN DEFAULT TRUE,
  abertura TIME,
  fechamento TIME,
  almoco_inicio TIME,
  almoco_fim TIME,
  UNIQUE(usuario_id, dia_semana)
);

-- Tabela: serviços por profissional
CREATE TABLE IF NOT EXISTS servicos_profissional (
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  servico_id UUID NOT NULL REFERENCES servicos(id) ON DELETE CASCADE,
  PRIMARY KEY (usuario_id, servico_id)
);

-- Tabela: produtos
CREATE TABLE IF NOT EXISTS produtos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  barbearia_id UUID NOT NULL REFERENCES barbearias(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  comissao_pct INTEGER DEFAULT 0,
  quantidade INTEGER DEFAULT 0,
  preco NUMERIC(10,2) DEFAULT 0,
  ativo BOOLEAN DEFAULT TRUE,
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela: mensagens manuais
CREATE TABLE IF NOT EXISTS mensagens_manuais (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  barbearia_id UUID NOT NULL REFERENCES barbearias(id) ON DELETE CASCADE UNIQUE,
  lembrete TEXT,
  confirmacao TEXT,
  cancelamento TEXT,
  remarketing TEXT,
  link_agendamento TEXT,
  fila_espera TEXT
);

-- Tabela: configurações gerais
CREATE TABLE IF NOT EXISTS configuracoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  barbearia_id UUID NOT NULL REFERENCES barbearias(id) ON DELETE CASCADE UNIQUE,
  escala_horarios TEXT DEFAULT 'inteligente',
  moeda TEXT DEFAULT 'BRL',
  fuso_horario TEXT DEFAULT 'America/Sao_Paulo',
  cor_principal TEXT DEFAULT '#C8853A',
  agendamento_anonimo BOOLEAN DEFAULT TRUE,
  lista_espera BOOLEAN DEFAULT FALSE,
  cancelar_pelo_chat BOOLEAN DEFAULT TRUE,
  antecedencia_cancelamento TEXT DEFAULT 'inicio',
  antecedencia_minima_agendar TEXT DEFAULT 'nenhuma',
  periodo_maximo_agendar INTEGER DEFAULT 45,
  texto_adicional TEXT
);

-- Tabela: link de agendamento
CREATE TABLE IF NOT EXISTS links_agendamento (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  barbearia_id UUID NOT NULL REFERENCES barbearias(id) ON DELETE CASCADE UNIQUE,
  slug TEXT UNIQUE,
  online BOOLEAN DEFAULT TRUE
);

-- Tabela: bloqueios de horário (fechar agenda)
CREATE TABLE IF NOT EXISTS horarios_bloqueados (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  barbearia_id UUID NOT NULL REFERENCES barbearias(id) ON DELETE CASCADE,
  barbeiro_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,
  data DATE NOT NULL,
  inicio TIME NOT NULL,
  fim TIME NOT NULL,
  descricao TEXT,
  recorrente BOOLEAN DEFAULT FALSE,
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela: recorrências
CREATE TABLE IF NOT EXISTS recorrencias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  barbearia_id UUID NOT NULL REFERENCES barbearias(id) ON DELETE CASCADE,
  cliente_id UUID NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
  barbeiro_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  servico_id UUID NOT NULL REFERENCES servicos(id) ON DELETE CASCADE,
  frequencia TEXT NOT NULL, -- 'semanal', 'quinzenal', 'mensal'
  dia_semana INTEGER,
  hora TIME NOT NULL,
  ativa BOOLEAN DEFAULT TRUE,
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_horarios_profissional_usuario ON horarios_profissional(usuario_id);
CREATE INDEX IF NOT EXISTS idx_servicos_profissional_usuario ON servicos_profissional(usuario_id);
CREATE INDEX IF NOT EXISTS idx_produtos_barbearia ON produtos(barbearia_id);
CREATE INDEX IF NOT EXISTS idx_horarios_bloqueados_barbearia ON horarios_bloqueados(barbearia_id, data);
CREATE INDEX IF NOT EXISTS idx_recorrencias_barbearia ON recorrencias(barbearia_id);
```

- [ ] **Step 2: Executar a migration no banco**

```bash
cd /home/fabricio/git/app-in-barber/backend
node scripts/migrate.js
```

Esperado: sem erros. Se o script não suportar múltiplos arquivos, rodar manualmente:
```bash
psql "$DATABASE_URL" -f migrations/002_schema.sql
```

- [ ] **Step 3: Verificar tabelas criadas**

```bash
psql "$DATABASE_URL" -c "\dt"
```

Esperado: listar `horarios_profissional`, `servicos_profissional`, `produtos`, `mensagens_manuais`, `configuracoes`, `links_agendamento`, `horarios_bloqueados`, `recorrencias`.

- [ ] **Step 4: Commit**

```bash
git add migrations/002_schema.sql
git commit -m "feat: add migration 002 with new tables for full InBarber feature parity"
```

---

## Task 2: CRUD de Serviços

**Files:**
- Modify: `backend/src/modules/barber/barberRoutes.js`
- Modify: `backend/src/modules/barber/barberController.js`
- Modify: `backend/src/modules/barber/barberRepository.js`

- [ ] **Step 1: Adicionar queries de serviços em barberRepository.js**

Adicionar ao final do arquivo existente:

```js
// backend/src/modules/barber/barberRepository.js
// (adicionar após as funções existentes)

async function criarServico(barbearia_id, { nome, duracao_min, preco, foto_url, preco_domingo, preco_segunda, preco_terca, preco_quarta, preco_quinta, preco_sexta, preco_sabado }) {
  const { rows } = await pool.query(
    `INSERT INTO servicos (barbearia_id, nome, duracao_min, preco, foto_url,
      preco_domingo, preco_segunda, preco_terca, preco_quarta, preco_quinta, preco_sexta, preco_sabado)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
    [barbearia_id, nome, duracao_min, preco, foto_url,
     preco_domingo, preco_segunda, preco_terca, preco_quarta, preco_quinta, preco_sexta, preco_sabado]
  );
  return rows[0];
}

async function atualizarServico(id, barbearia_id, { nome, duracao_min, preco, foto_url, preco_domingo, preco_segunda, preco_terca, preco_quarta, preco_quinta, preco_sexta, preco_sabado }) {
  const { rows } = await pool.query(
    `UPDATE servicos SET nome=$1, duracao_min=$2, preco=$3, foto_url=$4,
      preco_domingo=$5, preco_segunda=$6, preco_terca=$7, preco_quarta=$8,
      preco_quinta=$9, preco_sexta=$10, preco_sabado=$11
     WHERE id=$12 AND barbearia_id=$13 RETURNING *`,
    [nome, duracao_min, preco, foto_url,
     preco_domingo, preco_segunda, preco_terca, preco_quarta, preco_quinta, preco_sexta, preco_sabado,
     id, barbearia_id]
  );
  return rows[0];
}

async function excluirServico(id, barbearia_id) {
  await pool.query(
    `UPDATE servicos SET ativo=FALSE WHERE id=$1 AND barbearia_id=$2`,
    [id, barbearia_id]
  );
}

async function reordenarServicos(barbearia_id, ordens) {
  // ordens = [{ id, ordem }]
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const { id, ordem } of ordens) {
      await client.query(
        `UPDATE servicos SET ordem=$1 WHERE id=$2 AND barbearia_id=$3`,
        [ordem, id, barbearia_id]
      );
    }
    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

module.exports = {
  ...module.exports,
  criarServico,
  atualizarServico,
  excluirServico,
  reordenarServicos,
};
```

**Atenção:** O arquivo atual usa `module.exports = { getBarbeiros, ... }` no final. Substitua o bloco `module.exports` existente por um que inclua todas as funções antigas + as novas acima. Exemplo:

```js
module.exports = {
  getBarbeiros,
  getServicos,
  getServicoPorId,
  getClientes,
  criarCliente,
  getHistoricoCliente,
  getHorarios,
  getHorarioPorDia,
  criarServico,
  atualizarServico,
  excluirServico,
  reordenarServicos,
};
```

- [ ] **Step 2: Adicionar controllers de serviços em barberController.js**

Adicionar ao final do arquivo, antes do `module.exports`:

```js
// barberController.js — adicionar

async function criarServicoController(req, res, next) {
  try {
    const { nome, duracao_min, preco, foto_url,
      preco_domingo, preco_segunda, preco_terca, preco_quarta,
      preco_quinta, preco_sexta, preco_sabado } = req.body;
    if (!nome || !duracao_min) throw new AppError('nome e duracao_min são obrigatórios', 400);
    const servico = await repo.criarServico(req.user.barbearia_id, {
      nome, duracao_min, preco: preco || 0, foto_url,
      preco_domingo, preco_segunda, preco_terca, preco_quarta,
      preco_quinta, preco_sexta, preco_sabado
    });
    res.status(201).json(servico);
  } catch (e) { next(e); }
}

async function atualizarServicoController(req, res, next) {
  try {
    const servico = await repo.atualizarServico(req.params.id, req.user.barbearia_id, req.body);
    if (!servico) throw new AppError('Serviço não encontrado', 404);
    res.json(servico);
  } catch (e) { next(e); }
}

async function excluirServicoController(req, res, next) {
  try {
    await repo.excluirServico(req.params.id, req.user.barbearia_id);
    res.status(204).send();
  } catch (e) { next(e); }
}

async function reordenarServicosController(req, res, next) {
  try {
    const { ordens } = req.body; // [{ id, ordem }]
    if (!Array.isArray(ordens)) throw new AppError('ordens deve ser um array', 400);
    await repo.reordenarServicos(req.user.barbearia_id, ordens);
    res.json({ ok: true });
  } catch (e) { next(e); }
}
```

Adicionar ao `module.exports` existente:
```js
module.exports = {
  // ...funções existentes...
  criarServicoController,
  atualizarServicoController,
  excluirServicoController,
  reordenarServicosController,
};
```

- [ ] **Step 3: Adicionar rotas de serviços em barberRoutes.js**

Adicionar após as rotas GET existentes:

```js
// barberRoutes.js — adicionar
const {
  // ...imports existentes...
  criarServicoController,
  atualizarServicoController,
  excluirServicoController,
  reordenarServicosController,
} = require('./barberController');

router.post('/servicos', authMiddleware, checkSubscription, criarServicoController);
router.patch('/servicos/:id', authMiddleware, checkSubscription, atualizarServicoController);
router.delete('/servicos/:id', authMiddleware, checkSubscription, excluirServicoController);
router.patch('/servicos/reordenar', authMiddleware, checkSubscription, reordenarServicosController);
```

- [ ] **Step 4: Testar endpoints de serviços manualmente**

```bash
# Criar serviço
curl -X POST http://localhost:3000/servicos \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nome":"Corte Social","duracao_min":30,"preco":35.00}'
# Esperado: 201 com objeto do serviço criado

# Editar serviço
curl -X PATCH http://localhost:3000/servicos/<ID> \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nome":"Corte Social Atualizado","duracao_min":30,"preco":40.00}'
# Esperado: 200 com objeto atualizado

# Excluir serviço
curl -X DELETE http://localhost:3000/servicos/<ID> \
  -H "Authorization: Bearer $TOKEN"
# Esperado: 204 sem corpo
```

- [ ] **Step 5: Commit**

```bash
git add src/modules/barber/
git commit -m "feat: add services CRUD endpoints (create, update, delete, reorder)"
```

---

## Task 3: CRUD de Profissionais

**Files:**
- Modify: `backend/src/modules/barber/barberRoutes.js`
- Modify: `backend/src/modules/barber/barberController.js`
- Modify: `backend/src/modules/barber/barberRepository.js`

- [ ] **Step 1: Adicionar queries de profissionais em barberRepository.js**

```js
// barberRepository.js — adicionar

async function criarBarbeiro(barbearia_id, { nome, telefone, email, senha_hash, comissao_pct, is_lider, pode_apagar_agendamento, pode_ver_contato_cliente }) {
  const { rows } = await pool.query(
    `INSERT INTO usuarios (id, barbearia_id, nome, telefone, email, perfil, ativo,
       comissao_pct, is_lider, pode_apagar_agendamento, pode_ver_contato_cliente)
     VALUES (gen_random_uuid(),$1,$2,$3,$4,'BARBEIRO',TRUE,$5,$6,$7,$8) RETURNING *`,
    [barbearia_id, nome, telefone, email, comissao_pct || 0,
     is_lider || false, pode_apagar_agendamento || false, pode_ver_contato_cliente || false]
  );
  return rows[0];
}

async function atualizarBarbeiro(id, barbearia_id, campos) {
  const { nome, telefone, comissao_pct, is_lider, pode_apagar_agendamento, pode_ver_contato_cliente, foto_url } = campos;
  const { rows } = await pool.query(
    `UPDATE usuarios SET nome=$1, telefone=$2, comissao_pct=$3, is_lider=$4,
       pode_apagar_agendamento=$5, pode_ver_contato_cliente=$6, foto_url=$7
     WHERE id=$8 AND barbearia_id=$9 RETURNING *`,
    [nome, telefone, comissao_pct, is_lider, pode_apagar_agendamento, pode_ver_contato_cliente, foto_url, id, barbearia_id]
  );
  return rows[0];
}

async function excluirBarbeiro(id, barbearia_id) {
  await pool.query(
    `UPDATE usuarios SET ativo=FALSE WHERE id=$1 AND barbearia_id=$2`,
    [id, barbearia_id]
  );
}

async function setHorariosProfissional(usuario_id, barbearia_id, horarios) {
  // horarios = [{ dia_semana, atendendo, abertura, fechamento, almoco_inicio, almoco_fim }]
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const h of horarios) {
      await client.query(
        `INSERT INTO horarios_profissional (usuario_id, barbearia_id, dia_semana, atendendo, abertura, fechamento, almoco_inicio, almoco_fim)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
         ON CONFLICT (usuario_id, dia_semana) DO UPDATE SET
           atendendo=EXCLUDED.atendendo, abertura=EXCLUDED.abertura, fechamento=EXCLUDED.fechamento,
           almoco_inicio=EXCLUDED.almoco_inicio, almoco_fim=EXCLUDED.almoco_fim`,
        [usuario_id, barbearia_id, h.dia_semana, h.atendendo, h.abertura, h.fechamento, h.almoco_inicio, h.almoco_fim]
      );
    }
    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

async function getHorariosProfissional(usuario_id) {
  const { rows } = await pool.query(
    `SELECT * FROM horarios_profissional WHERE usuario_id=$1 ORDER BY dia_semana`,
    [usuario_id]
  );
  return rows;
}

async function setServicosProfissional(usuario_id, servico_ids) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`DELETE FROM servicos_profissional WHERE usuario_id=$1`, [usuario_id]);
    for (const servico_id of servico_ids) {
      await client.query(
        `INSERT INTO servicos_profissional (usuario_id, servico_id) VALUES ($1,$2)`,
        [usuario_id, servico_id]
      );
    }
    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

async function getServicosProfissional(usuario_id) {
  const { rows } = await pool.query(
    `SELECT s.* FROM servicos s
     JOIN servicos_profissional sp ON sp.servico_id = s.id
     WHERE sp.usuario_id=$1`,
    [usuario_id]
  );
  return rows;
}

module.exports = {
  ...module.exports,
  criarBarbeiro,
  atualizarBarbeiro,
  excluirBarbeiro,
  setHorariosProfissional,
  getHorariosProfissional,
  setServicosProfissional,
  getServicosProfissional,
};
```

- [ ] **Step 2: Adicionar controllers de profissionais em barberController.js**

```js
// barberController.js — adicionar

async function criarBarbeiroController(req, res, next) {
  try {
    if (req.user.perfil !== 'ADMIN') throw new AppError('Apenas admins podem cadastrar profissionais', 403);
    const { nome, telefone, email, comissao_pct, is_lider, pode_apagar_agendamento, pode_ver_contato_cliente } = req.body;
    if (!nome) throw new AppError('nome é obrigatório', 400);
    const barbeiro = await repo.criarBarbeiro(req.user.barbearia_id, {
      nome, telefone, email, comissao_pct, is_lider, pode_apagar_agendamento, pode_ver_contato_cliente
    });
    res.status(201).json(barbeiro);
  } catch (e) { next(e); }
}

async function atualizarBarbeiroController(req, res, next) {
  try {
    if (req.user.perfil !== 'ADMIN' && req.user.id !== req.params.id)
      throw new AppError('Sem permissão', 403);
    const barbeiro = await repo.atualizarBarbeiro(req.params.id, req.user.barbearia_id, req.body);
    if (!barbeiro) throw new AppError('Profissional não encontrado', 404);
    res.json(barbeiro);
  } catch (e) { next(e); }
}

async function excluirBarbeiroController(req, res, next) {
  try {
    if (req.user.perfil !== 'ADMIN') throw new AppError('Apenas admins podem excluir profissionais', 403);
    await repo.excluirBarbeiro(req.params.id, req.user.barbearia_id);
    res.status(204).send();
  } catch (e) { next(e); }
}

async function setHorariosProfissionalController(req, res, next) {
  try {
    const { horarios } = req.body; // array de horários por dia
    if (!Array.isArray(horarios)) throw new AppError('horarios deve ser um array', 400);
    await repo.setHorariosProfissional(req.params.id, req.user.barbearia_id, horarios);
    res.json({ ok: true });
  } catch (e) { next(e); }
}

async function getHorariosProfissionalController(req, res, next) {
  try {
    const horarios = await repo.getHorariosProfissional(req.params.id);
    res.json(horarios);
  } catch (e) { next(e); }
}

async function setServicosProfissionalController(req, res, next) {
  try {
    const { servico_ids } = req.body;
    if (!Array.isArray(servico_ids)) throw new AppError('servico_ids deve ser um array', 400);
    await repo.setServicosProfissional(req.params.id, servico_ids);
    res.json({ ok: true });
  } catch (e) { next(e); }
}

async function getServicosProfissionalController(req, res, next) {
  try {
    const servicos = await repo.getServicosProfissional(req.params.id);
    res.json(servicos);
  } catch (e) { next(e); }
}
```

- [ ] **Step 3: Adicionar rotas de profissionais em barberRoutes.js**

```js
router.post('/barbeiros', authMiddleware, checkSubscription, criarBarbeiroController);
router.patch('/barbeiros/:id', authMiddleware, checkSubscription, atualizarBarbeiroController);
router.delete('/barbeiros/:id', authMiddleware, checkSubscription, excluirBarbeiroController);
router.get('/barbeiros/:id/horarios', authMiddleware, checkSubscription, getHorariosProfissionalController);
router.patch('/barbeiros/:id/horarios', authMiddleware, checkSubscription, setHorariosProfissionalController);
router.get('/barbeiros/:id/servicos', authMiddleware, checkSubscription, getServicosProfissionalController);
router.patch('/barbeiros/:id/servicos', authMiddleware, checkSubscription, setServicosProfissionalController);
```

- [ ] **Step 4: Testar endpoints de profissionais**

```bash
# Criar profissional
curl -X POST http://localhost:3000/barbeiros \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nome":"João","telefone":"11999999999","comissao_pct":50,"is_lider":false}'
# Esperado: 201

# Definir horários do profissional
curl -X PATCH http://localhost:3000/barbeiros/<ID>/horarios \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"horarios":[{"dia_semana":1,"atendendo":true,"abertura":"09:00","fechamento":"18:00","almoco_inicio":"12:00","almoco_fim":"13:00"}]}'
# Esperado: 200 { ok: true }
```

- [ ] **Step 5: Commit**

```bash
git add src/modules/barber/
git commit -m "feat: add barbers CRUD with hours and services per professional"
```

---

## Task 4: Módulo de Produtos

**Files:**
- Create: `backend/src/modules/produtos/produtosRoutes.js`
- Create: `backend/src/modules/produtos/produtosController.js`
- Create: `backend/src/modules/produtos/produtosRepository.js`

- [ ] **Step 1: Criar produtosRepository.js**

```js
// backend/src/modules/produtos/produtosRepository.js
const { pool } = require('../../utils/db');

async function getProdutos(barbearia_id) {
  const { rows } = await pool.query(
    `SELECT * FROM produtos WHERE barbearia_id=$1 AND ativo=TRUE ORDER BY nome`,
    [barbearia_id]
  );
  return rows;
}

async function criarProduto(barbearia_id, { nome, comissao_pct, quantidade, preco }) {
  const { rows } = await pool.query(
    `INSERT INTO produtos (barbearia_id, nome, comissao_pct, quantidade, preco)
     VALUES ($1,$2,$3,$4,$5) RETURNING *`,
    [barbearia_id, nome, comissao_pct || 0, quantidade || 0, preco || 0]
  );
  return rows[0];
}

async function atualizarProduto(id, barbearia_id, { nome, comissao_pct, quantidade, preco }) {
  const { rows } = await pool.query(
    `UPDATE produtos SET nome=$1, comissao_pct=$2, quantidade=$3, preco=$4
     WHERE id=$5 AND barbearia_id=$6 RETURNING *`,
    [nome, comissao_pct, quantidade, preco, id, barbearia_id]
  );
  return rows[0];
}

async function excluirProduto(id, barbearia_id) {
  await pool.query(
    `UPDATE produtos SET ativo=FALSE WHERE id=$1 AND barbearia_id=$2`,
    [id, barbearia_id]
  );
}

module.exports = { getProdutos, criarProduto, atualizarProduto, excluirProduto };
```

- [ ] **Step 2: Criar produtosController.js**

```js
// backend/src/modules/produtos/produtosController.js
const repo = require('./produtosRepository');
const { AppError } = require('../../utils/errors');

async function listarProdutos(req, res, next) {
  try {
    const produtos = await repo.getProdutos(req.user.barbearia_id);
    res.json(produtos);
  } catch (e) { next(e); }
}

async function criarProduto(req, res, next) {
  try {
    const { nome, comissao_pct, quantidade, preco } = req.body;
    if (!nome) throw new AppError('nome é obrigatório', 400);
    const produto = await repo.criarProduto(req.user.barbearia_id, { nome, comissao_pct, quantidade, preco });
    res.status(201).json(produto);
  } catch (e) { next(e); }
}

async function atualizarProduto(req, res, next) {
  try {
    const produto = await repo.atualizarProduto(req.params.id, req.user.barbearia_id, req.body);
    if (!produto) throw new AppError('Produto não encontrado', 404);
    res.json(produto);
  } catch (e) { next(e); }
}

async function excluirProduto(req, res, next) {
  try {
    await repo.excluirProduto(req.params.id, req.user.barbearia_id);
    res.status(204).send();
  } catch (e) { next(e); }
}

module.exports = { listarProdutos, criarProduto, atualizarProduto, excluirProduto };
```

- [ ] **Step 3: Criar produtosRoutes.js**

```js
// backend/src/modules/produtos/produtosRoutes.js
const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../../middlewares/auth');
const { checkSubscription } = require('../../middlewares/checkSubscription');
const ctrl = require('./produtosController');

router.get('/', authMiddleware, checkSubscription, ctrl.listarProdutos);
router.post('/', authMiddleware, checkSubscription, ctrl.criarProduto);
router.patch('/:id', authMiddleware, checkSubscription, ctrl.atualizarProduto);
router.delete('/:id', authMiddleware, checkSubscription, ctrl.excluirProduto);

module.exports = router;
```

- [ ] **Step 4: Montar rota em server.js**

Em `src/server.js`, adicionar:
```js
const produtosRoutes = require('./modules/produtos/produtosRoutes');
// ...
app.use('/produtos', produtosRoutes);
```

- [ ] **Step 5: Testar**

```bash
curl -X POST http://localhost:3000/produtos \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nome":"Pomada Modeladora","comissao_pct":20,"quantidade":10,"preco":35.00}'
# Esperado: 201

curl http://localhost:3000/produtos \
  -H "Authorization: Bearer $TOKEN"
# Esperado: array com o produto criado
```

- [ ] **Step 6: Commit**

```bash
git add src/modules/produtos/ src/server.js
git commit -m "feat: add products module (CRUD)"
```

---

## Task 5: Módulo de Mensagens Manuais

**Files:**
- Create: `backend/src/modules/mensagens/mensagensRoutes.js`
- Create: `backend/src/modules/mensagens/mensagensController.js`
- Create: `backend/src/modules/mensagens/mensagensRepository.js`

- [ ] **Step 1: Criar mensagensRepository.js**

```js
// backend/src/modules/mensagens/mensagensRepository.js
const { pool } = require('../../utils/db');

const DEFAULTS = {
  lembrete: 'Olá, {nome_cliente} tudo bem?\nSeu horário *{data_agendamento} às {hora_agendamento}* está confirmado!\n\n*{servicos}* - {valor_servicos}*',
  confirmacao: '*Agendamento realizado com sucesso pelo estabelecimento!*\n\nOlá {nome_cliente}, tudo bem?\n\nSeu horário *{data_agendamento} às {hora_agendamento}* está confirmado!\n\nEm caso de dúvidas, responda a essa mensagem!',
  cancelamento: '*Agendamento cancelado pelo estabelecimento!*\n\nOlá {nome_cliente}, tudo bem?\n\nSeu horário *{data_agendamento} às {hora_agendamento}* foi cancelado!\n\nEm caso de dúvidas, responda a essa mensagem!',
  remarketing: 'Olá, {nome_cliente}! Sentimos sua falta. Que tal uma nova experiência conosco?\nConfira nossos serviços atualizados e agende sua visita:\n\n{link_agendamento}\n\nEsperamos você!',
  link_agendamento: 'Olá, tudo bem?\n\nSe deseja *agendar algum de nossos serviços* use nosso novo assistente pessoal abaixo, é rápido e fácil.\n\n✅ {link_agendamento}\n\nAguardo você aqui na(o) {nome_estabelecimento} 👊👊',
  fila_espera: 'Olá, {nome_cliente}! O espaço na nossa agenda foi liberado e você pode agendar seu horário agora mesmo. Não perca essa oportunidade!\n\nClique no link para garantir seu atendimento:\n{link_agendamento}\n\nEstamos ansiosos para recebê-lo!',
};

async function getMensagens(barbearia_id) {
  const { rows } = await pool.query(
    `SELECT * FROM mensagens_manuais WHERE barbearia_id=$1`,
    [barbearia_id]
  );
  return rows[0] || { barbearia_id, ...DEFAULTS };
}

async function upsertMensagens(barbearia_id, campos) {
  const { lembrete, confirmacao, cancelamento, remarketing, link_agendamento, fila_espera } = campos;
  const { rows } = await pool.query(
    `INSERT INTO mensagens_manuais (barbearia_id, lembrete, confirmacao, cancelamento, remarketing, link_agendamento, fila_espera)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     ON CONFLICT (barbearia_id) DO UPDATE SET
       lembrete=EXCLUDED.lembrete, confirmacao=EXCLUDED.confirmacao,
       cancelamento=EXCLUDED.cancelamento, remarketing=EXCLUDED.remarketing,
       link_agendamento=EXCLUDED.link_agendamento, fila_espera=EXCLUDED.fila_espera
     RETURNING *`,
    [barbearia_id, lembrete, confirmacao, cancelamento, remarketing, link_agendamento, fila_espera]
  );
  return rows[0];
}

async function resetarMensagem(barbearia_id, campo) {
  if (!DEFAULTS[campo]) throw new Error('Campo inválido');
  const { rows } = await pool.query(
    `UPDATE mensagens_manuais SET ${campo}=$1 WHERE barbearia_id=$2 RETURNING *`,
    [DEFAULTS[campo], barbearia_id]
  );
  return rows[0];
}

module.exports = { getMensagens, upsertMensagens, resetarMensagem, DEFAULTS };
```

- [ ] **Step 2: Criar mensagensController.js**

```js
// backend/src/modules/mensagens/mensagensController.js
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
    const campos_validos = ['lembrete','confirmacao','cancelamento','remarketing','link_agendamento','fila_espera'];
    if (!campos_validos.includes(campo)) throw new AppError('Campo inválido', 400);
    const mensagens = await repo.resetarMensagem(req.user.barbearia_id, campo);
    res.json(mensagens);
  } catch (e) { next(e); }
}

module.exports = { listarMensagens, salvarMensagens, resetarMensagem };
```

- [ ] **Step 3: Criar mensagensRoutes.js**

```js
// backend/src/modules/mensagens/mensagensRoutes.js
const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../../middlewares/auth');
const { checkSubscription } = require('../../middlewares/checkSubscription');
const ctrl = require('./mensagensController');

router.get('/', authMiddleware, checkSubscription, ctrl.listarMensagens);
router.patch('/', authMiddleware, checkSubscription, ctrl.salvarMensagens);
router.post('/reset/:campo', authMiddleware, checkSubscription, ctrl.resetarMensagem);

module.exports = router;
```

- [ ] **Step 4: Montar em server.js**

```js
const mensagensRoutes = require('./modules/mensagens/mensagensRoutes');
app.use('/mensagens', mensagensRoutes);
```

- [ ] **Step 5: Commit**

```bash
git add src/modules/mensagens/ src/server.js
git commit -m "feat: add manual messages module with defaults and reset"
```

---

## Task 6: Módulo de Configurações Gerais

**Files:**
- Create: `backend/src/modules/configuracoes/configuracoesRoutes.js`
- Create: `backend/src/modules/configuracoes/configuracoesController.js`
- Create: `backend/src/modules/configuracoes/configuracoesRepository.js`

- [ ] **Step 1: Criar configuracoesRepository.js**

```js
// backend/src/modules/configuracoes/configuracoesRepository.js
const { pool } = require('../../utils/db');

async function getConfiguracoes(barbearia_id) {
  const { rows } = await pool.query(
    `SELECT * FROM configuracoes WHERE barbearia_id=$1`, [barbearia_id]
  );
  return rows[0] || null;
}

async function upsertConfiguracoes(barbearia_id, campos) {
  const {
    escala_horarios, moeda, fuso_horario, cor_principal,
    agendamento_anonimo, lista_espera, cancelar_pelo_chat,
    antecedencia_cancelamento, antecedencia_minima_agendar,
    periodo_maximo_agendar, texto_adicional
  } = campos;
  const { rows } = await pool.query(
    `INSERT INTO configuracoes (barbearia_id, escala_horarios, moeda, fuso_horario, cor_principal,
       agendamento_anonimo, lista_espera, cancelar_pelo_chat, antecedencia_cancelamento,
       antecedencia_minima_agendar, periodo_maximo_agendar, texto_adicional)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
     ON CONFLICT (barbearia_id) DO UPDATE SET
       escala_horarios=EXCLUDED.escala_horarios, moeda=EXCLUDED.moeda,
       fuso_horario=EXCLUDED.fuso_horario, cor_principal=EXCLUDED.cor_principal,
       agendamento_anonimo=EXCLUDED.agendamento_anonimo, lista_espera=EXCLUDED.lista_espera,
       cancelar_pelo_chat=EXCLUDED.cancelar_pelo_chat,
       antecedencia_cancelamento=EXCLUDED.antecedencia_cancelamento,
       antecedencia_minima_agendar=EXCLUDED.antecedencia_minima_agendar,
       periodo_maximo_agendar=EXCLUDED.periodo_maximo_agendar,
       texto_adicional=EXCLUDED.texto_adicional
     RETURNING *`,
    [barbearia_id, escala_horarios, moeda, fuso_horario, cor_principal,
     agendamento_anonimo, lista_espera, cancelar_pelo_chat, antecedencia_cancelamento,
     antecedencia_minima_agendar, periodo_maximo_agendar, texto_adicional]
  );
  return rows[0];
}

module.exports = { getConfiguracoes, upsertConfiguracoes };
```

- [ ] **Step 2: Criar configuracoesController.js**

```js
// backend/src/modules/configuracoes/configuracoesController.js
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
```

- [ ] **Step 3: Criar configuracoesRoutes.js**

```js
// backend/src/modules/configuracoes/configuracoesRoutes.js
const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../../middlewares/auth');
const { checkSubscription } = require('../../middlewares/checkSubscription');
const ctrl = require('./configuracoesController');

router.get('/', authMiddleware, checkSubscription, ctrl.listarConfiguracoes);
router.patch('/', authMiddleware, checkSubscription, ctrl.salvarConfiguracoes);

module.exports = router;
```

- [ ] **Step 4: Montar em server.js**

```js
const configuracoesRoutes = require('./modules/configuracoes/configuracoesRoutes');
app.use('/configuracoes', configuracoesRoutes);
```

- [ ] **Step 5: Commit**

```bash
git add src/modules/configuracoes/ src/server.js
git commit -m "feat: add general settings module"
```

---

## Task 7: Módulo de Link de Agendamento

**Files:**
- Create: `backend/src/modules/link/linkRoutes.js`
- Create: `backend/src/modules/link/linkController.js`
- Create: `backend/src/modules/link/linkRepository.js`

- [ ] **Step 1: Criar linkRepository.js**

```js
// backend/src/modules/link/linkRepository.js
const { pool } = require('../../utils/db');

async function getLink(barbearia_id) {
  const { rows } = await pool.query(
    `SELECT * FROM links_agendamento WHERE barbearia_id=$1`, [barbearia_id]
  );
  return rows[0] || null;
}

async function upsertLink(barbearia_id, { slug, online }) {
  const { rows } = await pool.query(
    `INSERT INTO links_agendamento (barbearia_id, slug, online)
     VALUES ($1,$2,$3)
     ON CONFLICT (barbearia_id) DO UPDATE SET slug=EXCLUDED.slug, online=EXCLUDED.online
     RETURNING *`,
    [barbearia_id, slug, online]
  );
  return rows[0];
}

module.exports = { getLink, upsertLink };
```

- [ ] **Step 2: Criar linkController.js**

```js
// backend/src/modules/link/linkController.js
const repo = require('./linkRepository');

async function getLink(req, res, next) {
  try {
    const link = await repo.getLink(req.user.barbearia_id);
    res.json(link || { online: false, slug: null });
  } catch (e) { next(e); }
}

async function salvarLink(req, res, next) {
  try {
    const { slug, online } = req.body;
    const link = await repo.upsertLink(req.user.barbearia_id, { slug, online });
    res.json(link);
  } catch (e) { next(e); }
}

module.exports = { getLink, salvarLink };
```

- [ ] **Step 3: Criar linkRoutes.js**

```js
// backend/src/modules/link/linkRoutes.js
const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../../middlewares/auth');
const { checkSubscription } = require('../../middlewares/checkSubscription');
const ctrl = require('./linkController');

router.get('/', authMiddleware, checkSubscription, ctrl.getLink);
router.patch('/', authMiddleware, checkSubscription, ctrl.salvarLink);

module.exports = router;
```

- [ ] **Step 4: Montar em server.js**

```js
const linkRoutes = require('./modules/link/linkRoutes');
app.use('/link', linkRoutes);
```

- [ ] **Step 5: Commit**

```bash
git add src/modules/link/ src/server.js
git commit -m "feat: add booking link module"
```

---

## Task 8: Módulo de Faturamento

**Files:**
- Create: `backend/src/modules/faturamento/faturamentoRoutes.js`
- Create: `backend/src/modules/faturamento/faturamentoController.js`
- Create: `backend/src/modules/faturamento/faturamentoRepository.js`

- [ ] **Step 1: Criar faturamentoRepository.js**

```js
// backend/src/modules/faturamento/faturamentoRepository.js
const { pool } = require('../../utils/db');

async function getFaturamento(barbearia_id, barbeiro_id, mes, ano) {
  const inicio = `${ano}-${String(mes).padStart(2,'0')}-01`;
  const fim = new Date(ano, mes, 0);
  const fimStr = `${ano}-${String(mes).padStart(2,'0')}-${String(fim.getDate()).padStart(2,'0')}`;

  const where = barbeiro_id
    ? `WHERE a.barbearia_id=$1 AND a.barbeiro_id=$4 AND a.status NOT IN ('CANCELADO') AND a.inicio::date BETWEEN $2 AND $3`
    : `WHERE a.barbearia_id=$1 AND a.status NOT IN ('CANCELADO') AND a.inicio::date BETWEEN $2 AND $3`;

  const params = barbeiro_id ? [barbearia_id, inicio, fimStr, barbeiro_id] : [barbearia_id, inicio, fimStr];

  const { rows } = await pool.query(
    `SELECT
       COUNT(*)::int AS total_agendamentos,
       COALESCE(SUM(s.preco),0) AS total_receita,
       ROUND(COALESCE(AVG(s.preco),0),2) AS ticket_medio
     FROM agendamentos a
     JOIN servicos s ON s.id = a.servico_id
     ${where}`,
    params
  );
  return rows[0];
}

async function getHorasAtividade(barbearia_id, barbeiro_id, mes, ano) {
  const inicio = `${ano}-${String(mes).padStart(2,'0')}-01`;
  const fim = new Date(ano, mes, 0);
  const fimStr = `${ano}-${String(mes).padStart(2,'0')}-${String(fim.getDate()).padStart(2,'0')}`;

  const where = barbeiro_id
    ? `WHERE a.barbearia_id=$1 AND a.barbeiro_id=$4 AND a.status NOT IN ('CANCELADO') AND a.inicio::date BETWEEN $2 AND $3`
    : `WHERE a.barbearia_id=$1 AND a.status NOT IN ('CANCELADO') AND a.inicio::date BETWEEN $2 AND $3`;

  const params = barbeiro_id ? [barbearia_id, inicio, fimStr, barbeiro_id] : [barbearia_id, inicio, fimStr];

  const { rows } = await pool.query(
    `SELECT ROUND(COALESCE(SUM(EXTRACT(EPOCH FROM (fim - inicio))/3600),0),1) AS horas_atividade
     FROM agendamentos a
     ${where}`,
    params
  );
  return rows[0].horas_atividade;
}

module.exports = { getFaturamento, getHorasAtividade };
```

- [ ] **Step 2: Criar faturamentoController.js**

```js
// backend/src/modules/faturamento/faturamentoController.js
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
```

- [ ] **Step 3: Criar faturamentoRoutes.js**

```js
// backend/src/modules/faturamento/faturamentoRoutes.js
const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../../middlewares/auth');
const { checkSubscription } = require('../../middlewares/checkSubscription');
const ctrl = require('./faturamentoController');

router.get('/', authMiddleware, checkSubscription, ctrl.getFaturamento);

module.exports = router;
```

- [ ] **Step 4: Montar em server.js**

```js
const faturamentoRoutes = require('./modules/faturamento/faturamentoRoutes');
app.use('/faturamento', faturamentoRoutes);
```

- [ ] **Step 5: Commit**

```bash
git add src/modules/faturamento/ src/server.js
git commit -m "feat: add billing/revenue analytics module"
```

---

## Task 9: Módulo de Conta

**Files:**
- Create: `backend/src/modules/conta/contaRoutes.js`
- Create: `backend/src/modules/conta/contaController.js`

- [ ] **Step 1: Criar contaController.js**

```js
// backend/src/modules/conta/contaController.js
const { pool } = require('../../utils/db');
const { supabase } = require('../../utils/supabaseClient');
const { AppError } = require('../../utils/errors');

async function getInfoConta(req, res, next) {
  try {
    const barbearia_id = req.user.barbearia_id;
    const [profRes, servRes, subRes] = await Promise.all([
      pool.query(`SELECT COUNT(*)::int AS total FROM usuarios WHERE barbearia_id=$1 AND ativo=TRUE AND perfil='BARBEIRO'`, [barbearia_id]),
      pool.query(`SELECT COUNT(*)::int AS total FROM servicos WHERE barbearia_id=$1 AND ativo=TRUE`, [barbearia_id]),
      pool.query(`SELECT created_at FROM subscriptions WHERE barbearia_id=$1`, [barbearia_id]),
    ]);
    res.json({
      data_registro: subRes.rows[0]?.created_at || null,
      profissionais: profRes.rows[0].total,
      servicos: servRes.rows[0].total,
    });
  } catch (e) { next(e); }
}

async function deslogarTodos(req, res, next) {
  try {
    // Invalida sessões via Supabase Admin
    await supabase.auth.admin.signOut(req.user.id, 'global');
    res.json({ ok: true });
  } catch (e) { next(e); }
}

async function excluirConta(req, res, next) {
  try {
    if (req.user.perfil !== 'ADMIN') throw new AppError('Apenas o admin pode excluir a conta', 403);
    const barbearia_id = req.user.barbearia_id;
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(`DELETE FROM agendamentos WHERE barbearia_id=$1`, [barbearia_id]);
      await client.query(`DELETE FROM clientes WHERE barbearia_id=$1`, [barbearia_id]);
      await client.query(`DELETE FROM servicos WHERE barbearia_id=$1`, [barbearia_id]);
      await client.query(`DELETE FROM produtos WHERE barbearia_id=$1`, [barbearia_id]);
      await client.query(`DELETE FROM usuarios WHERE barbearia_id=$1`, [barbearia_id]);
      await client.query(`DELETE FROM subscriptions WHERE barbearia_id=$1`, [barbearia_id]);
      await client.query(`DELETE FROM barbearias WHERE id=$1`, [barbearia_id]);
      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
    await supabase.auth.admin.deleteUser(req.user.id);
    res.status(204).send();
  } catch (e) { next(e); }
}

module.exports = { getInfoConta, deslogarTodos, excluirConta };
```

- [ ] **Step 2: Verificar se supabaseClient está exportado no utils**

Verificar se existe `backend/src/utils/supabaseClient.js`. Se não existir, criar:

```js
// backend/src/utils/supabaseClient.js
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

module.exports = { supabase };
```

- [ ] **Step 3: Criar contaRoutes.js**

```js
// backend/src/modules/conta/contaRoutes.js
const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../../middlewares/auth');
const ctrl = require('./contaController');

router.get('/', authMiddleware, ctrl.getInfoConta);
router.post('/deslogar-todos', authMiddleware, ctrl.deslogarTodos);
router.delete('/', authMiddleware, ctrl.excluirConta);

module.exports = router;
```

- [ ] **Step 4: Montar em server.js**

```js
const contaRoutes = require('./modules/conta/contaRoutes');
app.use('/conta', contaRoutes);
```

- [ ] **Step 5: Commit**

```bash
git add src/modules/conta/ src/utils/supabaseClient.js src/server.js
git commit -m "feat: add account info, logout-all, and delete account endpoints"
```

---

## Task 10: Fechar Agenda (Bloqueios de Horário)

**Files:**
- Modify: `backend/src/modules/schedule/scheduleRoutes.js`
- Modify: `backend/src/modules/schedule/scheduleController.js`
- Modify: `backend/src/modules/schedule/scheduleRepository.js`

- [ ] **Step 1: Adicionar queries de bloqueios em scheduleRepository.js**

```js
// scheduleRepository.js — adicionar

async function criarBloqueio(barbearia_id, { barbeiro_id, data, inicio, fim, descricao, recorrente }) {
  const { rows } = await pool.query(
    `INSERT INTO horarios_bloqueados (barbearia_id, barbeiro_id, data, inicio, fim, descricao, recorrente)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [barbearia_id, barbeiro_id, data, inicio, fim, descricao, recorrente || false]
  );
  return rows[0];
}

async function getBloqueiosDoDia(barbearia_id, data, barbeiro_id) {
  const where = barbeiro_id
    ? `WHERE barbearia_id=$1 AND data=$2 AND barbeiro_id=$3`
    : `WHERE barbearia_id=$1 AND data=$2`;
  const params = barbeiro_id ? [barbearia_id, data, barbeiro_id] : [barbearia_id, data];
  const { rows } = await pool.query(`SELECT * FROM horarios_bloqueados ${where}`, params);
  return rows;
}

async function excluirBloqueio(id, barbearia_id) {
  await pool.query(
    `DELETE FROM horarios_bloqueados WHERE id=$1 AND barbearia_id=$2`,
    [id, barbearia_id]
  );
}

module.exports = {
  ...module.exports,
  criarBloqueio,
  getBloqueiosDoDia,
  excluirBloqueio,
};
```

- [ ] **Step 2: Adicionar controllers de bloqueios em scheduleController.js**

```js
// scheduleController.js — adicionar

async function criarBloqueioController(req, res, next) {
  try {
    const { barbeiro_id, data, inicio, fim, descricao, recorrente } = req.body;
    if (!data || !inicio || !fim) throw new AppError('data, inicio e fim são obrigatórios', 400);
    const bloqueio = await scheduleRepo.criarBloqueio(req.user.barbearia_id, {
      barbeiro_id: barbeiro_id || req.user.id,
      data, inicio, fim, descricao, recorrente
    });
    res.status(201).json(bloqueio);
  } catch (e) { next(e); }
}

async function getBloqueiosController(req, res, next) {
  try {
    const { data, barbeiro_id } = req.query;
    if (!data) throw new AppError('data é obrigatório', 400);
    const bloqueios = await scheduleRepo.getBloqueiosDoDia(req.user.barbearia_id, data, barbeiro_id);
    res.json(bloqueios);
  } catch (e) { next(e); }
}

async function excluirBloqueioController(req, res, next) {
  try {
    await scheduleRepo.excluirBloqueio(req.params.id, req.user.barbearia_id);
    res.status(204).send();
  } catch (e) { next(e); }
}
```

- [ ] **Step 3: Adicionar rotas de bloqueios em scheduleRoutes.js**

```js
router.get('/bloqueios', authMiddleware, checkSubscription, getBloqueiosController);
router.post('/bloqueios', authMiddleware, checkSubscription, criarBloqueioController);
router.delete('/bloqueios/:id', authMiddleware, checkSubscription, excluirBloqueioController);
```

- [ ] **Step 4: Commit**

```bash
git add src/modules/schedule/
git commit -m "feat: add blocked time slots (fechar agenda)"
```

---

## Task 11: Clientes Banidos + Agendamentos Cancelados + Recorrências

**Files:**
- Modify: `backend/src/modules/barber/barberRoutes.js`
- Modify: `backend/src/modules/barber/barberController.js`
- Modify: `backend/src/modules/barber/barberRepository.js`
- Modify: `backend/src/modules/schedule/scheduleRoutes.js`
- Modify: `backend/src/modules/schedule/scheduleController.js`
- Modify: `backend/src/modules/schedule/scheduleRepository.js`

- [ ] **Step 1: Clientes banidos — queries em barberRepository.js**

```js
async function banirCliente(id, barbearia_id) {
  await pool.query(
    `UPDATE clientes SET banido=TRUE WHERE id=$1 AND barbearia_id=$2`,
    [id, barbearia_id]
  );
}

async function desbanirCliente(id, barbearia_id) {
  await pool.query(
    `UPDATE clientes SET banido=FALSE WHERE id=$1 AND barbearia_id=$2`,
    [id, barbearia_id]
  );
}

async function getClientesBanidos(barbearia_id) {
  const { rows } = await pool.query(
    `SELECT * FROM clientes WHERE barbearia_id=$1 AND banido=TRUE ORDER BY nome`,
    [barbearia_id]
  );
  return rows;
}

// Adicionar ao module.exports: banirCliente, desbanirCliente, getClientesBanidos
```

- [ ] **Step 2: Clientes banidos — controllers e rotas**

No `barberController.js`:
```js
async function banirClienteController(req, res, next) {
  try {
    await repo.banirCliente(req.params.id, req.user.barbearia_id);
    res.json({ ok: true });
  } catch (e) { next(e); }
}

async function desbanirClienteController(req, res, next) {
  try {
    await repo.desbanirCliente(req.params.id, req.user.barbearia_id);
    res.json({ ok: true });
  } catch (e) { next(e); }
}

async function getClientesBanidosController(req, res, next) {
  try {
    const clientes = await repo.getClientesBanidos(req.user.barbearia_id);
    res.json(clientes);
  } catch (e) { next(e); }
}
```

No `barberRoutes.js`:
```js
router.get('/clientes/banidos', authMiddleware, checkSubscription, getClientesBanidosController);
router.patch('/clientes/:id/banir', authMiddleware, checkSubscription, banirClienteController);
router.patch('/clientes/:id/desbanir', authMiddleware, checkSubscription, desbanirClienteController);
```

- [ ] **Step 3: Agendamentos cancelados — query em scheduleRepository.js**

```js
async function getAgendamentosCancelados(barbearia_id, barbeiro_id, busca) {
  const where = barbeiro_id
    ? `WHERE a.barbearia_id=$1 AND a.barbeiro_id=$2 AND a.status='CANCELADO'`
    : `WHERE a.barbearia_id=$1 AND a.status='CANCELADO'`;
  const params = barbeiro_id ? [barbearia_id, barbeiro_id] : [barbearia_id];

  let query = `
    SELECT a.*, c.nome as cliente_nome, s.nome as servico_nome, u.nome as barbeiro_nome
    FROM agendamentos a
    JOIN clientes c ON c.id = a.cliente_id
    JOIN servicos s ON s.id = a.servico_id
    LEFT JOIN usuarios u ON u.id = a.barbeiro_id
    ${where}
    ORDER BY a.inicio DESC LIMIT 100`;

  const { rows } = await pool.query(query, params);
  return rows;
}

// Adicionar ao module.exports: getAgendamentosCancelados
```

- [ ] **Step 4: Cancelados — controller e rota**

Em `scheduleController.js`:
```js
async function getCanceladosController(req, res, next) {
  try {
    const barbeiro_id = req.user.perfil === 'BARBEIRO' ? req.user.id : req.query.barbeiro_id;
    const agendamentos = await scheduleRepo.getAgendamentosCancelados(req.user.barbearia_id, barbeiro_id);
    res.json(agendamentos);
  } catch (e) { next(e); }
}
```

Em `scheduleRoutes.js`:
```js
router.get('/cancelados', authMiddleware, checkSubscription, getCanceladosController);
```

- [ ] **Step 5: Recorrências — query em scheduleRepository.js**

```js
async function getRecorrencias(barbearia_id, barbeiro_id) {
  const where = barbeiro_id
    ? `WHERE r.barbearia_id=$1 AND r.barbeiro_id=$2 AND r.ativa=TRUE`
    : `WHERE r.barbearia_id=$1 AND r.ativa=TRUE`;
  const params = barbeiro_id ? [barbearia_id, barbeiro_id] : [barbearia_id];
  const { rows } = await pool.query(
    `SELECT r.*, c.nome as cliente_nome, s.nome as servico_nome, u.nome as barbeiro_nome
     FROM recorrencias r
     JOIN clientes c ON c.id = r.cliente_id
     JOIN servicos s ON s.id = r.servico_id
     JOIN usuarios u ON u.id = r.barbeiro_id
     ${where} ORDER BY r.criado_em DESC`,
    params
  );
  return rows;
}

// Adicionar ao module.exports: getRecorrencias
```

- [ ] **Step 6: Recorrências — controller e rota**

Em `scheduleController.js`:
```js
async function getRecorrenciasController(req, res, next) {
  try {
    const barbeiro_id = req.user.perfil === 'BARBEIRO' ? req.user.id : req.query.barbeiro_id;
    const recorrencias = await scheduleRepo.getRecorrencias(req.user.barbearia_id, barbeiro_id);
    res.json(recorrencias);
  } catch (e) { next(e); }
}
```

Em `scheduleRoutes.js`:
```js
router.get('/recorrencias', authMiddleware, checkSubscription, getRecorrenciasController);
```

- [ ] **Step 7: Commit**

```bash
git add src/modules/barber/ src/modules/schedule/
git commit -m "feat: add banned clients, cancelled appointments, and recurrences endpoints"
```

---

## Task 12: Atualizar seedService para novos módulos

**Files:**
- Modify: `backend/src/modules/subscription/seedService.js`

- [ ] **Step 1: Adicionar seed de configurações, mensagens e link ao seedBarbearia**

Adicionar ao final da função `seedBarbearia` existente:

```js
// Seed configurações padrão
await client.query(
  `INSERT INTO configuracoes (barbearia_id) VALUES ($1) ON CONFLICT DO NOTHING`,
  [barbearia_id]
);

// Seed mensagens padrão
await client.query(
  `INSERT INTO mensagens_manuais (barbearia_id,
    lembrete, confirmacao, cancelamento, remarketing, link_agendamento, fila_espera)
   VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT DO NOTHING`,
  [
    barbearia_id,
    'Olá, {nome_cliente} tudo bem?\nSeu horário *{data_agendamento} às {hora_agendamento}* está confirmado!\n\n*{servicos}* - {valor_servicos}*',
    '*Agendamento realizado com sucesso pelo estabelecimento!*\n\nOlá {nome_cliente}, tudo bem?\n\nSeu horário *{data_agendamento} às {hora_agendamento}* está confirmado!\n\nEm caso de dúvidas, responda a essa mensagem!',
    '*Agendamento cancelado pelo estabelecimento!*\n\nOlá {nome_cliente}, tudo bem?\n\nSeu horário *{data_agendamento} às {hora_agendamento}* foi cancelado!\n\nEm caso de dúvidas, responda a essa mensagem!',
    'Olá, {nome_cliente}! Sentimos sua falta. Que tal uma nova experiência conosco?\nConfira nossos serviços atualizados e agende sua visita:\n\n{link_agendamento}\n\nEsperamos você!',
    'Olá, tudo bem?\n\nSe deseja *agendar algum de nossos serviços* use nosso novo assistente pessoal abaixo, é rápido e fácil.\n\n✅ {link_agendamento}\n\nAguardo você aqui na(o) {nome_estabelecimento} 👊👊',
    'Olá, {nome_cliente}! O espaço na nossa agenda foi liberado e você pode agendar seu horário agora mesmo.\n\nClique no link para garantir seu atendimento:\n{link_agendamento}\n\nEstamos ansiosos para recebê-lo!'
  ]
);

// Seed link de agendamento (slug baseado no nome)
const slugBase = nomeBarbearia.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
await client.query(
  `INSERT INTO links_agendamento (barbearia_id, slug, online) VALUES ($1,$2,TRUE) ON CONFLICT DO NOTHING`,
  [barbearia_id, slugBase]
);
```

- [ ] **Step 2: Commit**

```bash
git add src/modules/subscription/seedService.js
git commit -m "feat: seed default configs, messages, and booking link on registration"
```

---

## Task 13: Verificação Final do Backend

- [ ] **Step 1: Reiniciar servidor e verificar sem erros**

```bash
cd /home/fabricio/git/app-in-barber/backend
npm run dev
```

Esperado: "Servidor rodando na porta 3000" sem erros de módulo.

- [ ] **Step 2: Testar fluxo completo de registro → todas as rotas**

```bash
# 1. Registrar novo usuário
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"nome":"João","nome_barbearia":"Barbearia João","email":"joao@test.com","senha":"123456","telefone":"11999999999"}'
# Salvar TOKEN da resposta

# 2. Buscar configurações (deve retornar defaults do seed)
curl http://localhost:3000/configuracoes -H "Authorization: Bearer $TOKEN"

# 3. Buscar mensagens
curl http://localhost:3000/mensagens -H "Authorization: Bearer $TOKEN"

# 4. Buscar link
curl http://localhost:3000/link -H "Authorization: Bearer $TOKEN"

# 5. Buscar faturamento
curl "http://localhost:3000/faturamento?mes=5&ano=2026" -H "Authorization: Bearer $TOKEN"

# 6. Buscar conta
curl http://localhost:3000/conta -H "Authorization: Bearer $TOKEN"
```

- [ ] **Step 3: Commit final**

```bash
git add .
git commit -m "chore: backend refactor complete — all InBarber modules implemented"
```
