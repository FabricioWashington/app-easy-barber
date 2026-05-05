# Spec: Sidebar (Drawer) e Timeline de Horários na Agenda

**Data:** 2026-05-04  
**Status:** Aprovado

---

## Contexto

O app mobile (React Native/Expo) atualmente tem:
- `AgendaScreen` com FlatList de agendamentos de clientes
- Navegação por `BottomTabNavigator` com 3 abas (Agenda, NovoAgendamento, Clientes)
- Sem sidebar/drawer de navegação
- Blocos de "fechado" (almoço) aparecem misturados de forma inconsistente na agenda

O objetivo é:
1. Adicionar um drawer lateral (sidebar) com links para todas as seções do app
2. Mostrar os horários de funcionamento (bloco de almoço) como blocos visuais distintos no timeline da agenda

---

## Seção 1: Sidebar (Drawer Navigation)

### Estrutura de navegação

`AppNavigator.js` passa a envolver o `AppTabs` com um `DrawerNavigator` do `@react-navigation/drawer`.

```
AppNavigator
└── AuthenticatedApp
    └── DrawerNavigator         ← novo
        └── AppTabs (Agenda, NovoAgendamento, Clientes)
```

### Abertura do drawer

- O ícone de tesoura (`cut-outline`) no canto direito do header da `AgendaScreen` é substituído por um ícone de menu (hamburguer — `menu-outline`)
- Tocar no ícone chama `navigation.openDrawer()`
- Swipe da esquerda para a direita também abre (comportamento padrão do drawer)

### Visual do drawer

- Fundo: `colors.surface` (`#141414`)
- Logo "INBARBER" no topo, em dourado (`colors.primary`), mesma tipografia das telas existentes
- Itens em lista vertical, fonte tamanho 16, cor `colors.text`, espaçamento generoso
- Sem ícones nos itens (apenas texto, igual ao screenshot de referência)
- Fechamento: swipe para esquerda ou toque fora do drawer

### Itens e ações

| Item | Ação |
|---|---|
| Meu link | Navega para `MeuLinkScreen` (placeholder) |
| Clientes | Navega para `ClientesScreen` (já existe) |
| Cancelados | Navega para `CanceladosScreen` (placeholder) |
| Minhas recorrências | Navega para `RecorrenciasScreen` (placeholder) |
| Faturamento | Navega para `FaturamentoScreen` (placeholder) |
| Ajuda p/ configurar | Abre URL externa (WhatsApp ou site de suporte) |
| Reportar erro | Abre cliente de email com endereço de suporte |
| Avaliar app | Abre loja (App Store / Play Store via `expo-linking`) |
| Configurações | Navega para `ConfiguracoesScreen` (inclui editar horários) |

### Telas placeholder

Para itens sem tela implementada, criar `PlaceholderScreen` genérica que recebe o título via `route.params` e exibe o nome centralizado. Todas as telas novas usam essa mesma tela até implementação futura.

---

## Seção 2: Timeline de Horários na Agenda

### Fonte de dados

`barbeiroService.js` ganha a função:
```js
export const getHorarios = async () => (await api.get('/barber/horarios')).data;
```

A rota `/barber/horarios` já existe no backend (`barberRepository.getHorarios`), retorna array com `{ dia_semana, abertura, fechamento, almoco_inicio, almoco_fim }`.

### Lógica de montagem da lista

`AgendaScreen` faz duas chamadas em paralelo ao carregar/trocar de data:
1. `getAgenda(data)` — agendamentos do dia (já existente)
2. `getHorarios()` — horários de funcionamento

Com o `dia_semana` da data selecionada, filtra o horário correspondente e gera blocos especiais:

- Se `almoco_inicio` e `almoco_fim` existirem → adiciona item `{ type: 'horario_fechado', label: 'almoco', inicio: almoco_inicio, fim: almoco_fim }`

A lista final é a união de agendamentos + blocos de horário fechado, **ordenada por horário de início**.

### Tipos de item no FlatList

```js
// type: 'agendamento' → renderiza AgendaBloco (sem mudança)
// type: 'horario_fechado' → renderiza BlocoFechado (novo componente)
```

### Componente `BlocoFechado`

Props: `{ inicio, fim, onEditPress }`

Visual (igual ao screenshot):
- Card cinza arredondado, `borderRadius: 12`, fundo `colors.surfaceElevated`
- Linha superior: texto `"HH:MM - HH:MM"` à esquerda + ícone de lápis (`create-outline`) à direita
- Tocar no lápis chama `onEditPress` → navega para `ConfiguracoesScreen`
- Texto grande "Fechado" (`fontSize: 22, color: colors.textMuted`)
- Subtítulo "Horário de almoço configurado" (`fontSize: 13, color: colors.textSubtle`)
- Altura mínima proporcional à duração do bloco (mínimo 120px)

### `ConfiguracoesScreen`

Tela que exibe o formulário de horários de funcionamento (igual ao screenshot do formulário com dias da semana, toggle atendendo/não atendendo, campos de início/almoço/fim). Esta tela é acessível por:
- Drawer → Configurações
- Ícone de lápis no bloco fechado da agenda

---

## Arquivos a criar/modificar

| Arquivo | Operação |
|---|---|
| `mobile/src/navigation/AppNavigator.js` | Modificar — adicionar DrawerNavigator |
| `mobile/src/screens/AgendaScreen.js` | Modificar — integrar horários + ícone menu |
| `mobile/src/components/BlocoFechado.js` | Criar — bloco visual de horário fechado |
| `mobile/src/services/barbeiroService.js` | Criar/modificar — adicionar `getHorarios()` |
| `mobile/src/screens/ConfiguracoesScreen.js` | Criar — formulário de horários |
| `mobile/src/screens/PlaceholderScreen.js` | Criar — tela genérica para itens do drawer |

---

## Dependências necessárias

- `@react-navigation/drawer`
- `react-native-gesture-handler` (provavelmente já instalado)
- `react-native-reanimated` (provavelmente já instalado)

Verificar `package.json` antes de instalar.
