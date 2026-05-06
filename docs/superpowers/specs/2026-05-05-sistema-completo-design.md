# Design: Sistema Completo EasyBarber

**Data:** 2026-05-05  
**Escopo:** App mobile (serviços + produtos), backend rotas públicas, chatbot web de agendamento

---

## Visão Geral

O sistema tem duas interfaces: o **app mobile** usado pelo barbeiro para gerenciar seu negócio, e o **chatbot web** acessado pelo cliente via link para agendar. A ordem de implementação é B — app primeiro, depois backend público, depois chatbot web.

---

## Parte 1 — App Mobile: Serviços e Produtos

### ServiçosScreen

Tela acessível via drawer ("Serviços"). Lista todos os serviços da barbearia. Cada item mostra nome, duração em minutos e preço. Botão "+" no header abre um modal de criação. Toque em um item existente abre o mesmo modal em modo edição. Botão de lixeira (com confirmação via Alert) exclui o serviço.

**Modal de criação/edição:**
- Nome (obrigatório)
- Duração em minutos (obrigatório, numérico)
- Preço (R$, numérico)

**Endpoints usados:** `GET /servicos`, `POST /servicos`, `PATCH /servicos/:id`, `DELETE /servicos/:id`

Esses endpoints já existem e funcionam. Só falta a tela.

### ProdutosScreen

Mesma estrutura da ServiçosScreen. Cada item mostra nome, preço e quantidade em estoque. Modal de criação/edição com campos: nome, preço, quantidade e comissão (%).

**Endpoints usados:** `GET /produtos`, `POST /produtos`, `PATCH /produtos/:id`, `DELETE /produtos/:id`

Esses endpoints já existem e funcionam. Só falta a tela.

### Navegação

Ambas as telas entram no drawer (`DRAWER_ITEMS`) e como `Stack.Screen` no `AppNavigator`. Nenhuma reestruturação — só adicionar imports e rotas.

---

## Parte 2 — Backend: Rotas Públicas (sem autenticação)

Novo módulo `backend/src/modules/public/` com rotas identificadas pelo `slug` da barbearia. Nenhuma autenticação JWT — acesso público.

### Rotas

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/p/:slug` | Dados da barbearia (nome, foto, online). Retorna 404 se slug não existe ou `online=false`. |
| `GET` | `/p/:slug/servicos` | Lista serviços ativos com nome, preço, duração, foto_url. |
| `GET` | `/p/:slug/barbeiros?servico_id[]=uuid1&servico_id[]=uuid2` | Lista profissionais que executam **todos** os serviços informados (via `servicos_profissional`). Se nenhum `servico_id` for passado, retorna todos os profissionais ativos. |
| `GET` | `/p/:slug/slots?data=&servico_id[]=uuid1&servico_id[]=uuid2&barbeiro_id=` | Slots disponíveis para o barbeiro na data, considerando duração total somada dos serviços. Reutiliza `slotService` existente. |
| `POST` | `/p/:slug/agendar` | Cria ou encontra cliente por telefone, cria agendamento. Retorna agendamento com resumo. |
| `GET` | `/p/:slug/agendamentos?telefone=` | Agendamentos futuros do cliente filtrado por telefone. |
| `PATCH` | `/p/:slug/agendamentos/:id/cancelar` | Cancela agendamento. Verifica que o agendamento pertence à barbearia do slug. |

### Corpo do `POST /p/:slug/agendar`

```json
{
  "nome": "Fabricio",
  "email": "fabricio@email.com",
  "telefone": "+55 61 98187-0240",
  "servico_id": "uuid",
  "barbeiro_id": "uuid",
  "inicio": "2026-05-06T15:30:00"
}
```

- Se já existe cliente com esse telefone na barbearia, reutiliza o registro existente.
- Se não existe, cria novo cliente com nome, email e telefone.
- Criação do agendamento reutiliza `scheduleService.criarAgendamento` já existente.

### Rate Limiting

Rotas públicas recebem rate limit próprio: 30 requisições por IP por minuto para `GET`, 5 por IP por minuto para `POST /agendar`. Usa o `rateLimiter` já configurado, com instância separada para rotas públicas.

---

## Parte 3 — Chatbot Web

### Tecnologia

React (Vite) servido como build estático. O build é colocado em `backend/public/chat/` e o servidor Node serve o diretório com `express.static`. A URL de acesso é `chat.easybarber.com/:slug` (ou qualquer domínio configurado).

Sem bibliotecas UI externas — só React + CSS puro para manter bundle leve e carregamento rápido em mobile browser.

### Fluxo de estados

```
SAUDACAO
  → NOME          (input texto + Enviar)
  → EMAIL         (input email + Enviar + Pular)
  → SERVICO       (scroll horizontal de cards com checkbox, múltipla seleção → Enviar)
  → BARBEIRO      (aparece só se houver 2+ profissionais para os serviços selecionados)
  → SLOT          (chips de data horizontal + grid de horários)
  → TELEFONE      (input com seletor DDI + Enviar)
  → CONFIRMACAO   (resumo em balão + 3 botões)
  → MEUS_AGENDAMENTOS (lista de agendamentos futuros com cancelar)
```

**Regra do passo BARBEIRO:** após selecionar serviço(s), o sistema chama `GET /p/:slug/barbeiros?servico_id[]=...` com todos os serviços selecionados.
- 0 profissionais → exibe balão de erro "Ops... No momento não temos nenhum profissional para essa combinação de serviços" e retorna ao passo SERVICO sem mostrar seleção de barbeiro.
- 1 profissional → pula direto para SLOT com esse barbeiro fixado. O passo BARBEIRO **nunca é exibido**.
- 2+ profissionais → exibe o passo BARBEIRO para o cliente escolher.

**Múltiplos serviços:** a duração total para o slot é a soma das durações de todos os serviços selecionados. O backend busca profissionais que executam **todos** os serviços selecionados via `servicos_profissional`.

### Componentes

- **`ChatBubble`** — balão do bot (fundo âmbar `#D4A853`, texto escuro) e do usuário (fundo `#333`, texto claro). Animação de entrada suave (fade + slide up).
- **`TypingIndicator`** — três pontos pulsando enquanto o bot "digita" (delay de 600ms antes de cada mensagem do bot).
- **`InputField`** — input fixo no bottom com botão Enviar. Troca de tipo conforme o passo (text, email, tel).
- **`ServicePicker`** — scroll horizontal de cards. Cada card tem foto (placeholder se não tiver), nome, preço e duração. Toque seleciona/deseleciona com visual de checkbox e borda âmbar.
- **`BarberPicker`** — lista vertical de cards de profissional com avatar (inicial do nome), nome. Seleção única.
- **`SlotPicker`** — chips de data horizontais (hoje, amanhã, …) + grid 3 colunas de horários. Seleção de data recarrega os slots via API. Slot selecionado fica âmbar.
- **`PhoneInput`** — input com seletor de DDI (bandeira BR por padrão) + Enviar.
- **`ConfirmacaoView`** — balão de resumo ("Agendamento realizado: Corte & Barba - R$45, com Fabricio, qua 6 mai às 15:30") + 3 botões: Meus agendamentos, Novo agendamento, Salvar na agenda local.
- **`MeusAgendamentos`** — lista de cards com data, horário, serviço, profissional e preço. Botão CANCELAR vermelho em cada card com confirmação.
- **`SaveToCalendar`** — modal bottom sheet com opções Google Calendar e Apple Calendar. Gera link `.ics` para Apple e URL da Google Calendar API para Google.

### Visual

Tema dark idêntico ao app mobile:
- Fundo: `#0A0A0A`
- Surface: `#1C1C1C`
- Primário (âmbar): `#D4A853`
- Texto: `#F5F0E8`
- Texto secundário: `#888880`
- Border: `#2A2A2A`

Fonte: system-ui (sem Google Fonts para não depender de requisição externa).

### Estrutura de arquivos

```
backend/
  public/
    chat/           ← build do React (gerado por vite build)

chat/               ← código fonte React (raiz do projeto Vite)
  src/
    App.jsx
    components/
      ChatBubble.jsx
      TypingIndicator.jsx
      InputField.jsx
      ServicePicker.jsx
      BarberPicker.jsx
      SlotPicker.jsx
      PhoneInput.jsx
      ConfirmacaoView.jsx
      MeusAgendamentos.jsx
      SaveToCalendar.jsx
    hooks/
      useChat.js      ← máquina de estados do fluxo
      usePublicApi.js ← chamadas às rotas /p/:slug/*
    styles/
      theme.css
  vite.config.js
  package.json
```

O servidor Node adiciona:

```js
app.use('/chat', express.static(path.join(__dirname, '../public/chat')));
app.get('/chat/:slug', (req, res) => res.sendFile(path.join(__dirname, '../public/chat/index.html')));
```

---

## O que NÃO está no escopo

- Pagamento online pelo chatbot
- Notificações push ou WhatsApp
- Painel administrativo web (só app mobile)
- Autenticação do cliente (identificação apenas por telefone)
- Upload de foto de serviço pelo app (campo existe no backend, fica para depois)
