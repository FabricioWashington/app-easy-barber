# Mobile Refactor — InBarber Visual & Feature Parity

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesenhar completamente o app React Native/Expo para ser visualmente idêntico ao InBarber, incluindo todas as telas novas: agenda redesenhada, configurações, serviços, profissionais, produtos, mensagens manuais, link de agendamento, faturamento, clientes, cancelados, recorrências, conta e paywall.

**Architecture:** Manter a estrutura de pastas existente (`screens/`, `components/`, `services/`, `hooks/`). Adicionar drawer navigator (menu lateral) ao lado do stack existente. Cada nova tela tem seu próprio arquivo em `screens/`. Novos serviços de API em `services/`. O tema de cores existente é atualizado para corresponder exatamente ao InBarber (fundo preto, laranja/cobre como accent, cinza escuro para cards).

**Tech Stack:** React Native 0.81, Expo 54, React Navigation 6 (Stack + Drawer + Bottom Tabs), @expo/vector-icons (Ionicons, MaterialIcons), date-fns, AsyncStorage.

---

## Paleta de Cores do InBarber (referência das fotos)

```js
// Cores extraídas das screenshots
background: '#0D0D0D'        // preto profundo
surface: '#1A1A1A'           // cinza escuro (cards)
surface2: '#242424'          // cinza médio (inputs)
border: '#2E2E2E'            // bordas sutis
primary: '#C8853A'           // laranja/cobre (botões principais, accent)
primaryDark: '#A06828'       // laranja escuro (pressed state)
text: '#FFFFFF'              // branco puro (títulos)
textSecondary: '#A0A0A0'     // cinza claro (labels)
textMuted: '#606060'         // cinza (placeholder)
success: '#4CAF50'           // verde (ATENDENDO, ONLINE, HABILITADAS)
danger: '#E53935'            // vermelho (excluir conta)
warning: '#FF9800'           // laranja (trial warning)
badge: '#2E7D32'             // verde escuro (badges tipo "ONLINE")
```

---

## Mapa de Arquivos

### Novos serviços
```
mobile/src/services/servicoService.js         (modificar — adicionar CRUD)
mobile/src/services/barbeiroService.js        (modificar — adicionar CRUD + horários)
mobile/src/services/clienteService.js         (modificar — adicionar ban/unban)
mobile/src/services/produtoService.js         (criar)
mobile/src/services/mensagensService.js       (criar)
mobile/src/services/configuracoesService.js   (criar)
mobile/src/services/linkService.js            (criar)
mobile/src/services/faturamentoService.js     (criar)
mobile/src/services/contaService.js           (criar)
mobile/src/services/agendaService.js          (modificar — cancelados, recorrências, bloqueios)
```

### Tema
```
mobile/src/theme/colors.js                    (atualizar paleta)
```

### Componentes reutilizáveis novos
```
mobile/src/components/Header.js               (header com back button padrão InBarber)
mobile/src/components/Campo.js                (input field com label padrão)
mobile/src/components/BotaoPrimario.js        (botão laranja full-width)
mobile/src/components/CardItem.js             (item de lista com drag handle e ações)
mobile/src/components/Toggle.js               (toggle switch com label)
mobile/src/components/BottomSheet.js          (modal bottom sheet genérico)
mobile/src/components/EstadoVazio.js          (estado vazio com imagem e texto)
```

### Telas redesenhadas
```
mobile/src/screens/AgendaScreen.js            (redesenho completo)
mobile/src/screens/NovoAgendamentoScreen.js   (redesenho completo)
mobile/src/screens/ClientesScreen.js          (redesenho + ban)
mobile/src/screens/PaywallScreen.js           (redesenho + PIX/Cartão igual ao InBarber)
mobile/src/screens/LoginScreen.js             (redesenho)
mobile/src/screens/RegisterScreen.js          (redesenho)
```

### Telas novas
```
mobile/src/screens/ConfiguracoesScreen.js     (hub: empresa, serviços, profissionais, assinatura)
mobile/src/screens/DadosEmpresaScreen.js      (editar dados da barbearia)
mobile/src/screens/ServicosScreen.js          (listar, criar, editar, excluir serviços)
mobile/src/screens/EditarServicoScreen.js     (formulário de edição)
mobile/src/screens/ProfissionaisScreen.js     (via ConfiguracoesScreen)
mobile/src/screens/CadastrarProfissionalScreen.js
mobile/src/screens/EditarProfissionalScreen.js
mobile/src/screens/ProdutosScreen.js
mobile/src/screens/MensagensScreen.js
mobile/src/screens/ConfiguracoesLinkScreen.js
mobile/src/screens/MeuLinkScreen.js
mobile/src/screens/FaturamentoScreen.js
mobile/src/screens/CanceladosScreen.js
mobile/src/screens/RecorrenciasScreen.js
mobile/src/screens/ClientesBanidosScreen.js
mobile/src/screens/FecharAgendaScreen.js
mobile/src/screens/ContaScreen.js
mobile/src/screens/AjudaScreen.js
mobile/src/screens/ReportarErroScreen.js
```

### Navegação
```
mobile/src/navigation/AppNavigator.js         (adicionar Drawer + todas as telas)
```

---

## Task 1: Atualizar Tema de Cores

**Files:**
- Modify: `mobile/src/theme/colors.js`

- [ ] **Step 1: Substituir o conteúdo completo do arquivo**

```js
// mobile/src/theme/colors.js
const colors = {
  background: '#0D0D0D',
  surface: '#1A1A1A',
  surface2: '#242424',
  surface3: '#2E2E2E',
  border: '#2E2E2E',
  borderLight: '#3A3A3A',

  primary: '#C8853A',
  primaryDark: '#A06828',
  primaryLight: '#D4A070',

  text: '#FFFFFF',
  textSecondary: '#A0A0A0',
  textMuted: '#606060',
  textInverse: '#0D0D0D',

  success: '#4CAF50',
  successBg: '#1B3A1C',
  danger: '#E53935',
  dangerBg: '#3A1B1B',
  warning: '#FF9800',
  warningBg: '#3A2A0A',

  badgeOnline: '#2E7D32',
  badgeHabilitado: '#1565C0',

  statusAgendado: '#C8853A',
  statusConfirmado: '#4CAF50',
  statusCancelado: '#555550',
  statusConcluido: '#5A7A8A',

  overlay: 'rgba(0,0,0,0.7)',
  shadow: 'rgba(0,0,0,0.5)',
};

export default colors;
```

- [ ] **Step 2: Commit**

```bash
git add mobile/src/theme/colors.js
git commit -m "feat(mobile): update color theme to match InBarber palette"
```

---

## Task 2: Componentes Base Reutilizáveis

**Files:**
- Create: `mobile/src/components/Header.js`
- Create: `mobile/src/components/Campo.js`
- Create: `mobile/src/components/BotaoPrimario.js`
- Create: `mobile/src/components/CardItem.js`
- Create: `mobile/src/components/Toggle.js`
- Create: `mobile/src/components/EstadoVazio.js`

- [ ] **Step 1: Criar Header.js**

```js
// mobile/src/components/Header.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../theme/colors';

export default function Header({ title, subtitle, onBack, rightIcon, onRightPress }) {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      {onBack && (
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
      )}
      <View style={styles.titleContainer}>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        <Text style={styles.title}>{title}</Text>
      </View>
      {rightIcon && (
        <TouchableOpacity style={styles.rightBtn} onPress={onRightPress}>
          <Ionicons name={rightIcon} size={24} color={colors.text} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 16,
    backgroundColor: colors.background,
  },
  backBtn: { marginRight: 12 },
  rightBtn: { marginLeft: 'auto' },
  titleContainer: { flex: 1 },
  subtitle: { fontSize: 13, color: colors.textSecondary, marginBottom: 2 },
  title: { fontSize: 28, fontWeight: '700', color: colors.text },
});
```

- [ ] **Step 2: Criar Campo.js**

```js
// mobile/src/components/Campo.js
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../theme/colors';

export default function Campo({
  label, value, onChangeText, placeholder, secureTextEntry,
  keyboardType, multiline, editable = true, style
}) {
  const [show, setShow] = useState(false);
  const isPassword = secureTextEntry;

  return (
    <View style={[styles.wrapper, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={styles.inputRow}>
        <TextInput
          style={[styles.input, multiline && styles.multiline, !editable && styles.disabled]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={isPassword && !show}
          keyboardType={keyboardType || 'default'}
          multiline={multiline}
          numberOfLines={multiline ? 4 : 1}
          editable={editable}
        />
        {isPassword && (
          <TouchableOpacity onPress={() => setShow(!show)} style={styles.eyeBtn}>
            <Ionicons name={show ? 'eye-off' : 'eye'} size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 12 },
  label: { fontSize: 12, color: colors.textSecondary, marginBottom: 6, letterSpacing: 0.5, textTransform: 'uppercase' },
  inputRow: { position: 'relative' },
  input: {
    backgroundColor: colors.surface2,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: colors.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  multiline: { height: 100, textAlignVertical: 'top' },
  disabled: { opacity: 0.5 },
  eyeBtn: { position: 'absolute', right: 14, top: 14 },
});
```

- [ ] **Step 3: Criar BotaoPrimario.js**

```js
// mobile/src/components/BotaoPrimario.js
import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import colors from '../theme/colors';

export default function BotaoPrimario({ label, onPress, loading, disabled, variant = 'primary', style }) {
  const bg = variant === 'danger' ? colors.danger : variant === 'secondary' ? colors.surface2 : colors.primary;
  return (
    <TouchableOpacity
      style={[styles.btn, { backgroundColor: bg }, (disabled || loading) && styles.disabled, style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading
        ? <ActivityIndicator color="#fff" />
        : <Text style={styles.label}>{label}</Text>
      }
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderRadius: 12,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { color: '#fff', fontSize: 15, fontWeight: '700', letterSpacing: 1 },
  disabled: { opacity: 0.5 },
});
```

- [ ] **Step 4: Criar Toggle.js**

```js
// mobile/src/components/Toggle.js
import React from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';
import colors from '../theme/colors';

export default function Toggle({ label, descricao, value, onValueChange }) {
  return (
    <View style={styles.row}>
      <View style={styles.texts}>
        <Text style={styles.label}>{label}</Text>
        {descricao && <Text style={styles.descricao}>{descricao}</Text>}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.surface3, true: colors.success }}
        thumbColor="#fff"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: 16,
    marginBottom: 8,
  },
  texts: { flex: 1, marginRight: 12 },
  label: { color: colors.text, fontSize: 15 },
  descricao: { color: colors.textSecondary, fontSize: 12, marginTop: 4 },
});
```

- [ ] **Step 5: Criar CardItem.js**

```js
// mobile/src/components/CardItem.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import colors from '../theme/colors';

export default function CardItem({ titulo, subtitulo, onEditar, onExcluir, rightText, rightColor }) {
  return (
    <View style={styles.row}>
      <MaterialIcons name="drag-indicator" size={20} color={colors.textMuted} style={{ marginRight: 8 }} />
      <View style={styles.texts}>
        <Text style={styles.titulo}>{titulo}</Text>
        {subtitulo && <Text style={styles.subtitulo}>{subtitulo}</Text>}
      </View>
      {rightText && <Text style={[styles.rightText, rightColor && { color: rightColor }]}>{rightText}</Text>}
      {onEditar && (
        <TouchableOpacity onPress={onEditar} style={styles.iconBtn}>
          <Ionicons name="pencil-outline" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      )}
      {onExcluir && (
        <TouchableOpacity onPress={onExcluir} style={styles.iconBtn}>
          <Ionicons name="trash-outline" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  texts: { flex: 1 },
  titulo: { color: colors.text, fontSize: 15 },
  subtitulo: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  rightText: { color: colors.primary, fontSize: 13, fontWeight: '600', marginRight: 8 },
  iconBtn: { padding: 6 },
});
```

- [ ] **Step 6: Criar EstadoVazio.js**

```js
// mobile/src/components/EstadoVazio.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors from '../theme/colors';

export default function EstadoVazio({ titulo, descricao }) {
  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>{titulo}</Text>
      {descricao && <Text style={styles.descricao}>{descricao}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  titulo: { color: colors.text, fontSize: 16, fontWeight: '600', textAlign: 'center', marginBottom: 8 },
  descricao: { color: colors.textSecondary, fontSize: 14, textAlign: 'center' },
});
```

- [ ] **Step 7: Commit**

```bash
git add mobile/src/components/
git commit -m "feat(mobile): add reusable base components (Header, Campo, BotaoPrimario, Toggle, CardItem, EstadoVazio)"
```

---

## Task 3: Novos Serviços de API

**Files:**
- Create: `mobile/src/services/produtoService.js`
- Create: `mobile/src/services/mensagensService.js`
- Create: `mobile/src/services/configuracoesService.js`
- Create: `mobile/src/services/linkService.js`
- Create: `mobile/src/services/faturamentoService.js`
- Create: `mobile/src/services/contaService.js`
- Modify: `mobile/src/services/servicoService.js`
- Modify: `mobile/src/services/barbeiroService.js`
- Modify: `mobile/src/services/clienteService.js`
- Modify: `mobile/src/services/agendaService.js`

- [ ] **Step 1: Criar produtoService.js**

```js
// mobile/src/services/produtoService.js
import api from './api';

export const getProdutos = () => api.get('/produtos').then(r => r.data);
export const criarProduto = (data) => api.post('/produtos', data).then(r => r.data);
export const atualizarProduto = (id, data) => api.patch(`/produtos/${id}`, data).then(r => r.data);
export const excluirProduto = (id) => api.delete(`/produtos/${id}`);
```

- [ ] **Step 2: Criar mensagensService.js**

```js
// mobile/src/services/mensagensService.js
import api from './api';

export const getMensagens = () => api.get('/mensagens').then(r => r.data);
export const salvarMensagens = (data) => api.patch('/mensagens', data).then(r => r.data);
export const resetarMensagem = (campo) => api.post(`/mensagens/reset/${campo}`).then(r => r.data);
```

- [ ] **Step 3: Criar configuracoesService.js**

```js
// mobile/src/services/configuracoesService.js
import api from './api';

export const getConfiguracoes = () => api.get('/configuracoes').then(r => r.data);
export const salvarConfiguracoes = (data) => api.patch('/configuracoes', data).then(r => r.data);
```

- [ ] **Step 4: Criar linkService.js**

```js
// mobile/src/services/linkService.js
import api from './api';

export const getLink = () => api.get('/link').then(r => r.data);
export const salvarLink = (data) => api.patch('/link', data).then(r => r.data);
```

- [ ] **Step 5: Criar faturamentoService.js**

```js
// mobile/src/services/faturamentoService.js
import api from './api';

export const getFaturamento = ({ mes, ano, barbeiro_id } = {}) =>
  api.get('/faturamento', { params: { mes, ano, barbeiro_id } }).then(r => r.data);
```

- [ ] **Step 6: Criar contaService.js**

```js
// mobile/src/services/contaService.js
import api from './api';

export const getInfoConta = () => api.get('/conta').then(r => r.data);
export const deslogarTodos = () => api.post('/conta/deslogar-todos').then(r => r.data);
export const excluirConta = () => api.delete('/conta');
```

- [ ] **Step 7: Atualizar servicoService.js**

Substituir o conteúdo completo por:
```js
// mobile/src/services/servicoService.js
import api from './api';

export const getServicos = () => api.get('/servicos').then(r => r.data);
export const criarServico = (data) => api.post('/servicos', data).then(r => r.data);
export const atualizarServico = (id, data) => api.patch(`/servicos/${id}`, data).then(r => r.data);
export const excluirServico = (id) => api.delete(`/servicos/${id}`);
export const reordenarServicos = (ordens) => api.patch('/servicos/reordenar', { ordens }).then(r => r.data);
```

- [ ] **Step 8: Atualizar barbeiroService.js**

```js
// mobile/src/services/barbeiroService.js
import api from './api';

export const getBarbeiros = () => api.get('/barbeiros').then(r => r.data);
export const criarBarbeiro = (data) => api.post('/barbeiros', data).then(r => r.data);
export const atualizarBarbeiro = (id, data) => api.patch(`/barbeiros/${id}`, data).then(r => r.data);
export const excluirBarbeiro = (id) => api.delete(`/barbeiros/${id}`);
export const getHorariosBarbeiro = (id) => api.get(`/barbeiros/${id}/horarios`).then(r => r.data);
export const setHorariosBarbeiro = (id, horarios) => api.patch(`/barbeiros/${id}/horarios`, { horarios }).then(r => r.data);
export const getServicosBarbeiro = (id) => api.get(`/barbeiros/${id}/servicos`).then(r => r.data);
export const setServicosBarbeiro = (id, servico_ids) => api.patch(`/barbeiros/${id}/servicos`, { servico_ids }).then(r => r.data);
```

- [ ] **Step 9: Atualizar clienteService.js**

```js
// mobile/src/services/clienteService.js
import api from './api';

export const getClientes = (busca) => api.get('/clientes', { params: { busca } }).then(r => r.data);
export const createCliente = (data) => api.post('/clientes', data).then(r => r.data);
export const getHistorico = (id) => api.get(`/clientes/${id}/historico`).then(r => r.data);
export const getClientesBanidos = () => api.get('/clientes/banidos').then(r => r.data);
export const banirCliente = (id) => api.patch(`/clientes/${id}/banir`).then(r => r.data);
export const desbanirCliente = (id) => api.patch(`/clientes/${id}/desbanir`).then(r => r.data);
```

- [ ] **Step 10: Atualizar agendaService.js**

```js
// mobile/src/services/agendaService.js
import api from './api';

export const getAgenda = (data) => api.get('/agenda', { params: { data } }).then(r => r.data);
export const getSlots = (data, barbeiro_id, servico_id) =>
  api.get('/agenda/slots', { params: { data, barbeiro_id, servico_id } }).then(r => r.data);
export const getCancelados = (barbeiro_id) =>
  api.get('/cancelados', { params: { barbeiro_id } }).then(r => r.data);
export const getRecorrencias = (barbeiro_id) =>
  api.get('/recorrencias', { params: { barbeiro_id } }).then(r => r.data);
export const getBloqueios = (data, barbeiro_id) =>
  api.get('/bloqueios', { params: { data, barbeiro_id } }).then(r => r.data);
export const criarBloqueio = (data) => api.post('/bloqueios', data).then(r => r.data);
export const excluirBloqueio = (id) => api.delete(`/bloqueios/${id}`);
```

- [ ] **Step 11: Commit**

```bash
git add mobile/src/services/
git commit -m "feat(mobile): add all API service modules"
```

---

## Task 4: Redesenho da AgendaScreen

**Files:**
- Modify: `mobile/src/screens/AgendaScreen.js`

- [ ] **Step 1: Substituir AgendaScreen.js completo**

```js
// mobile/src/screens/AgendaScreen.js
import React, { useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, FlatList, StyleSheet,
  RefreshControl, StatusBar, ScrollView
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { format, addDays, startOfWeek } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../hooks/useAuth';
import { getAgenda } from '../services/agendaService';
import { getSubscription } from '../services/subscriptionService';
import AgendaBloco from '../components/AgendaBloco';
import colors from '../theme/colors';

const DIAS_SEMANA = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'];

export default function AgendaScreen({ navigation }) {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [agendamentos, setAgendamentos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [subscription, setSubscription] = useState(null);
  const [weekStart, setWeekStart] = useState(() => {
    const s = startOfWeek(new Date(), { weekStartsOn: 1 });
    return s;
  });

  const semana = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const fetchAgenda = useCallback(async () => {
    setLoading(true);
    try {
      const [ag, sub] = await Promise.all([
        getAgenda(format(selectedDate, 'yyyy-MM-dd')),
        getSubscription(),
      ]);
      setAgendamentos(ag);
      setSubscription(sub);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useFocusEffect(useCallback(() => { fetchAgenda(); }, [fetchAgenda]));

  const hoje = format(new Date(), 'yyyy-MM-dd');
  const totalHoje = agendamentos.filter(a => format(selectedDate, 'yyyy-MM-dd') === hoje).length;
  const totalSemana = agendamentos.length;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.greeting}>Olá, {user?.nome?.split(' ')[0]}</Text>
          <Text style={styles.subGreeting}>Você está em sua agenda.</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconBtn}>
            <Ionicons name="eye-off-outline" size={22} color={colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.openDrawer()}>
            <Ionicons name="menu" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Semana navegação */}
      <View style={styles.weekNav}>
        <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
        <Text style={styles.weekLabel}>
          {format(weekStart, "dd MMM yyyy", { locale: ptBR })} à {format(addDays(weekStart, 6), "dd MMM yyyy", { locale: ptBR })}
        </Text>
        <TouchableOpacity onPress={() => setWeekStart(s => addDays(s, -7))}>
          <Ionicons name="chevron-back" size={20} color={colors.text} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setWeekStart(s => addDays(s, 7))}>
          <Ionicons name="chevron-forward" size={20} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Dias da semana */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.diasScroll}>
        {semana.map((dia, i) => {
          const isSelected = format(dia, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
          const isToday = format(dia, 'yyyy-MM-dd') === hoje;
          return (
            <TouchableOpacity
              key={i}
              style={[styles.diaBtn, isSelected && styles.diaBtnSelected]}
              onPress={() => setSelectedDate(dia)}
            >
              <Text style={[styles.diaNome, isSelected && styles.diaTextoSelected]}>{DIAS_SEMANA[i]}</Text>
              <Text style={[styles.diaNum, isSelected && styles.diaTextoSelected]}>
                {format(dia, 'dd')}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Cards de resumo */}
      <View style={styles.cardsRow}>
        <View style={[styles.card, styles.cardPrimary]}>
          <View style={styles.cardTop}>
            <Text style={styles.cardDate}>{format(selectedDate, "dd MMM", { locale: ptBR })}</Text>
            <MaterialCommunityIcons name="currency-brl" size={14} color="#fff" />
            <Text style={styles.cardValue}>R$ 0,00</Text>
          </View>
          <Text style={styles.cardCount}>{totalHoje}</Text>
          <MaterialCommunityIcons name="seat-recline-extra" size={32} color="rgba(255,255,255,0.3)" style={styles.cardIcon} />
        </View>
        <View style={[styles.card, styles.cardSecondary]}>
          <View style={styles.cardTop}>
            <Text style={[styles.cardDate, { color: colors.textSecondary }]}>Esta semana</Text>
            <MaterialCommunityIcons name="currency-brl" size={14} color={colors.textSecondary} />
            <Text style={[styles.cardValue, { color: colors.textSecondary }]}>R$ 0,00</Text>
          </View>
          <Text style={[styles.cardCount, { color: colors.text }]}>{totalSemana}</Text>
          <MaterialCommunityIcons name="seat-recline-extra" size={32} color={colors.surface3} style={styles.cardIcon} />
        </View>
      </View>

      {/* Lista de agendamentos (timeline) */}
      <FlatList
        data={agendamentos}
        keyExtractor={item => item.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchAgenda} tintColor={colors.primary} />}
        renderItem={({ item }) => (
          <AgendaBloco
            agendamento={item}
            mostrarBarbeiro={user?.perfil === 'ADMIN'}
            onPress={() => {}}
          />
        )}
        ListEmptyComponent={!loading && (
          <View style={styles.emptyHora}>
            <Text style={styles.emptyHoraText}>09:00</Text>
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 120 }}
      />

      {/* Botão Novo Agendamento */}
      <View style={styles.fab}>
        <TouchableOpacity style={styles.fabBtn} onPress={() => navigation.navigate('NovoAgendamento')}>
          <Ionicons name="lock-closed" size={18} color={colors.text} />
          <Text style={styles.fabLabel}>Novo Agendamento</Text>
          <Ionicons name="arrow-forward" size={18} color={colors.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: 20, paddingTop: 55, paddingBottom: 8 },
  headerLeft: {},
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  iconBtn: { marginLeft: 12 },
  greeting: { fontSize: 20, fontWeight: '700', color: colors.text },
  subGreeting: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  weekNav: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, gap: 6, marginBottom: 12 },
  weekLabel: { flex: 1, fontSize: 13, color: colors.textSecondary },
  diasScroll: { paddingHorizontal: 12, marginBottom: 16 },
  diaBtn: {
    width: 44, alignItems: 'center', paddingVertical: 8,
    borderRadius: 10, marginHorizontal: 3,
    backgroundColor: colors.surface,
  },
  diaBtnSelected: { backgroundColor: colors.primary },
  diaNome: { fontSize: 11, color: colors.textSecondary, fontWeight: '600' },
  diaNum: { fontSize: 16, color: colors.text, fontWeight: '700', marginTop: 4 },
  diaTextoSelected: { color: '#fff' },
  cardsRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 12, marginBottom: 16 },
  card: { flex: 1, borderRadius: 12, padding: 16, minHeight: 90 },
  cardPrimary: { backgroundColor: colors.primary },
  cardSecondary: { backgroundColor: colors.surface },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 8 },
  cardDate: { fontSize: 13, color: 'rgba(255,255,255,0.8)', fontWeight: '600', flex: 1 },
  cardValue: { fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  cardCount: { fontSize: 40, fontWeight: '700', color: '#fff' },
  cardIcon: { position: 'absolute', bottom: 12, right: 12 },
  emptyHora: { paddingHorizontal: 20, paddingTop: 16 },
  emptyHoraText: { fontSize: 12, color: colors.textMuted },
  fab: {
    position: 'absolute', bottom: 32, left: 20, right: 20,
  },
  fabBtn: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fabLabel: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
```

- [ ] **Step 2: Commit**

```bash
git add mobile/src/screens/AgendaScreen.js
git commit -m "feat(mobile): redesign AgendaScreen to match InBarber"
```

---

## Task 5: Tela de Configurações (Hub)

**Files:**
- Create: `mobile/src/screens/ConfiguracoesScreen.js`

- [ ] **Step 1: Criar ConfiguracoesScreen.js**

```js
// mobile/src/screens/ConfiguracoesScreen.js
import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../hooks/useAuth';
import colors from '../theme/colors';

function ItemMenu({ icon, label, badge, onPress }) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <Ionicons name={icon} size={20} color={colors.textSecondary} style={{ marginRight: 14 }} />
      <Text style={styles.menuLabel}>{label}</Text>
      {badge && (
        <View style={[styles.badge, badge === 'ONLINE' ? styles.badgeGreen : styles.badgeBlue]}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      )}
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} style={{ marginLeft: 'auto' }} />
    </TouchableOpacity>
  );
}

export default function ConfiguracoesScreen({ navigation }) {
  const { user, logout } = useAuth();

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Cabeçalho da empresa */}
      <View style={styles.empresaHeader}>
        <View style={styles.empresaInfo}>
          <Text style={styles.empresaLabel}>DADOS DA EMPRESA</Text>
          <TouchableOpacity onPress={() => navigation.navigate('DadosEmpresa')}>
            <Text style={styles.editarLink}>EDITAR</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.empresaNome}>{user?.nome_barbearia || 'Barbearia'}</Text>
        <Text style={styles.empresaTelefone}>{user?.telefone || ''}</Text>
      </View>

      {/* Serviços */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>SERVIÇOS</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Servicos')}>
            <Text style={styles.editarLink}>EDITAR</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.addCard} onPress={() => navigation.navigate('Servicos')}>
          <Ionicons name="add" size={24} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Profissionais */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>PROFISSIONAIS</Text>
        </View>
        <TouchableOpacity style={styles.addCard} onPress={() => navigation.navigate('CadastrarProfissional')}>
          <Ionicons name="add" size={24} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Assinatura */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>ASSINATURA</Text>
        <TouchableOpacity style={styles.assinaturaCard} onPress={() => navigation.navigate('Paywall')}>
          <Text style={styles.assinaturaStatus}>Em aberto</Text>
          <Text style={styles.assinaturaDesc}>PIX em processamento</Text>
        </TouchableOpacity>
      </View>

      {/* Menu de configurações */}
      <Text style={styles.sectionLabel} style={{ paddingHorizontal: 20, marginTop: 16, marginBottom: 8 }}>
        CONFIGURAÇÕES ADICIONAIS
      </Text>
      <View style={styles.menuCard}>
        <ItemMenu icon="options-outline" label="CONFIGURAÇÕES GERAIS" onPress={() => navigation.navigate('ConfiguracoesGerais')} />
        <ItemMenu icon="link-outline" label="LINK DE AGENDAMENTO" badge="ONLINE" onPress={() => navigation.navigate('MeuLink')} />
        <ItemMenu icon="bag-outline" label="PRODUTOS" onPress={() => navigation.navigate('Produtos')} />
        <ItemMenu icon="logo-whatsapp" label="MENSAGENS MANUAIS" onPress={() => navigation.navigate('Mensagens')} />
        <ItemMenu icon="person-remove-outline" label="CLIENTES BANIDOS" onPress={() => navigation.navigate('ClientesBanidos')} />
        <ItemMenu icon="notifications-outline" label="NOTIFICAÇÕES" badge="HABILITADAS" onPress={() => {}} />
        <ItemMenu icon="information-circle-outline" label="CONTA" onPress={() => navigation.navigate('Conta')} />
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerNome}>{user?.nome}</Text>
        <Text style={styles.footerEmail}>{user?.email}</Text>
        <TouchableOpacity style={styles.sairBtn} onPress={logout}>
          <Text style={styles.sairLabel}>Sair</Text>
          <Ionicons name="arrow-forward" size={16} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  empresaHeader: { padding: 20, paddingTop: 60 },
  empresaInfo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  empresaLabel: { fontSize: 11, color: colors.textSecondary, letterSpacing: 1 },
  editarLink: { fontSize: 12, color: colors.primary, fontWeight: '700' },
  empresaNome: { fontSize: 26, fontWeight: '700', color: colors.text },
  empresaTelefone: { fontSize: 14, color: colors.textSecondary, marginTop: 4 },
  section: { paddingHorizontal: 20, marginBottom: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  sectionLabel: { fontSize: 11, color: colors.textSecondary, letterSpacing: 1, fontWeight: '600' },
  addCard: {
    width: 56, height: 80, backgroundColor: colors.surface,
    borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: colors.border, borderStyle: 'dashed',
  },
  assinaturaCard: { backgroundColor: colors.surface, borderRadius: 10, padding: 14 },
  assinaturaStatus: { color: colors.warning, fontWeight: '700' },
  assinaturaDesc: { color: colors.textSecondary, fontSize: 13, marginTop: 4 },
  menuCard: { backgroundColor: colors.surface, marginHorizontal: 20, borderRadius: 12, overflow: 'hidden' },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  menuLabel: { color: colors.text, fontSize: 14, flex: 1 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  badgeGreen: { backgroundColor: colors.badgeOnline },
  badgeBlue: { backgroundColor: colors.badgeHabilitado },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  footer: { marginTop: 32, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center' },
  footerNome: { fontWeight: '700', color: colors.text, fontSize: 15, flex: 1 },
  footerEmail: { color: colors.textSecondary, fontSize: 12 },
  sairBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  sairLabel: { color: colors.textSecondary, fontSize: 14 },
});
```

- [ ] **Step 2: Commit**

```bash
git add mobile/src/screens/ConfiguracoesScreen.js
git commit -m "feat(mobile): add ConfiguracoesScreen (settings hub)"
```

---

## Task 6: Telas de Serviços

**Files:**
- Create: `mobile/src/screens/ServicosScreen.js`
- Create: `mobile/src/screens/EditarServicoScreen.js`

- [ ] **Step 1: Criar ServicosScreen.js**

```js
// mobile/src/screens/ServicosScreen.js
import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  TextInput, Alert, ActivityIndicator
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getServicos, criarServico, excluirServico } from '../services/servicoService';
import CardItem from '../components/CardItem';
import BotaoPrimario from '../components/BotaoPrimario';
import Header from '../components/Header';
import Campo from '../components/Campo';
import colors from '../theme/colors';

export default function ServicosScreen({ navigation }) {
  const [servicos, setServicos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [nome, setNome] = useState('');
  const [duracao, setDuracao] = useState('');
  const [preco, setPreco] = useState('');
  const [salvando, setSalvando] = useState(false);

  const fetchServicos = useCallback(async () => {
    setLoading(true);
    try { setServicos(await getServicos()); }
    catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useFocusEffect(useCallback(() => { fetchServicos(); }, [fetchServicos]));

  const handleAdicionar = async () => {
    if (!nome.trim() || !duracao.trim()) {
      Alert.alert('Atenção', 'Nome e duração são obrigatórios.');
      return;
    }
    setSalvando(true);
    try {
      await criarServico({ nome, duracao_min: parseInt(duracao), preco: parseFloat(preco) || 0 });
      setNome(''); setDuracao(''); setPreco('');
      fetchServicos();
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível adicionar o serviço.');
    } finally { setSalvando(false); }
  };

  const handleExcluir = (id) => {
    Alert.alert('Excluir', 'Deseja mesmo apagar este serviço?', [
      { text: 'NÃO', style: 'cancel' },
      { text: 'SIM', style: 'destructive', onPress: async () => {
        await excluirServico(id);
        fetchServicos();
      }},
    ]);
  };

  return (
    <View style={styles.container}>
      <Header title="Serviços" subtitle="Cadastre e edite os serviços fornecidos pela empresa." onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        <Text style={styles.sectionLabel}>INSIRA UM NOVO SERVIÇO</Text>

        {/* Formulário */}
        <View style={styles.formRow}>
          <Campo label="NOME DO SERVIÇO" value={nome} onChangeText={setNome} placeholder="Ex: CORTE SOCIAL" style={{ flex: 1, marginRight: 8 }} />
        </View>
        <View style={styles.formRow}>
          <Campo label="DURAÇÃO (MIN)" value={duracao} onChangeText={setDuracao} keyboardType="numeric" style={{ flex: 1, marginRight: 8 }} />
          <Campo label="PREÇO" value={preco} onChangeText={setPreco} keyboardType="decimal-pad" placeholder="R$ 0,00" style={{ flex: 1 }} />
        </View>

        <BotaoPrimario label="ADICIONAR À LISTA" onPress={handleAdicionar} loading={salvando} style={{ marginBottom: 32 }} />

        <Text style={styles.sectionLabel}>LISTA DE SERVIÇOS</Text>
        {loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 20 }} />
        ) : servicos.length === 0 ? (
          <Text style={styles.emptyText}>Nenhum serviço cadastrado ainda.</Text>
        ) : (
          servicos.map(s => (
            <CardItem
              key={s.id}
              titulo={s.nome}
              subtitulo={`${s.duracao_min} min - R$ ${parseFloat(s.preco).toFixed(2)}`}
              onEditar={() => navigation.navigate('EditarServico', { servico: s })}
              onExcluir={() => handleExcluir(s.id)}
            />
          ))
        )}
      </ScrollView>

      <View style={styles.footer}>
        <BotaoPrimario label="SALVAR SERVIÇOS" onPress={fetchServicos} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  sectionLabel: { fontSize: 11, color: colors.textSecondary, letterSpacing: 1, marginBottom: 12, marginTop: 8 },
  formRow: { flexDirection: 'row' },
  emptyText: { color: colors.textSecondary, textAlign: 'center', marginTop: 20 },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, backgroundColor: colors.background },
});
```

- [ ] **Step 2: Criar EditarServicoScreen.js**

```js
// mobile/src/screens/EditarServicoScreen.js
import React, { useState } from 'react';
import { View, ScrollView, Alert, StyleSheet } from 'react-native';
import { atualizarServico } from '../services/servicoService';
import Header from '../components/Header';
import Campo from '../components/Campo';
import BotaoPrimario from '../components/BotaoPrimario';
import colors from '../theme/colors';

export default function EditarServicoScreen({ navigation, route }) {
  const { servico } = route.params;
  const [nome, setNome] = useState(servico.nome);
  const [duracao, setDuracao] = useState(String(servico.duracao_min));
  const [preco, setPreco] = useState(String(servico.preco));
  const [salvando, setSalvando] = useState(false);

  const handleSalvar = async () => {
    setSalvando(true);
    try {
      await atualizarServico(servico.id, { nome, duracao_min: parseInt(duracao), preco: parseFloat(preco) });
      navigation.goBack();
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível salvar as alterações.');
    } finally { setSalvando(false); }
  };

  return (
    <View style={styles.container}>
      <Header title="Editar serviços" subtitle="Edite o serviço selecionado e salve ao terminar." onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Campo label="NOME DO SERVIÇO" value={nome} onChangeText={setNome} style={{ flex: 1 }} />
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Campo label="DURAÇÃO (MIN)" value={duracao} onChangeText={setDuracao} keyboardType="numeric" style={{ flex: 1 }} />
          <Campo label="PREÇO" value={preco} onChangeText={setPreco} keyboardType="decimal-pad" style={{ flex: 1 }} />
        </View>
        <BotaoPrimario label="CONFIRMAR EDIÇÃO" onPress={handleSalvar} loading={salvando} style={{ marginTop: 16 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
});
```

- [ ] **Step 3: Commit**

```bash
git add mobile/src/screens/ServicosScreen.js mobile/src/screens/EditarServicoScreen.js
git commit -m "feat(mobile): add ServicosScreen and EditarServicoScreen"
```

---

## Task 7: Telas de Profissionais

**Files:**
- Create: `mobile/src/screens/CadastrarProfissionalScreen.js`
- Create: `mobile/src/screens/EditarProfissionalScreen.js`

- [ ] **Step 1: Criar CadastrarProfissionalScreen.js**

```js
// mobile/src/screens/CadastrarProfissionalScreen.js
import React, { useState } from 'react';
import { View, ScrollView, Alert, StyleSheet, Text } from 'react-native';
import { criarBarbeiro, setHorariosBarbeiro, setServicosBarbeiro } from '../services/barbeiroService';
import { getServicos } from '../services/servicoService';
import Header from '../components/Header';
import Campo from '../components/Campo';
import Toggle from '../components/Toggle';
import BotaoPrimario from '../components/BotaoPrimario';
import colors from '../theme/colors';

const DIAS = ['DOMINGO','SEGUNDA-FEIRA','TERÇA-FEIRA','QUARTA-FEIRA','QUINTA-FEIRA','SEXTA-FEIRA','SÁBADO'];

export default function CadastrarProfissionalScreen({ navigation }) {
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [comissao, setComissao] = useState('');
  const [isLider, setIsLider] = useState(false);
  const [podeApagar, setPodeApagar] = useState(false);
  const [podeContato, setPodeContato] = useState(false);
  const [salvando, setSalvando] = useState(false);

  const handleCadastrar = async () => {
    if (!nome.trim()) {
      Alert.alert('Atenção', 'Nome é obrigatório.');
      return;
    }
    setSalvando(true);
    try {
      await criarBarbeiro({
        nome, telefone, email,
        comissao_pct: parseInt(comissao) || 0,
        is_lider: isLider,
        pode_apagar_agendamento: podeApagar,
        pode_ver_contato_cliente: podeContato,
      });
      navigation.goBack();
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível cadastrar o profissional.');
    } finally { setSalvando(false); }
  };

  return (
    <View style={styles.container}>
      <Header title="Novo Profissional" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 120 }}>
        <Campo label="NOME DO PROFISSIONAL (APARECERÁ NA AGENDA)" value={nome} onChangeText={setNome} />
        <Campo label="TELEFONE DO PROFISSIONAL" value={telefone} onChangeText={setTelefone} keyboardType="phone-pad" />
        <Campo label="E-MAIL DO PROFISSIONAL" value={email} onChangeText={setEmail} keyboardType="email-address" />
        <Campo label="SENHA DO PROFISSIONAL" value={senha} onChangeText={setSenha} secureTextEntry />
        <Campo label="COMISSÃO (%)" value={comissao} onChangeText={setComissao} keyboardType="numeric" />

        <Toggle
          label="Este profissional é um líder?"
          descricao="Um líder pode visualizar, agendar e gerênciar a agenda de outros profissionais."
          value={isLider}
          onValueChange={setIsLider}
        />
        <Toggle
          label="Apagar agendamentos"
          descricao="Este profissional pode apagar agendamentos que já foram realizados em clientes?"
          value={podeApagar}
          onValueChange={setPodeApagar}
        />
        <Toggle
          label="Contato dos clientes"
          descricao="Este profissional pode entrar em contato, enviar lembretes ou ter acesso aos dados dos clientes cadastrados?"
          value={podeContato}
          onValueChange={setPodeContato}
        />
      </ScrollView>
      <View style={styles.footer}>
        <BotaoPrimario label="CADASTRAR" onPress={handleCadastrar} loading={salvando} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, backgroundColor: colors.background },
});
```

- [ ] **Step 2: Criar EditarProfissionalScreen.js**

```js
// mobile/src/screens/EditarProfissionalScreen.js
import React, { useState } from 'react';
import { View, ScrollView, Alert, StyleSheet, Switch, Text, TouchableOpacity } from 'react-native';
import { atualizarBarbeiro, setHorariosBarbeiro } from '../services/barbeiroService';
import Header from '../components/Header';
import Campo from '../components/Campo';
import Toggle from '../components/Toggle';
import BotaoPrimario from '../components/BotaoPrimario';
import colors from '../theme/colors';

const DIAS = ['DOMINGO','SEGUNDA-FEIRA','TERÇA-FEIRA','QUARTA-FEIRA','QUINTA-FEIRA','SEXTA-FEIRA','SÁBADO'];

export default function EditarProfissionalScreen({ navigation, route }) {
  const { barbeiro } = route.params;
  const [nome, setNome] = useState(barbeiro.nome);
  const [telefone, setTelefone] = useState(barbeiro.telefone || '');
  const [comissao, setComissao] = useState(String(barbeiro.comissao_pct || ''));
  const [isLider, setIsLider] = useState(barbeiro.is_lider || false);
  const [podeApagar, setPodeApagar] = useState(barbeiro.pode_apagar_agendamento || false);
  const [podeContato, setPodeContato] = useState(barbeiro.pode_ver_contato_cliente || false);
  const [salvando, setSalvando] = useState(false);

  const handleSalvar = async () => {
    setSalvando(true);
    try {
      await atualizarBarbeiro(barbeiro.id, {
        nome, telefone,
        comissao_pct: parseInt(comissao) || 0,
        is_lider: isLider,
        pode_apagar_agendamento: podeApagar,
        pode_ver_contato_cliente: podeContato,
      });
      navigation.goBack();
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível salvar as alterações.');
    } finally { setSalvando(false); }
  };

  return (
    <View style={styles.container}>
      <Header title="Editar Profissional" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 120 }}>
        <Campo label="NOME (APARECERÁ NA AGENDA)" value={nome} onChangeText={setNome} />
        <Campo label="TELEFONE" value={telefone} onChangeText={setTelefone} keyboardType="phone-pad" />
        <Campo label="COMISSÃO (%)" value={comissao} onChangeText={setComissao} keyboardType="numeric" />
        <Toggle label="Este profissional é um líder?" descricao="Um líder pode visualizar, agendar e gerênciar a agenda de outros profissionais." value={isLider} onValueChange={setIsLider} />
        <Toggle label="Apagar agendamentos" descricao="Este profissional pode apagar agendamentos que já foram realizados em clientes?" value={podeApagar} onValueChange={setPodeApagar} />
        <Toggle label="Contato dos clientes" descricao="Este profissional pode entrar em contato, enviar lembretes ou ter acesso aos dados dos clientes cadastrados?" value={podeContato} onValueChange={setPodeContato} />
      </ScrollView>
      <View style={styles.footer}>
        <BotaoPrimario label="SALVAR" onPress={handleSalvar} loading={salvando} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, backgroundColor: colors.background },
});
```

- [ ] **Step 3: Commit**

```bash
git add mobile/src/screens/CadastrarProfissionalScreen.js mobile/src/screens/EditarProfissionalScreen.js
git commit -m "feat(mobile): add professional registration and editing screens"
```

---

## Task 8: Telas de Produtos

**Files:**
- Create: `mobile/src/screens/ProdutosScreen.js`

- [ ] **Step 1: Criar ProdutosScreen.js**

```js
// mobile/src/screens/ProdutosScreen.js
import React, { useState, useCallback } from 'react';
import { View, ScrollView, Alert, StyleSheet, ActivityIndicator, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getProdutos, criarProduto, atualizarProduto, excluirProduto } from '../services/produtoService';
import Header from '../components/Header';
import Campo from '../components/Campo';
import BotaoPrimario from '../components/BotaoPrimario';
import CardItem from '../components/CardItem';
import colors from '../theme/colors';

export default function ProdutosScreen({ navigation }) {
  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [nome, setNome] = useState('');
  const [comissao, setComissao] = useState('');
  const [quantidade, setQuantidade] = useState('');
  const [preco, setPreco] = useState('');
  const [editandoId, setEditandoId] = useState(null);
  const [salvando, setSalvando] = useState(false);

  const fetchProdutos = useCallback(async () => {
    setLoading(true);
    try { setProdutos(await getProdutos()); }
    finally { setLoading(false); }
  }, []);

  useFocusEffect(useCallback(() => { fetchProdutos(); }, [fetchProdutos]));

  const handleAdicionar = async () => {
    if (!nome.trim()) { Alert.alert('Atenção', 'Nome é obrigatório.'); return; }
    setSalvando(true);
    try {
      if (editandoId) {
        await atualizarProduto(editandoId, { nome, comissao_pct: parseInt(comissao) || 0, quantidade: parseInt(quantidade) || 0, preco: parseFloat(preco) || 0 });
        setEditandoId(null);
      } else {
        await criarProduto({ nome, comissao_pct: parseInt(comissao) || 0, quantidade: parseInt(quantidade) || 0, preco: parseFloat(preco) || 0 });
      }
      setNome(''); setComissao(''); setQuantidade(''); setPreco('');
      fetchProdutos();
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível salvar o produto.');
    } finally { setSalvando(false); }
  };

  const handleEditar = (p) => {
    setEditandoId(p.id);
    setNome(p.nome);
    setComissao(String(p.comissao_pct));
    setQuantidade(String(p.quantidade));
    setPreco(String(p.preco));
  };

  const handleExcluir = (id) => {
    Alert.alert('Excluir', 'Deseja mesmo apagar este produto?\nAo confirmar, o produto será apagado da empresa e também dos profissionais que utilizam.', [
      { text: 'NÃO', style: 'cancel' },
      { text: 'SIM', style: 'destructive', onPress: async () => { await excluirProduto(id); fetchProdutos(); } },
    ]);
  };

  return (
    <View style={styles.container}>
      <Header title="Produtos" subtitle="Cadastre e edite os produtos fornecidos pela empresa." onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 120 }}>
        <Text style={styles.sectionLabel}>INSIRA UM NOVO PRODUTO</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Campo label="NOME DO PRODUTO" value={nome} onChangeText={setNome} placeholder="Ex: POMADA" style={{ flex: 1 }} />
          <Campo label="COMISSÃO (%)" value={comissao} onChangeText={setComissao} keyboardType="numeric" placeholder="Ex: 20%" style={{ flex: 1 }} />
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Campo label="QUANTIDADE (ESTOQUE)" value={quantidade} onChangeText={setQuantidade} keyboardType="numeric" placeholder="Ex: 100" style={{ flex: 1 }} />
          <Campo label="PREÇO" value={preco} onChangeText={setPreco} keyboardType="decimal-pad" placeholder="R$ 0,00" style={{ flex: 1 }} />
        </View>
        <BotaoPrimario label={editandoId ? "CONFIRMAR EDIÇÃO" : "ADICIONAR À LISTA"} onPress={handleAdicionar} loading={salvando} style={{ marginBottom: 32 }} />

        <Text style={styles.sectionLabel}>LISTA DE PRODUTOS</Text>
        {loading ? <ActivityIndicator color={colors.primary} /> : produtos.length === 0 ? (
          <Text style={styles.emptyText}>Adicione novos produtos e eles serão automaticamente listados aqui, facilitando a organização e edição, se necessário.</Text>
        ) : (
          produtos.map(p => (
            <CardItem
              key={p.id}
              titulo={p.nome}
              subtitulo={`${p.quantidade} un. - R$ ${parseFloat(p.preco).toFixed(2)}`}
              onEditar={() => handleEditar(p)}
              onExcluir={() => handleExcluir(p.id)}
            />
          ))
        )}
      </ScrollView>
      <View style={styles.footer}>
        <BotaoPrimario label="SALVAR PRODUTOS" onPress={fetchProdutos} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  sectionLabel: { fontSize: 11, color: colors.textSecondary, letterSpacing: 1, marginBottom: 12 },
  emptyText: { color: colors.textSecondary, textAlign: 'center', backgroundColor: colors.surface, borderRadius: 10, padding: 20 },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, backgroundColor: colors.background },
});
```

- [ ] **Step 2: Commit**

```bash
git add mobile/src/screens/ProdutosScreen.js
git commit -m "feat(mobile): add ProdutosScreen with CRUD"
```

---

## Task 9: Tela de Mensagens Manuais

**Files:**
- Create: `mobile/src/screens/MensagensScreen.js`

- [ ] **Step 1: Criar MensagensScreen.js**

```js
// mobile/src/screens/MensagensScreen.js
import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, Alert, StyleSheet, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getMensagens, salvarMensagens, resetarMensagem } from '../services/mensagensService';
import Header from '../components/Header';
import BotaoPrimario from '../components/BotaoPrimario';
import Campo from '../components/Campo';
import colors from '../theme/colors';

const CAMPOS = [
  { key: 'lembrete', label: 'LEMBRETE RÁPIDO DE AGENDAMENTO', desc: 'O texto personalizado será enviado manualmente para o cliente ao confirmar um agendamento.' },
  { key: 'confirmacao', label: 'CONFIRMAÇÃO DE AGENDAMENTO', desc: 'Mensagem enviada manualmente para o cliente confirmando que o agendamento foi realizado com sucesso.' },
  { key: 'cancelamento', label: 'CONFIRMAÇÃO DE CANCELAMENTO', desc: 'Mensagem enviada manualmente para o cliente informando que o agendamento foi cancelado.' },
  { key: 'remarketing', label: 'MENSAGEM DE REMARKETING', desc: 'Mensagem enviada manualmente para incentivar o cliente a realizar um novo agendamento.' },
  { key: 'link_agendamento', label: 'MENSAGEM DE LINK DE AGENDAMENTO', desc: 'Mensagem enviada manualmente para compartilhar um link direto para o cliente agendar um serviço.' },
  { key: 'fila_espera', label: 'MENSAGEM DE FILA DE ESPERA', desc: 'Mensagem enviada manualmente para informar o cliente que há um horário disponível na agenda.' },
];

export default function MensagensScreen({ navigation }) {
  const [mensagens, setMensagens] = useState({});
  const [salvando, setSalvando] = useState(false);

  useFocusEffect(useCallback(() => {
    getMensagens().then(setMensagens).catch(console.error);
  }, []));

  const handleSalvar = async () => {
    setSalvando(true);
    try { await salvarMensagens(mensagens); Alert.alert('Salvo', 'Mensagens salvas com sucesso.'); }
    catch (e) { Alert.alert('Erro', 'Não foi possível salvar.'); }
    finally { setSalvando(false); }
  };

  const handleResetar = async (campo) => {
    Alert.alert('Resetar', 'Deseja restaurar para o padrão?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Resetar', onPress: async () => {
        const updated = await resetarMensagem(campo);
        setMensagens(m => ({ ...m, [campo]: updated[campo] }));
      }},
    ]);
  };

  return (
    <View style={styles.container}>
      <Header title="Mensagens manuais" subtitle="Ajuste os campos abaixo para personalizar parâmetros e mensagens enviadas." onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 120 }}>
        {CAMPOS.map(c => (
          <View key={c.key} style={styles.bloco}>
            <View style={styles.blocoHeader}>
              <Text style={styles.blocoLabel}>{c.label}</Text>
              <TouchableOpacity onPress={() => handleResetar(c.key)}>
                <Text style={styles.resetarLink}>Resetar para o padrão</Text>
              </TouchableOpacity>
            </View>
            <Campo
              value={mensagens[c.key] || ''}
              onChangeText={v => setMensagens(m => ({ ...m, [c.key]: v }))}
              multiline
            />
            <Text style={styles.blocoDesc}>{c.desc}</Text>
          </View>
        ))}
      </ScrollView>
      <View style={styles.footer}>
        <BotaoPrimario label="SALVAR" onPress={handleSalvar} loading={salvando} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  bloco: { marginBottom: 24 },
  blocoHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  blocoLabel: { fontSize: 11, color: colors.textSecondary, letterSpacing: 0.5, flex: 1 },
  resetarLink: { fontSize: 12, color: colors.primary },
  blocoDesc: { fontSize: 12, color: colors.textMuted, marginTop: 6 },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, backgroundColor: colors.background },
});
```

- [ ] **Step 2: Commit**

```bash
git add mobile/src/screens/MensagensScreen.js
git commit -m "feat(mobile): add MensagensScreen"
```

---

## Task 10: Telas de Link, Faturamento, Conta, Cancelados, Recorrências, Clientes Banidos

**Files:**
- Create: `mobile/src/screens/MeuLinkScreen.js`
- Create: `mobile/src/screens/FaturamentoScreen.js`
- Create: `mobile/src/screens/ContaScreen.js`
- Create: `mobile/src/screens/CanceladosScreen.js`
- Create: `mobile/src/screens/RecorrenciasScreen.js`
- Create: `mobile/src/screens/ClientesBanidosScreen.js`

- [ ] **Step 1: Criar MeuLinkScreen.js**

```js
// mobile/src/screens/MeuLinkScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Share } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import { getLink, salvarLink } from '../services/linkService';
import Header from '../components/Header';
import colors from '../theme/colors';

export default function MeuLinkScreen({ navigation }) {
  const [link, setLink] = useState(null);

  useEffect(() => { getLink().then(setLink).catch(console.error); }, []);

  const url = link ? `https://chat.inbarberapp.com/${link.slug || ''}` : '';

  const handleCopiar = async () => {
    await Clipboard.setStringAsync(url);
    Alert.alert('Copiado!', 'Link copiado para a área de transferência.');
  };

  return (
    <View style={styles.container}>
      <Header title="Meu link" subtitle="Compartilhar" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Fale de sua agenda para seus clientes.</Text>
          <Text style={styles.cardDesc}>Compartilhe seu link com seus clientes para que eles possam realizar o agendamento dos serviços.</Text>

          <View style={styles.linkRow}>
            <Text style={styles.linkText} numberOfLines={1}>{url}</Text>
            <TouchableOpacity style={styles.copiarBtn} onPress={handleCopiar}>
              <Text style={styles.copiarLabel}>Copiar link</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.statusRow}>
            <View style={[styles.dot, link?.online ? styles.dotOnline : styles.dotOffline]} />
            <Text style={styles.statusText}>Seu link está <Text style={{ fontWeight: '700' }}>{link?.online ? 'online' : 'offline'}</Text></Text>
            <TouchableOpacity onPress={() => navigation.navigate('ConfiguracoesLink')}>
              <Text style={styles.configurarLink}>Configurar link</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.shareRow}>
            <TouchableOpacity style={styles.shareBtn}>
              <Ionicons name="logo-whatsapp" size={28} color="#25D366" />
              <Text style={styles.shareLabel}>WhatsApp</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.shareBtn}>
              <Ionicons name="qr-code-outline" size={28} color={colors.text} />
              <Text style={styles.shareLabel}>QRCode</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.shareBtn}>
              <Ionicons name="logo-facebook" size={28} color="#1877F2" />
              <Text style={styles.shareLabel}>Facebook</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.shareBtn} onPress={() => Share.share({ url })}>
              <Ionicons name="ellipsis-horizontal" size={28} color={colors.text} />
              <Text style={styles.shareLabel}>Mais</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  card: { backgroundColor: colors.primary, borderRadius: 16, padding: 20 },
  cardTitle: { fontSize: 17, fontWeight: '700', color: '#fff', marginBottom: 6 },
  cardDesc: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginBottom: 16 },
  linkRow: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 10, overflow: 'hidden', marginBottom: 12 },
  linkText: { flex: 1, padding: 12, color: '#333', fontSize: 13 },
  copiarBtn: { backgroundColor: colors.surface, padding: 12, justifyContent: 'center' },
  copiarLabel: { color: colors.text, fontWeight: '700', fontSize: 13 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 20 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotOnline: { backgroundColor: colors.success },
  dotOffline: { backgroundColor: colors.danger },
  statusText: { flex: 1, color: '#fff', fontSize: 13 },
  configurarLink: { color: 'rgba(255,255,255,0.8)', fontSize: 13, textDecorationLine: 'underline' },
  shareRow: { flexDirection: 'row', justifyContent: 'space-around' },
  shareBtn: { alignItems: 'center', gap: 6 },
  shareLabel: { color: '#fff', fontSize: 11 },
});
```

- [ ] **Step 2: Criar FaturamentoScreen.js**

```js
// mobile/src/screens/FaturamentoScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { getFaturamento } from '../services/faturamentoService';
import Header from '../components/Header';
import EstadoVazio from '../components/EstadoVazio';
import colors from '../theme/colors';

const MESES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];

export default function FaturamentoScreen({ navigation }) {
  const hoje = new Date();
  const [mes, setMes] = useState(hoje.getMonth() + 1);
  const [ano, setAno] = useState(hoje.getFullYear());
  const [dados, setDados] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    getFaturamento({ mes, ano })
      .then(setDados)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [mes, ano]);

  return (
    <View style={styles.container}>
      <Header title="Faturamento" subtitle="Analisar" onBack={() => navigation.goBack()} />
      <View style={styles.content}>
        <TouchableOpacity style={styles.mesBtn}>
          <Text style={styles.mesBtnText}>{MESES[mes - 1].toUpperCase()}</Text>
        </TouchableOpacity>
        {loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
        ) : !dados || dados.total_agendamentos === 0 ? (
          <EstadoVazio
            titulo="Você não possui dados para este período."
            descricao="Continue agendando e eles aparecerão aqui!"
          />
        ) : (
          <View style={styles.dadosContainer}>
            <Text style={styles.totalLabel}>R$ {parseFloat(dados.total_receita).toFixed(2)}</Text>
            <Text style={styles.totalSub}>{dados.total_agendamentos} agendamentos</Text>
            <Text style={styles.stat}>Ticket médio: R$ {parseFloat(dados.ticket_medio).toFixed(2)}</Text>
            <Text style={styles.stat}>Horas em atividade: {dados.horas_atividade}hrs</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, padding: 20 },
  mesBtn: { backgroundColor: colors.primary, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, alignSelf: 'flex-start', marginBottom: 20 },
  mesBtnText: { color: '#fff', fontWeight: '700' },
  dadosContainer: { alignItems: 'center', marginTop: 40 },
  totalLabel: { fontSize: 36, fontWeight: '700', color: colors.text },
  totalSub: { color: colors.textSecondary, marginTop: 8 },
  stat: { color: colors.textSecondary, marginTop: 6 },
});
```

- [ ] **Step 3: Criar ContaScreen.js**

```js
// mobile/src/screens/ContaScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getInfoConta, deslogarTodos, excluirConta } from '../services/contaService';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/Header';
import BotaoPrimario from '../components/BotaoPrimario';
import colors from '../theme/colors';
import { format } from 'date-fns';

export default function ContaScreen({ navigation }) {
  const { logout } = useAuth();
  const [info, setInfo] = useState(null);

  useEffect(() => { getInfoConta().then(setInfo).catch(console.error); }, []);

  const handleExcluir = () => {
    Alert.alert('Excluir conta', 'Antes de prosseguir, é importante ter certeza da sua decisão. Ao remover sua conta, todos os dados associados a ela serão permanentemente apagados.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'EXCLUIR', style: 'destructive', onPress: async () => {
        await excluirConta();
        logout();
      }},
    ]);
  };

  const handleDeslogar = () => {
    Alert.alert('Deslogar todos', 'Isso deslogará todos os profissionais do app.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'DESLOGAR', onPress: () => deslogarTodos() },
    ]);
  };

  return (
    <View style={styles.container}>
      <Header title="Informações da conta" subtitle="A baixo você pode acompanhar as informações atuais de sua conta." onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        {info && (
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Data de registro</Text>
              <Text style={styles.rowValue}>{info.data_registro ? format(new Date(info.data_registro), 'dd/MM/yyyy HH:mm') : '-'}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Profissionais</Text>
              <Text style={styles.rowValue}>{info.profissionais}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Serviços</Text>
              <Text style={styles.rowValue}>{info.servicos}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Chat</Text>
              <View style={[styles.badge, styles.badgeGreen]}><Text style={styles.badgeText}>Online</Text></View>
            </View>
            <View style={[styles.row, { borderBottomWidth: 0 }]}>
              <Text style={styles.rowLabel}>Deslogar profissionais</Text>
              <TouchableOpacity style={[styles.badge, styles.badgeGray]} onPress={handleDeslogar}>
                <Text style={styles.badgeText}>Deslogar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.deleteSection}>
          <View style={[styles.deleteIcon]}>
            <Ionicons name="trash" size={24} color="#fff" />
          </View>
          <Text style={styles.deleteTitle}>Exclusão da conta</Text>
          <Text style={styles.deleteDesc}>Antes de prosseguir, é importante ter certeza da sua decisão. Ao remover sua conta, todos os dados associados a ela serão permanentemente apagados.</Text>
          <BotaoPrimario label="EXCLUIR MINHA CONTA" onPress={handleExcluir} variant="danger" style={{ marginTop: 16 }} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  card: { backgroundColor: colors.surface, borderRadius: 12, marginBottom: 32, overflow: 'hidden' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  rowLabel: { color: colors.text, fontSize: 14 },
  rowValue: { color: colors.textSecondary, fontSize: 14 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  badgeGreen: { backgroundColor: colors.badgeOnline },
  badgeGray: { backgroundColor: colors.surface3 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  deleteSection: { alignItems: 'center', padding: 20 },
  deleteIcon: { width: 56, height: 56, borderRadius: 12, backgroundColor: colors.danger, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  deleteTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 8 },
  deleteDesc: { color: colors.textSecondary, textAlign: 'center', fontSize: 13 },
});
```

- [ ] **Step 4: Criar CanceladosScreen.js**

```js
// mobile/src/screens/CanceladosScreen.js
import React, { useState, useCallback } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getCancelados } from '../services/agendaService';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/Header';
import AgendaBloco from '../components/AgendaBloco';
import EstadoVazio from '../components/EstadoVazio';
import colors from '../theme/colors';

export default function CanceladosScreen({ navigation }) {
  const { user } = useAuth();
  const [cancelados, setCancelados] = useState([]);
  const [loading, setLoading] = useState(false);

  useFocusEffect(useCallback(() => {
    setLoading(true);
    getCancelados().then(setCancelados).catch(console.error).finally(() => setLoading(false));
  }, []));

  return (
    <View style={styles.container}>
      <Header title="Cancelados" subtitle="Agendamentos" onBack={() => navigation.goBack()} />
      <FlatList
        data={cancelados}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <AgendaBloco agendamento={item} mostrarBarbeiro={user?.perfil === 'ADMIN'} />}
        ListEmptyComponent={!loading && <EstadoVazio titulo="Não houve resultados para essa pesquisa." descricao="Pesquise por outro nome ou certifique-se que está tudo certo com os termos da pesquisa" />}
        contentContainerStyle={{ padding: 20, flexGrow: 1 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
});
```

- [ ] **Step 5: Criar RecorrenciasScreen.js**

```js
// mobile/src/screens/RecorrenciasScreen.js
import React, { useState, useCallback } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getRecorrencias } from '../services/agendaService';
import Header from '../components/Header';
import EstadoVazio from '../components/EstadoVazio';
import colors from '../theme/colors';

export default function RecorrenciasScreen({ navigation }) {
  const [recorrencias, setRecorrencias] = useState([]);

  useFocusEffect(useCallback(() => {
    getRecorrencias().then(setRecorrencias).catch(console.error);
  }, []));

  return (
    <View style={styles.container}>
      <Header title="Recorrências" subtitle="Minhas" onBack={() => navigation.goBack()} />
      <FlatList
        data={recorrencias}
        keyExtractor={item => item.id}
        renderItem={() => null}
        ListEmptyComponent={<EstadoVazio titulo="Você não possui agendamentos recorrentes." descricao="Crie um agendamento recorrente e ele aparecerá aqui!" />}
        contentContainerStyle={{ flexGrow: 1 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
});
```

- [ ] **Step 6: Criar ClientesBanidosScreen.js**

```js
// mobile/src/screens/ClientesBanidosScreen.js
import React, { useState, useCallback } from 'react';
import { View, FlatList, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getClientesBanidos, desbanirCliente } from '../services/clienteService';
import Header from '../components/Header';
import EstadoVazio from '../components/EstadoVazio';
import colors from '../theme/colors';

export default function ClientesBanidosScreen({ navigation }) {
  const [banidos, setBanidos] = useState([]);

  const fetchBanidos = useCallback(() => {
    getClientesBanidos().then(setBanidos).catch(console.error);
  }, []);

  useFocusEffect(useCallback(() => { fetchBanidos(); }, [fetchBanidos]));

  const handleDesbanir = (id) => {
    Alert.alert('Desbanir', 'Deseja desbanir este cliente?', [
      { text: 'Não', style: 'cancel' },
      { text: 'Sim', onPress: async () => { await desbanirCliente(id); fetchBanidos(); } },
    ]);
  };

  return (
    <View style={styles.container}>
      <Header title="Clientes banidos" subtitle="Lista de clientes banidos" onBack={() => navigation.goBack()} />
      <FlatList
        data={banidos}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.avatar}><Text style={styles.avatarText}>{item.nome[0]}</Text></View>
            <View style={styles.info}>
              <Text style={styles.nome}>{item.nome}</Text>
              <Text style={styles.tel}>{item.telefone}</Text>
            </View>
            <TouchableOpacity style={styles.desbanirBtn} onPress={() => handleDesbanir(item.id)}>
              <Text style={styles.desbanirText}>Desbanir</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={<EstadoVazio titulo="Você não possui clientes banidos." descricao="Ao banir um cliente, o mesmo aparecerá aqui com mais detalhes!" />}
        contentContainerStyle={{ padding: 20, flexGrow: 1 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avatarText: { color: colors.text, fontWeight: '700' },
  info: { flex: 1 },
  nome: { color: colors.text, fontWeight: '600' },
  tel: { color: colors.textSecondary, fontSize: 12 },
  desbanirBtn: { backgroundColor: colors.surface2, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  desbanirText: { color: colors.primary, fontWeight: '600', fontSize: 13 },
});
```

- [ ] **Step 7: Commit**

```bash
git add mobile/src/screens/MeuLinkScreen.js mobile/src/screens/FaturamentoScreen.js \
  mobile/src/screens/ContaScreen.js mobile/src/screens/CanceladosScreen.js \
  mobile/src/screens/RecorrenciasScreen.js mobile/src/screens/ClientesBanidosScreen.js
git commit -m "feat(mobile): add link, billing, account, cancelled, recurrences, and banned clients screens"
```

---

## Task 11: Tela de Fechar Agenda

**Files:**
- Create: `mobile/src/screens/FecharAgendaScreen.js`

- [ ] **Step 1: Criar FecharAgendaScreen.js**

```js
// mobile/src/screens/FecharAgendaScreen.js
import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
import { criarBloqueio } from '../services/agendaService';
import Header from '../components/Header';
import Campo from '../components/Campo';
import Toggle from '../components/Toggle';
import BotaoPrimario from '../components/BotaoPrimario';
import colors from '../theme/colors';

export default function FecharAgendaScreen({ navigation }) {
  const [data, setData] = useState('');
  const [inicio, setInicio] = useState('');
  const [fim, setFim] = useState('');
  const [descricao, setDescricao] = useState('');
  const [recorrente, setRecorrente] = useState(false);
  const [salvando, setSalvando] = useState(false);

  const handleFechar = async () => {
    if (!data || !inicio || !fim) {
      Alert.alert('Atenção', 'Data, início e fim são obrigatórios.');
      return;
    }
    setSalvando(true);
    try {
      await criarBloqueio({ data, inicio, fim, descricao, recorrente });
      navigation.goBack();
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível fechar o horário.');
    } finally { setSalvando(false); }
  };

  return (
    <View style={styles.container}>
      <Header title="Fechar agenda" subtitle="Preencha todos os campos para fechar um intervalo." onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 120 }}>
        <Campo label="QUAL DIA DESEJA FECHAR?" value={data} onChangeText={setData} placeholder="YYYY-MM-DD" />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Campo label="INÍCIO" value={inicio} onChangeText={setInicio} placeholder="09:00" style={{ flex: 1 }} />
          <Campo label="FIM" value={fim} onChangeText={setFim} placeholder="10:00" style={{ flex: 1 }} />
        </View>
        <Campo label="DESCRIÇÃO (OPCIONAL)" value={descricao} onChangeText={setDescricao} />
        <Toggle label="Repetir este fechamento" value={recorrente} onValueChange={setRecorrente} />
      </ScrollView>
      <View style={styles.footer}>
        <BotaoPrimario label="FECHAR HORÁRIO" onPress={handleFechar} loading={salvando} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, backgroundColor: colors.background },
});
```

- [ ] **Step 2: Commit**

```bash
git add mobile/src/screens/FecharAgendaScreen.js
git commit -m "feat(mobile): add FecharAgendaScreen"
```

---

## Task 12: Drawer Navigator (Menu Lateral)

**Files:**
- Modify: `mobile/src/navigation/AppNavigator.js`

- [ ] **Step 1: Instalar dependência do Drawer**

```bash
cd /home/fabricio/git/app-in-barber/mobile
npx expo install @react-navigation/drawer react-native-gesture-handler react-native-reanimated
```

Esperado: pacotes instalados sem erros.

- [ ] **Step 2: Substituir AppNavigator.js**

```js
// mobile/src/navigation/AppNavigator.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../hooks/useAuth';
import { useSubscription } from '../hooks/useSubscription';
import colors from '../theme/colors';

// Telas de autenticação
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';

// Telas principais
import AgendaScreen from '../screens/AgendaScreen';
import NovoAgendamentoScreen from '../screens/NovoAgendamentoScreen';
import ClientesScreen from '../screens/ClientesScreen';
import PaywallScreen from '../screens/PaywallScreen';

// Telas do drawer
import MeuLinkScreen from '../screens/MeuLinkScreen';
import CanceladosScreen from '../screens/CanceladosScreen';
import RecorrenciasScreen from '../screens/RecorrenciasScreen';
import FaturamentoScreen from '../screens/FaturamentoScreen';
import ClientesBanidosScreen from '../screens/ClientesBanidosScreen';
import ConfiguracoesScreen from '../screens/ConfiguracoesScreen';

// Telas de configurações
import ServicosScreen from '../screens/ServicosScreen';
import EditarServicoScreen from '../screens/EditarServicoScreen';
import ProdutosScreen from '../screens/ProdutosScreen';
import MensagensScreen from '../screens/MensagensScreen';
import CadastrarProfissionalScreen from '../screens/CadastrarProfissionalScreen';
import EditarProfissionalScreen from '../screens/EditarProfissionalScreen';
import ContaScreen from '../screens/ContaScreen';
import FecharAgendaScreen from '../screens/FecharAgendaScreen';

const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();

const SCREEN_OPTIONS = { headerShown: false, contentStyle: { backgroundColor: colors.background } };

function DrawerContent({ navigation }) {
  const { logout } = useAuth();
  const items = [
    { label: 'Meu link', screen: 'MeuLink' },
    { label: 'Clientes', screen: 'Clientes' },
    { label: 'Cancelados', screen: 'Cancelados' },
    { label: 'Minhas recorrências', screen: 'Recorrencias' },
    { label: 'Faturamento', screen: 'Faturamento' },
    { label: 'Ajuda p/ configurar', screen: 'Agenda' },
    { label: 'Reportar erro', screen: 'Agenda' },
    { label: 'Configurações', screen: 'Configuracoes' },
  ];
  return (
    <View style={drawerStyles.container}>
      <TouchableOpacity style={drawerStyles.closeBtn} onPress={() => navigation.closeDrawer()}>
        <Ionicons name="close" size={24} color={colors.text} />
      </TouchableOpacity>
      <Text style={drawerStyles.brand}>INBARBER</Text>
      {items.map(item => (
        <TouchableOpacity key={item.screen + item.label} style={drawerStyles.item} onPress={() => navigation.navigate(item.screen)}>
          <Text style={drawerStyles.itemLabel}>{item.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const drawerStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingTop: 60, paddingHorizontal: 30 },
  closeBtn: { marginBottom: 20 },
  brand: { fontSize: 28, fontWeight: '700', color: colors.primary, marginBottom: 40, letterSpacing: 4, fontStyle: 'italic' },
  item: { paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: colors.border },
  itemLabel: { color: colors.text, fontSize: 16 },
});

function DrawerNavigator() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <DrawerContent {...props} />}
      screenOptions={{ headerShown: false, drawerPosition: 'right', drawerStyle: { width: '80%', backgroundColor: colors.background } }}
    >
      <Drawer.Screen name="AgendaMain" component={AgendaScreen} />
      <Drawer.Screen name="Clientes" component={ClientesScreen} />
      <Drawer.Screen name="MeuLink" component={MeuLinkScreen} />
      <Drawer.Screen name="Cancelados" component={CanceladosScreen} />
      <Drawer.Screen name="Recorrencias" component={RecorrenciasScreen} />
      <Drawer.Screen name="Faturamento" component={FaturamentoScreen} />
      <Drawer.Screen name="Configuracoes" component={ConfiguracoesScreen} />
    </Drawer.Navigator>
  );
}

function AppStack() {
  const { subscription } = useSubscription();
  const isBlocked = subscription?.status === 'blocked' || subscription?.status === 'expired';

  if (isBlocked) return (
    <Stack.Navigator screenOptions={SCREEN_OPTIONS}>
      <Stack.Screen name="Paywall" component={PaywallScreen} />
    </Stack.Navigator>
  );

  return (
    <Stack.Navigator screenOptions={SCREEN_OPTIONS}>
      <Stack.Screen name="Agenda" component={DrawerNavigator} />
      <Stack.Screen name="NovoAgendamento" component={NovoAgendamentoScreen} />
      <Stack.Screen name="Servicos" component={ServicosScreen} />
      <Stack.Screen name="EditarServico" component={EditarServicoScreen} />
      <Stack.Screen name="Produtos" component={ProdutosScreen} />
      <Stack.Screen name="Mensagens" component={MensagensScreen} />
      <Stack.Screen name="CadastrarProfissional" component={CadastrarProfissionalScreen} />
      <Stack.Screen name="EditarProfissional" component={EditarProfissionalScreen} />
      <Stack.Screen name="Conta" component={ContaScreen} />
      <Stack.Screen name="FecharAgenda" component={FecharAgendaScreen} />
      <Stack.Screen name="ClientesBanidos" component={ClientesBanidosScreen} />
    </Stack.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={SCREEN_OPTIONS}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return (
    <NavigationContainer>
      {user ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
}
```

- [ ] **Step 3: Verificar que o App.js ainda funciona**

```bash
cd /home/fabricio/git/app-in-barber/mobile
npx expo start --no-dev
```

Esperado: sem erros de importação no console.

- [ ] **Step 4: Commit**

```bash
git add mobile/src/navigation/AppNavigator.js mobile/package.json
git commit -m "feat(mobile): add drawer navigator with all screens wired up"
```

---

## Task 13: Redesenho de LoginScreen e RegisterScreen

**Files:**
- Modify: `mobile/src/screens/LoginScreen.js`
- Modify: `mobile/src/screens/RegisterScreen.js`

- [ ] **Step 1: Substituir LoginScreen.js**

```js
// mobile/src/screens/LoginScreen.js
import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../hooks/useAuth';
import Campo from '../components/Campo';
import BotaoPrimario from '../components/BotaoPrimario';
import colors from '../theme/colors';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !senha) { Alert.alert('Atenção', 'Preencha todos os campos.'); return; }
    setLoading(true);
    try { await login(email, senha); }
    catch (e) { Alert.alert('Erro', e.message || 'Credenciais inválidas.'); }
    finally { setLoading(false); }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={24} color={colors.text} />
      </TouchableOpacity>
      <Text style={styles.title}>Entrar</Text>
      <Campo label="E-MAIL" value={email} onChangeText={setEmail} keyboardType="email-address" />
      <Campo label="SENHA" value={senha} onChangeText={setSenha} secureTextEntry />
      <TouchableOpacity style={styles.esqueciBtn}>
        <Text style={styles.esqueciText}>Esqueceu sua senha?</Text>
      </TouchableOpacity>
      <BotaoPrimario label="ENTRAR" onPress={handleLogin} loading={loading} style={{ marginTop: 8 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, paddingTop: 60, flexGrow: 1 },
  backBtn: { marginBottom: 24 },
  title: { fontSize: 32, fontWeight: '700', color: colors.text, marginBottom: 32 },
  esqueciBtn: { alignSelf: 'flex-end', marginBottom: 16 },
  esqueciText: { color: colors.textSecondary, fontSize: 14 },
});
```

- [ ] **Step 2: Substituir RegisterScreen.js**

```js
// mobile/src/screens/RegisterScreen.js
import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../hooks/useAuth';
import Campo from '../components/Campo';
import BotaoPrimario from '../components/BotaoPrimario';
import colors from '../theme/colors';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [nome, setNome] = useState('');
  const [nomeBarbearia, setNomeBarbearia] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCadastrar = async () => {
    if (!nome || !nomeBarbearia || !email || !senha) {
      Alert.alert('Atenção', 'Preencha todos os campos obrigatórios.');
      return;
    }
    if (senha.length < 6) {
      Alert.alert('Atenção', 'A senha deve ter no mínimo 6 caracteres.');
      return;
    }
    setLoading(true);
    try { await register(nome, nomeBarbearia, email, senha, telefone); }
    catch (e) { Alert.alert('Erro', e.message || 'Não foi possível criar a conta.'); }
    finally { setLoading(false); }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={24} color={colors.text} />
      </TouchableOpacity>
      <Text style={styles.title}>Criar conta</Text>
      <Campo label="NOME DO ESTABELECIMENTO" value={nomeBarbearia} onChangeText={setNomeBarbearia} />
      <Campo label="SEU NOME" value={nome} onChangeText={setNome} />
      <Campo label="TELEFONE" value={telefone} onChangeText={setTelefone} keyboardType="phone-pad" />
      <Campo label="E-MAIL" value={email} onChangeText={setEmail} keyboardType="email-address" />
      <Campo label="SENHA" value={senha} onChangeText={setSenha} secureTextEntry />
      <BotaoPrimario label="CADASTRAR" onPress={handleCadastrar} loading={loading} style={{ marginTop: 16 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, paddingTop: 60, flexGrow: 1 },
  backBtn: { marginBottom: 24 },
  title: { fontSize: 32, fontWeight: '700', color: colors.text, marginBottom: 32 },
});
```

- [ ] **Step 3: Commit**

```bash
git add mobile/src/screens/LoginScreen.js mobile/src/screens/RegisterScreen.js
git commit -m "feat(mobile): redesign Login and Register screens"
```

---

## Task 14: Verificação Final do Mobile

- [ ] **Step 1: Verificar que o Expo compila sem erros**

```bash
cd /home/fabricio/git/app-in-barber/mobile
npx expo start
```

Abrir no dispositivo ou emulador e verificar:
- Login funciona
- Agenda carrega com novo visual
- Menu lateral abre ao clicar no ícone de menu
- Todas as rotas do drawer navegam para as telas corretas
- Telas de Serviços, Produtos, Profissionais carregam e submetem dados
- Mensagens carregam com os templates padrão

- [ ] **Step 2: Commit final**

```bash
git add .
git commit -m "chore: mobile refactor complete — full InBarber visual and feature parity"
```
