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
