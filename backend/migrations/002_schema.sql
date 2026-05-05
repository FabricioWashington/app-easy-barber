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
  frequencia TEXT NOT NULL,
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
