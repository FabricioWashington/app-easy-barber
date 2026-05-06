# Sistema Completo EasyBarber — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implementar telas de gerenciamento de Serviços e Produtos no app mobile, rotas públicas no backend para o chatbot, e o chatbot web de agendamento acessado pelo cliente via slug.

**Architecture:** Opção B — app mobile primeiro (barbeiro configura serviços/produtos), depois backend público (rotas sem auth por slug), depois chatbot web React/Vite servido como static pelo Node. O chatbot usa uma máquina de estados simples (hook `useChat`) que avança passo a passo coletando dados do cliente e criando o agendamento via rotas públicas.

**Tech Stack:** React Native (app), Node.js/Express (backend), React + Vite (chatbot web), PostgreSQL via pool existente.

---

## Mapa de arquivos

### App Mobile — novos arquivos
- `mobile/src/screens/ServicosScreen.js` — lista + CRUD de serviços
- `mobile/src/screens/ProdutosScreen.js` — lista + CRUD de produtos
- `mobile/src/services/produtoService.js` — chamadas à API de produtos

### App Mobile — arquivos modificados
- `mobile/src/navigation/AppNavigator.js` — adicionar rotas + itens no drawer

### Backend — novos arquivos
- `backend/src/modules/public/publicRoutes.js` — rotas `/p/:slug/*` sem auth
- `backend/src/modules/public/publicController.js` — handlers das rotas públicas
- `backend/src/modules/public/publicRepository.js` — queries SQL para rotas públicas

### Backend — arquivos modificados
- `backend/src/server.js` — montar `publicRoutes` e servir static do chatbot
- `backend/src/modules/schedule/slotService.js` — suporte a `duracao_total` (soma de serviços)

### Chatbot Web — novo projeto
- `chat/package.json`
- `chat/vite.config.js`
- `chat/index.html`
- `chat/src/main.jsx`
- `chat/src/App.jsx`
- `chat/src/hooks/useChat.js` — máquina de estados do fluxo
- `chat/src/hooks/usePublicApi.js` — fetch às rotas `/p/:slug/*`
- `chat/src/components/ChatBubble.jsx`
- `chat/src/components/TypingIndicator.jsx`
- `chat/src/components/InputField.jsx`
- `chat/src/components/ServicePicker.jsx`
- `chat/src/components/BarberPicker.jsx`
- `chat/src/components/SlotPicker.jsx`
- `chat/src/components/PhoneInput.jsx`
- `chat/src/components/ConfirmacaoView.jsx`
- `chat/src/components/MeusAgendamentos.jsx`
- `chat/src/styles/theme.css`

---

## Parte 1 — App Mobile: ServiçosScreen

### Task 1: ProdutoService e serviço de produtos

**Files:**
- Create: `mobile/src/services/produtoService.js`

- [ ] **Step 1: Criar o service**

```js
// mobile/src/services/produtoService.js
import api from './api';

export const getProdutos = async () => (await api.get('/produtos')).data;
export const criarProduto = async (p) => (await api.post('/produtos', p)).data;
export const atualizarProduto = async (id, p) => (await api.patch(`/produtos/${id}`, p)).data;
export const excluirProduto = async (id) => (await api.delete(`/produtos/${id}`)).data;
```

- [ ] **Step 2: Commit**

```bash
git add mobile/src/services/produtoService.js
git commit -m "feat(mobile): add produtoService"
```

---

### Task 2: ServicosScreen

**Files:**
- Create: `mobile/src/screens/ServicosScreen.js`

- [ ] **Step 1: Criar a tela**

```js
// mobile/src/screens/ServicosScreen.js
import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  Modal, TextInput, ActivityIndicator, Alert, StatusBar, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { getServicos } from '../services/servicoService';
import api from '../services/api';

const EMPTY_FORM = { nome: '', duracao_min: '', preco: '' };

export default function ServicosScreen() {
  const navigation = useNavigation();
  const [servicos, setServicos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);

  const carregar = useCallback(async () => {
    setLoading(true);
    try { setServicos(await getServicos()); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { carregar(); }, []);

  function abrirCriar() {
    setForm(EMPTY_FORM);
    setEditId(null);
    setModalVisible(true);
  }

  function abrirEditar(s) {
    setForm({ nome: s.nome, duracao_min: String(s.duracao_min), preco: String(s.preco) });
    setEditId(s.id);
    setModalVisible(true);
  }

  async function salvar() {
    if (!form.nome.trim() || !form.duracao_min) {
      Alert.alert('Atenção', 'Nome e duração são obrigatórios.');
      return;
    }
    setSaving(true);
    try {
      const body = {
        nome: form.nome.trim(),
        duracao_min: parseInt(form.duracao_min, 10),
        preco: parseFloat(form.preco) || 0,
      };
      if (editId) await api.patch(`/servicos/${editId}`, body);
      else await api.post('/servicos', body);
      setModalVisible(false);
      carregar();
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar o serviço.');
    } finally { setSaving(false); }
  }

  async function excluir(id) {
    Alert.alert('Excluir serviço', 'Tem certeza?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir', style: 'destructive',
        onPress: async () => {
          try { await api.delete(`/servicos/${id}`); carregar(); }
          catch { Alert.alert('Erro', 'Não foi possível excluir.'); }
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.surface} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.titulo}>Serviços</Text>
        <TouchableOpacity onPress={abrirCriar} style={styles.addBtn}>
          <Ionicons name="add" size={26} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}><ActivityIndicator color={colors.primary} /></View>
      ) : (
        <FlatList
          data={servicos}
          keyExtractor={(i) => i.id}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <TouchableOpacity style={styles.itemLeft} onPress={() => abrirEditar(item)} activeOpacity={0.75}>
                <Text style={styles.itemNome}>{item.nome}</Text>
                <Text style={styles.itemDet}>{item.duracao_min} min · R$ {Number(item.preco).toFixed(2)}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => excluir(item.id)} style={styles.delBtn}>
                <Ionicons name="trash-outline" size={18} color={colors.danger} />
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyTxt}>Nenhum serviço cadastrado</Text>
              <Text style={styles.emptySub}>Toque em + para adicionar</Text>
            </View>
          }
          contentContainerStyle={{ paddingBottom: 40 }}
        />
      )}

      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.modal}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitulo}>{editId ? 'Editar serviço' : 'Novo serviço'}</Text>

            <Text style={styles.label}>Nome *</Text>
            <TextInput
              style={styles.input}
              value={form.nome}
              onChangeText={(v) => setForm((f) => ({ ...f, nome: v }))}
              placeholder="Ex: Corte + Barba"
              placeholderTextColor={colors.textSubtle}
            />

            <Text style={styles.label}>Duração (minutos) *</Text>
            <TextInput
              style={styles.input}
              value={form.duracao_min}
              onChangeText={(v) => setForm((f) => ({ ...f, duracao_min: v }))}
              keyboardType="numeric"
              placeholder="Ex: 30"
              placeholderTextColor={colors.textSubtle}
            />

            <Text style={styles.label}>Preço (R$)</Text>
            <TextInput
              style={styles.input}
              value={form.preco}
              onChangeText={(v) => setForm((f) => ({ ...f, preco: v }))}
              keyboardType="decimal-pad"
              placeholder="Ex: 45.00"
              placeholderTextColor={colors.textSubtle}
            />

            <TouchableOpacity style={[styles.btnSalvar, saving && { opacity: 0.6 }]} onPress={salvar} disabled={saving}>
              {saving ? <ActivityIndicator color={colors.background} /> : <Text style={styles.btnSalvarTxt}>SALVAR</Text>}
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnCancelar} onPress={() => setModalVisible(false)}>
              <Text style={styles.btnCancelarTxt}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingTop: 56, paddingBottom: 16, paddingHorizontal: 20,
    backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  backBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  titulo: { fontSize: 20, fontWeight: '800', color: colors.text },
  addBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  emptyTxt: { fontSize: 16, color: colors.textMuted, fontWeight: '600' },
  emptySub: { fontSize: 13, color: colors.textSubtle, marginTop: 4 },
  item: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  itemLeft: { flex: 1 },
  itemNome: { fontSize: 15, fontWeight: '600', color: colors.text },
  itemDet: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  delBtn: { padding: 8 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' },
  modal: {
    backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingTop: 12, paddingHorizontal: 24, paddingBottom: 40,
    borderTopWidth: 1, borderColor: colors.border,
  },
  modalHandle: {
    width: 36, height: 4, borderRadius: 2, backgroundColor: colors.border,
    alignSelf: 'center', marginBottom: 20,
  },
  modalTitulo: { fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: 20 },
  label: { fontSize: 11, fontWeight: '700', color: colors.textMuted, letterSpacing: 1, marginBottom: 6, textTransform: 'uppercase' },
  input: {
    backgroundColor: colors.surfaceElevated, borderWidth: 1, borderColor: colors.border,
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, color: colors.text, marginBottom: 16,
  },
  btnSalvar: {
    backgroundColor: colors.primary, borderRadius: 10, padding: 14,
    alignItems: 'center', marginBottom: 10,
  },
  btnSalvarTxt: { color: colors.background, fontWeight: '800', fontSize: 13, letterSpacing: 2 },
  btnCancelar: { padding: 14, alignItems: 'center' },
  btnCancelarTxt: { color: colors.textMuted, fontSize: 14 },
});
```

- [ ] **Step 2: Commit**

```bash
git add mobile/src/screens/ServicosScreen.js
git commit -m "feat(mobile): add ServicosScreen with CRUD modal"
```

---

### Task 3: ProdutosScreen

**Files:**
- Create: `mobile/src/screens/ProdutosScreen.js`

- [ ] **Step 1: Criar a tela**

```js
// mobile/src/screens/ProdutosScreen.js
import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  Modal, TextInput, ActivityIndicator, Alert, StatusBar, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { getProdutos, criarProduto, atualizarProduto, excluirProduto } from '../services/produtoService';

const EMPTY_FORM = { nome: '', preco: '', quantidade: '', comissao_pct: '' };

export default function ProdutosScreen() {
  const navigation = useNavigation();
  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);

  const carregar = useCallback(async () => {
    setLoading(true);
    try { setProdutos(await getProdutos()); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { carregar(); }, []);

  function abrirCriar() {
    setForm(EMPTY_FORM);
    setEditId(null);
    setModalVisible(true);
  }

  function abrirEditar(p) {
    setForm({
      nome: p.nome,
      preco: String(p.preco),
      quantidade: String(p.quantidade),
      comissao_pct: String(p.comissao_pct),
    });
    setEditId(p.id);
    setModalVisible(true);
  }

  async function salvar() {
    if (!form.nome.trim()) { Alert.alert('Atenção', 'Nome é obrigatório.'); return; }
    setSaving(true);
    try {
      const body = {
        nome: form.nome.trim(),
        preco: parseFloat(form.preco) || 0,
        quantidade: parseInt(form.quantidade, 10) || 0,
        comissao_pct: parseInt(form.comissao_pct, 10) || 0,
      };
      if (editId) await atualizarProduto(editId, body);
      else await criarProduto(body);
      setModalVisible(false);
      carregar();
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar o produto.');
    } finally { setSaving(false); }
  }

  async function remover(id) {
    Alert.alert('Excluir produto', 'Tem certeza?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir', style: 'destructive',
        onPress: async () => {
          try { await excluirProduto(id); carregar(); }
          catch { Alert.alert('Erro', 'Não foi possível excluir.'); }
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.surface} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.titulo}>Produtos</Text>
        <TouchableOpacity onPress={abrirCriar} style={styles.addBtn}>
          <Ionicons name="add" size={26} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}><ActivityIndicator color={colors.primary} /></View>
      ) : (
        <FlatList
          data={produtos}
          keyExtractor={(i) => i.id}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <TouchableOpacity style={styles.itemLeft} onPress={() => abrirEditar(item)} activeOpacity={0.75}>
                <Text style={styles.itemNome}>{item.nome}</Text>
                <Text style={styles.itemDet}>
                  R$ {Number(item.preco).toFixed(2)} · {item.quantidade} un · {item.comissao_pct}% comissão
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => remover(item.id)} style={styles.delBtn}>
                <Ionicons name="trash-outline" size={18} color={colors.danger} />
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyTxt}>Nenhum produto cadastrado</Text>
              <Text style={styles.emptySub}>Toque em + para adicionar</Text>
            </View>
          }
          contentContainerStyle={{ paddingBottom: 40 }}
        />
      )}

      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.modal}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitulo}>{editId ? 'Editar produto' : 'Novo produto'}</Text>

            <Text style={styles.label}>Nome *</Text>
            <TextInput
              style={styles.input}
              value={form.nome}
              onChangeText={(v) => setForm((f) => ({ ...f, nome: v }))}
              placeholder="Ex: Pomada Capilar"
              placeholderTextColor={colors.textSubtle}
            />

            <Text style={styles.label}>Preço (R$)</Text>
            <TextInput
              style={styles.input}
              value={form.preco}
              onChangeText={(v) => setForm((f) => ({ ...f, preco: v }))}
              keyboardType="decimal-pad"
              placeholder="Ex: 35.00"
              placeholderTextColor={colors.textSubtle}
            />

            <Text style={styles.label}>Quantidade em estoque</Text>
            <TextInput
              style={styles.input}
              value={form.quantidade}
              onChangeText={(v) => setForm((f) => ({ ...f, quantidade: v }))}
              keyboardType="numeric"
              placeholder="Ex: 10"
              placeholderTextColor={colors.textSubtle}
            />

            <Text style={styles.label}>Comissão (%)</Text>
            <TextInput
              style={styles.input}
              value={form.comissao_pct}
              onChangeText={(v) => setForm((f) => ({ ...f, comissao_pct: v }))}
              keyboardType="numeric"
              placeholder="Ex: 10"
              placeholderTextColor={colors.textSubtle}
            />

            <TouchableOpacity style={[styles.btnSalvar, saving && { opacity: 0.6 }]} onPress={salvar} disabled={saving}>
              {saving ? <ActivityIndicator color={colors.background} /> : <Text style={styles.btnSalvarTxt}>SALVAR</Text>}
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnCancelar} onPress={() => setModalVisible(false)}>
              <Text style={styles.btnCancelarTxt}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingTop: 56, paddingBottom: 16, paddingHorizontal: 20,
    backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  backBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  titulo: { fontSize: 20, fontWeight: '800', color: colors.text },
  addBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  emptyTxt: { fontSize: 16, color: colors.textMuted, fontWeight: '600' },
  emptySub: { fontSize: 13, color: colors.textSubtle, marginTop: 4 },
  item: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  itemLeft: { flex: 1 },
  itemNome: { fontSize: 15, fontWeight: '600', color: colors.text },
  itemDet: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  delBtn: { padding: 8 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' },
  modal: {
    backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingTop: 12, paddingHorizontal: 24, paddingBottom: 40,
    borderTopWidth: 1, borderColor: colors.border,
  },
  modalHandle: {
    width: 36, height: 4, borderRadius: 2, backgroundColor: colors.border,
    alignSelf: 'center', marginBottom: 20,
  },
  modalTitulo: { fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: 20 },
  label: { fontSize: 11, fontWeight: '700', color: colors.textMuted, letterSpacing: 1, marginBottom: 6, textTransform: 'uppercase' },
  input: {
    backgroundColor: colors.surfaceElevated, borderWidth: 1, borderColor: colors.border,
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, color: colors.text, marginBottom: 16,
  },
  btnSalvar: {
    backgroundColor: colors.primary, borderRadius: 10, padding: 14,
    alignItems: 'center', marginBottom: 10,
  },
  btnSalvarTxt: { color: colors.background, fontWeight: '800', fontSize: 13, letterSpacing: 2 },
  btnCancelar: { padding: 14, alignItems: 'center' },
  btnCancelarTxt: { color: colors.textMuted, fontSize: 14 },
});
```

- [ ] **Step 2: Commit**

```bash
git add mobile/src/screens/ProdutosScreen.js
git commit -m "feat(mobile): add ProdutosScreen with CRUD modal"
```

---

### Task 4: Registrar rotas e drawer no AppNavigator

**Files:**
- Modify: `mobile/src/navigation/AppNavigator.js`

- [ ] **Step 1: Adicionar imports**

No início do arquivo, após o import de `PlaceholderScreen`, adicionar:

```js
import ServicosScreen from '../screens/ServicosScreen';
import ProdutosScreen from '../screens/ProdutosScreen';
```

- [ ] **Step 2: Adicionar itens no drawer**

Localizar `DRAWER_ITEMS` e adicionar os dois novos itens:

```js
const DRAWER_ITEMS = [
  { label: 'Meu link', screen: 'ConfigurarLink' },
  { label: 'Serviços', screen: 'Servicos' },
  { label: 'Produtos', screen: 'Produtos' },
  { label: 'Clientes', screen: 'ClientesTab' },
  { label: 'Clientes banidos', screen: 'ClientesBanidos' },
  { label: 'Cancelados', screen: 'Cancelados', titulo: 'Cancelados' },
  { label: 'Minhas recorrências', screen: 'Recorrencias', titulo: 'Minhas Recorrências' },
  { label: 'Faturamento', screen: 'Faturamento', titulo: 'Faturamento' },
];
```

- [ ] **Step 3: Registrar Stack.Screen**

Dentro do bloco `<Stack.Navigator>` em `AuthenticatedApp`, adicionar após `ConfigurarLink`:

```jsx
<Stack.Screen name="Servicos" component={ServicosScreen} />
<Stack.Screen name="Produtos" component={ProdutosScreen} />
```

- [ ] **Step 4: Commit**

```bash
git add mobile/src/navigation/AppNavigator.js
git commit -m "feat(mobile): register ServicosScreen and ProdutosScreen in navigator and drawer"
```

---

## Parte 2 — Backend: Rotas Públicas

### Task 5: publicRepository — queries SQL

**Files:**
- Create: `backend/src/modules/public/publicRepository.js`

- [ ] **Step 1: Criar o repositório**

```js
// backend/src/modules/public/publicRepository.js
const pool = require('../../utils/db');

async function getBarbeariaPorSlug(slug) {
  const { rows } = await pool.query(
    `SELECT b.id, b.nome, b.foto_url, l.online
     FROM barbearias b
     JOIN links_agendamento l ON l.barbearia_id = b.id
     WHERE l.slug = $1`,
    [slug]
  );
  return rows[0] || null;
}

async function getServicosPub(barbearia_id) {
  const { rows } = await pool.query(
    `SELECT id, nome, duracao_min, preco, foto_url
     FROM servicos
     WHERE barbearia_id = $1 AND ativo = TRUE
     ORDER BY ordem, nome`,
    [barbearia_id]
  );
  return rows;
}

// Retorna profissionais que executam TODOS os servico_ids informados.
// Se servico_ids estiver vazio, retorna todos os profissionais ativos.
async function getBarbeirosPub(barbearia_id, servico_ids) {
  if (!servico_ids || servico_ids.length === 0) {
    const { rows } = await pool.query(
      `SELECT id, nome FROM usuarios
       WHERE barbearia_id = $1 AND ativo = TRUE AND perfil = 'BARBEIRO'
       ORDER BY nome`,
      [barbearia_id]
    );
    return rows;
  }

  // Profissionais que têm todos os serviços em servicos_profissional
  const { rows } = await pool.query(
    `SELECT u.id, u.nome
     FROM usuarios u
     WHERE u.barbearia_id = $1 AND u.ativo = TRUE AND u.perfil = 'BARBEIRO'
       AND (
         SELECT COUNT(*) FROM servicos_profissional sp
         WHERE sp.usuario_id = u.id AND sp.servico_id = ANY($2::uuid[])
       ) = $3`,
    [barbearia_id, servico_ids, servico_ids.length]
  );
  return rows;
}

// Cria cliente se não existir pelo telefone; retorna o cliente
async function upsertCliente(barbearia_id, { nome, email, telefone }) {
  const { rows: existing } = await pool.query(
    `SELECT id FROM clientes WHERE barbearia_id = $1 AND telefone = $2 LIMIT 1`,
    [barbearia_id, telefone]
  );
  if (existing.length) return existing[0];

  const { rows } = await pool.query(
    `INSERT INTO clientes (barbearia_id, nome, email, telefone)
     VALUES ($1, $2, $3, $4) RETURNING id`,
    [barbearia_id, nome, email || null, telefone]
  );
  return rows[0];
}

// Agendamentos futuros de um cliente pelo telefone
async function getAgendamentosPub(barbearia_id, telefone) {
  const { rows } = await pool.query(
    `SELECT a.id, a.inicio, a.fim, a.status,
            s.nome AS servico, s.preco,
            u.nome AS barbeiro
     FROM agendamentos a
     JOIN clientes c ON c.id = a.cliente_id
     JOIN servicos s ON s.id = a.servico_id
     JOIN usuarios u ON u.id = a.barbeiro_id
     WHERE a.barbearia_id = $1
       AND c.telefone = $2
       AND a.inicio > NOW()
       AND a.status != 'CANCELADO'
     ORDER BY a.inicio`,
    [barbearia_id, telefone]
  );
  return rows;
}

async function cancelarAgendamentoPub(id, barbearia_id) {
  const { rows } = await pool.query(
    `UPDATE agendamentos SET status = 'CANCELADO'
     WHERE id = $1 AND barbearia_id = $2
     RETURNING id`,
    [id, barbearia_id]
  );
  return rows[0] || null;
}

module.exports = {
  getBarbeariaPorSlug,
  getServicosPub,
  getBarbeirosPub,
  upsertCliente,
  getAgendamentosPub,
  cancelarAgendamentoPub,
};
```

- [ ] **Step 2: Commit**

```bash
git add backend/src/modules/public/publicRepository.js
git commit -m "feat(backend): add publicRepository for slug-based public queries"
```

---

### Task 6: slotService — suporte a duração total

**Files:**
- Modify: `backend/src/modules/schedule/slotService.js`

O `slotService` atual recebe um único `servico_id` e usa a duração daquele serviço. Precisamos que aceite uma duração total calculada externamente (soma de múltiplos serviços).

- [ ] **Step 1: Adicionar função `getSlotsPub`**

Abrir `backend/src/modules/schedule/slotService.js` e adicionar ao final, antes de `module.exports`:

```js
// Versão para rotas públicas: recebe duração_total diretamente (soma de múltiplos serviços)
async function getSlotsPub(barbearia_id, data, barbeiro_id, duracao_total) {
  const diaSemana = new Date(data + 'T12:00:00').getDay();
  const horario = await getHorarioPorDia(barbearia_id, diaSemana);
  if (!horario || !horario.abertura) return [];

  const abertura = toMin(horario.abertura.slice(0, 5));
  const fechamento = toMin(horario.fechamento.slice(0, 5));
  const almocoIni = horario.almoco_inicio ? toMin(horario.almoco_inicio.slice(0, 5)) : null;
  const almocoFim = horario.almoco_fim ? toMin(horario.almoco_fim.slice(0, 5)) : null;
  const dur = duracao_total;
  const agora = new Date();

  const existentes = await getAgendamentosDoDia(barbearia_id, data, barbeiro_id);

  const slots = [];
  for (let ini = abertura; ini + dur <= fechamento; ini += dur) {
    const fim = ini + dur;
    if (almocoIni !== null && ini < almocoFim && fim > almocoIni) continue;

    const dtIni = new Date(`${data}T${pad(Math.floor(ini / 60))}:${pad(ini % 60)}:00`);
    const dtFim = new Date(`${data}T${pad(Math.floor(fim / 60))}:${pad(fim % 60)}:00`);

    if (dtIni < agora) continue;

    const conflito = existentes.some(ag => dtIni < new Date(ag.fim) && dtFim > new Date(ag.inicio));
    if (!conflito) slots.push({ inicio: dtIni.toISOString(), fim: dtFim.toISOString() });
  }

  return slots;
}
```

Atualizar `module.exports`:

```js
module.exports = { getSlots, getSlotsPub };
```

- [ ] **Step 2: Commit**

```bash
git add backend/src/modules/schedule/slotService.js
git commit -m "feat(backend): add getSlotsPub supporting total duration for multi-service slots"
```

---

### Task 7: publicController

**Files:**
- Create: `backend/src/modules/public/publicController.js`

- [ ] **Step 1: Criar o controller**

```js
// backend/src/modules/public/publicController.js
const repo = require('./publicRepository');
const { getSlotsPub } = require('../schedule/slotService');
const { criarAgendamento } = require('../schedule/scheduleService');

async function getBarbearia(req, res, next) {
  try {
    const barbearia = await repo.getBarbeariaPorSlug(req.params.slug);
    if (!barbearia) return res.status(404).json({ erro: 'Barbearia não encontrada' });
    if (!barbearia.online) return res.status(403).json({ erro: 'Agendamentos desativados no momento' });
    res.json(barbearia);
  } catch (e) { next(e); }
}

async function getServicos(req, res, next) {
  try {
    const barbearia = await repo.getBarbeariaPorSlug(req.params.slug);
    if (!barbearia || !barbearia.online) return res.status(404).json({ erro: 'Não encontrado' });
    res.json(await repo.getServicosPub(barbearia.id));
  } catch (e) { next(e); }
}

async function getBarbeiros(req, res, next) {
  try {
    const barbearia = await repo.getBarbeariaPorSlug(req.params.slug);
    if (!barbearia || !barbearia.online) return res.status(404).json({ erro: 'Não encontrado' });

    // servico_id[] pode vir como array ou string única
    let ids = req.query['servico_id[]'] || req.query.servico_id || [];
    if (typeof ids === 'string') ids = [ids];

    res.json(await repo.getBarbeirosPub(barbearia.id, ids));
  } catch (e) { next(e); }
}

async function getSlots(req, res, next) {
  try {
    const barbearia = await repo.getBarbeariaPorSlug(req.params.slug);
    if (!barbearia || !barbearia.online) return res.status(404).json({ erro: 'Não encontrado' });

    const { data, barbeiro_id, duracao_total } = req.query;
    if (!data || !barbeiro_id || !duracao_total)
      return res.status(400).json({ erro: 'data, barbeiro_id e duracao_total são obrigatórios' });

    const slots = await getSlotsPub(barbearia.id, data, barbeiro_id, parseInt(duracao_total, 10));
    res.json(slots);
  } catch (e) { next(e); }
}

async function agendar(req, res, next) {
  try {
    const barbearia = await repo.getBarbeariaPorSlug(req.params.slug);
    if (!barbearia || !barbearia.online) return res.status(404).json({ erro: 'Não encontrado' });

    const { nome, email, telefone, servico_id, barbeiro_id, inicio } = req.body;
    if (!nome || !telefone || !servico_id || !barbeiro_id || !inicio)
      return res.status(400).json({ erro: 'nome, telefone, servico_id, barbeiro_id e inicio são obrigatórios' });

    const cliente = await repo.upsertCliente(barbearia.id, { nome, email, telefone });
    const agendamento = await criarAgendamento(barbearia.id, {
      cliente_id: cliente.id,
      barbeiro_id,
      servico_id,
      inicio,
    });
    res.status(201).json(agendamento);
  } catch (e) { next(e); }
}

async function getAgendamentos(req, res, next) {
  try {
    const barbearia = await repo.getBarbeariaPorSlug(req.params.slug);
    if (!barbearia) return res.status(404).json({ erro: 'Não encontrado' });

    const { telefone } = req.query;
    if (!telefone) return res.status(400).json({ erro: 'telefone é obrigatório' });

    res.json(await repo.getAgendamentosPub(barbearia.id, telefone));
  } catch (e) { next(e); }
}

async function cancelarAgendamento(req, res, next) {
  try {
    const barbearia = await repo.getBarbeariaPorSlug(req.params.slug);
    if (!barbearia) return res.status(404).json({ erro: 'Não encontrado' });

    const result = await repo.cancelarAgendamentoPub(req.params.id, barbearia.id);
    if (!result) return res.status(404).json({ erro: 'Agendamento não encontrado' });
    res.json({ ok: true });
  } catch (e) { next(e); }
}

module.exports = { getBarbearia, getServicos, getBarbeiros, getSlots, agendar, getAgendamentos, cancelarAgendamento };
```

- [ ] **Step 2: Commit**

```bash
git add backend/src/modules/public/publicController.js
git commit -m "feat(backend): add publicController for chatbot endpoints"
```

---

### Task 8: publicRoutes e montar no server

**Files:**
- Create: `backend/src/modules/public/publicRoutes.js`
- Modify: `backend/src/server.js`

- [ ] **Step 1: Criar as rotas**

```js
// backend/src/modules/public/publicRoutes.js
const { Router } = require('express');
const ctrl = require('./publicController');

const router = Router();

router.get('/:slug', ctrl.getBarbearia);
router.get('/:slug/servicos', ctrl.getServicos);
router.get('/:slug/barbeiros', ctrl.getBarbeiros);
router.get('/:slug/slots', ctrl.getSlots);
router.post('/:slug/agendar', ctrl.agendar);
router.get('/:slug/agendamentos', ctrl.getAgendamentos);
router.patch('/:slug/agendamentos/:id/cancelar', ctrl.cancelarAgendamento);

module.exports = router;
```

- [ ] **Step 2: Montar no server.js**

Abrir `backend/src/server.js`. Adicionar o import:

```js
const publicRoutes = require('./modules/public/publicRoutes');
```

Adicionar a montagem antes de `app.use((err, ...`:

```js
app.use('/p', publicRoutes);
```

- [ ] **Step 3: Testar as rotas com curl**

Com o backend rodando (`node src/server.js`), testar:

```bash
# Substitua SEU_SLUG pelo slug configurado no app
curl http://localhost:3000/p/SEU_SLUG
# Esperado: { "id": "...", "nome": "...", "online": true }

curl http://localhost:3000/p/SEU_SLUG/servicos
# Esperado: array de serviços

curl "http://localhost:3000/p/SEU_SLUG/barbeiros?servico_id[]=SERVICO_ID"
# Esperado: array de barbeiros que fazem esse serviço
```

- [ ] **Step 4: Commit**

```bash
git add backend/src/modules/public/publicRoutes.js backend/src/server.js
git commit -m "feat(backend): mount public routes at /p/:slug"
```

---

## Parte 3 — Chatbot Web

### Task 9: Scaffolding do projeto React/Vite

**Files:**
- Create: `chat/package.json`
- Create: `chat/vite.config.js`
- Create: `chat/index.html`
- Create: `chat/src/main.jsx`

- [ ] **Step 1: Criar package.json**

```json
{
  "name": "easybarber-chat",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "vite build --outDir ../backend/public/chat"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.1",
    "vite": "^5.4.0"
  }
}
```

- [ ] **Step 2: Criar vite.config.js**

```js
// chat/vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/',
});
```

- [ ] **Step 3: Criar index.html**

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0" />
  <title>EasyBarber — Agendamento</title>
  <meta name="theme-color" content="#0A0A0A" />
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.jsx"></script>
</body>
</html>
```

- [ ] **Step 4: Criar main.jsx**

```jsx
// chat/src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/theme.css';

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
```

- [ ] **Step 5: Instalar dependências e verificar que inicia**

```bash
cd chat && npm install && npm run dev
# Esperado: "Local: http://localhost:5173" sem erros
```

- [ ] **Step 6: Commit**

```bash
cd .. && git add chat/
git commit -m "feat(chat): scaffold React/Vite chatbot project"
```

---

### Task 10: theme.css e estilos base

**Files:**
- Create: `chat/src/styles/theme.css`

- [ ] **Step 1: Criar o CSS**

```css
/* chat/src/styles/theme.css */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --bg: #0A0A0A;
  --surface: #141414;
  --surface-el: #1C1C1C;
  --border: #2A2A2A;
  --primary: #D4A853;
  --primary-muted: #2A2010;
  --text: #F5F0E8;
  --text-muted: #888880;
  --text-subtle: #555550;
  --danger: #C0392B;
  --radius: 18px;
}

html, body, #root {
  height: 100%;
  background: var(--bg);
  color: var(--text);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 16px;
  -webkit-font-smoothing: antialiased;
}

button {
  cursor: pointer;
  border: none;
  outline: none;
  font-family: inherit;
}

input {
  outline: none;
  font-family: inherit;
}
```

- [ ] **Step 2: Commit**

```bash
git add chat/src/styles/theme.css
git commit -m "feat(chat): add base theme CSS"
```

---

### Task 11: usePublicApi hook

**Files:**
- Create: `chat/src/hooks/usePublicApi.js`

- [ ] **Step 1: Criar o hook**

```js
// chat/src/hooks/usePublicApi.js
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function req(path, options = {}) {
  const res = await fetch(`${BASE}/p/${path}`, options);
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.erro || 'Erro na requisição');
  return json;
}

export function usePublicApi(slug) {
  const get = (path, params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (Array.isArray(v)) v.forEach((val) => qs.append(`${k}[]`, val));
      else qs.set(k, v);
    });
    const query = qs.toString() ? `?${qs}` : '';
    return req(`${slug}/${path}${query}`);
  };

  const post = (path, body) =>
    req(`${slug}/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

  const patch = (path) =>
    req(`${slug}/${path}`, { method: 'PATCH' });

  return {
    getBarbearia: () => get(''),
    getServicos: () => get('servicos'),
    getBarbeiros: (servico_ids) => get('barbeiros', { servico_id: servico_ids }),
    getSlots: (data, barbeiro_id, duracao_total) =>
      get('slots', { data, barbeiro_id, duracao_total }),
    agendar: (body) => post('agendar', body),
    getAgendamentos: (telefone) => get('agendamentos', { telefone }),
    cancelarAgendamento: (id) => patch(`agendamentos/${id}/cancelar`),
  };
}
```

- [ ] **Step 2: Criar `.env` do chat**

```bash
echo "VITE_API_URL=http://192.168.1.22:3000" > chat/.env
```

- [ ] **Step 3: Commit**

```bash
git add chat/src/hooks/usePublicApi.js chat/.env
git commit -m "feat(chat): add usePublicApi hook"
```

---

### Task 12: useChat — máquina de estados

**Files:**
- Create: `chat/src/hooks/useChat.js`

- [ ] **Step 1: Criar o hook**

```js
// chat/src/hooks/useChat.js
import { useState, useCallback } from 'react';
import { usePublicApi } from './usePublicApi';

// Passos possíveis
const STEPS = ['saudacao', 'nome', 'email', 'servico', 'barbeiro', 'slot', 'telefone', 'confirmacao', 'meus_agendamentos'];

export function useChat(slug) {
  const api = usePublicApi(slug);

  const [messages, setMessages] = useState([]); // { role: 'bot'|'user', text: string }
  const [step, setStep] = useState('saudacao');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Dados coletados
  const [barbearia, setBarbearia] = useState(null);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [servicos, setServicos] = useState([]); // lista completa da barbearia
  const [servicosSel, setServicosSel] = useState([]); // ids selecionados
  const [barbeiros, setBarbeiros] = useState([]); // candidatos após seleção de serviço
  const [barbeiro, setBarbeiro] = useState(null); // { id, nome }
  const [slot, setSlot] = useState(null); // ISO string
  const [telefone, setTelefone] = useState('');
  const [agendamentoConfirmado, setAgendamentoConfirmado] = useState(null);
  const [meusAgendamentos, setMeusAgendamentos] = useState([]);

  function addBot(text) {
    setMessages((m) => [...m, { role: 'bot', text }]);
  }

  function addUser(text) {
    setMessages((m) => [...m, { role: 'user', text }]);
  }

  // Inicializa o chat carregando dados da barbearia
  const iniciar = useCallback(async () => {
    setLoading(true);
    try {
      const b = await api.getBarbearia();
      setBarbearia(b);
      const svcs = await api.getServicos();
      setServicos(svcs);

      addBot(`Olá, tudo bem? Sou a assistente virtual d${b.nome.endsWith('a') ? 'a' : 'o'} ${b.nome} e cuido do agendamento dos serviços dos profissionais dele(a), ok?`);
      await delay(800);
      addBot('Qual o seu nome? Escreva seu nome e sobrenome, por favor.');
      setStep('nome');
    } catch {
      addBot('Ops, não consegui carregar as informações da barbearia. Tente novamente.');
    } finally { setLoading(false); }
  }, [slug]);

  async function enviarNome(valor) {
    if (!valor.trim()) return;
    addUser(valor);
    setNome(valor.trim());
    await delay(600);
    addBot(`Como vai, ${valor.trim().split(' ')[0]}! Tudo bem?`);
    await delay(600);
    addBot('Diga seu e-mail por favor, para que possamos lembrá-lo de seu agendamento. Diga somente ele abaixo:');
    setStep('email');
  }

  async function enviarEmail(valor) {
    if (valor) addUser(valor);
    else addUser('(pulado)');
    setEmail(valor || '');
    await delay(600);
    addBot('Por qual serviço você está procurando?');
    setStep('servico');
  }

  async function enviarServicos(ids) {
    const nomes = ids.map((id) => servicos.find((s) => s.id === id)?.nome).join(' & ');
    addUser(nomes);
    setServicosSel(ids);
    setLoading(true);
    try {
      const candidatos = await api.getBarbeiros(ids);
      if (candidatos.length === 0) {
        await delay(600);
        addBot('Ops... No momento não temos nenhum profissional para essa combinação de serviços');
        await delay(600);
        addBot('Por qual serviço você está procurando?');
        setServicosSel([]);
        return; // mantém step 'servico'
      }
      setBarbeiros(candidatos);
      if (candidatos.length === 1) {
        setBarbeiro(candidatos[0]);
        await delay(600);
        addBot('Certo, e qual o melhor dia e horário para você ser atendido?');
        setStep('slot');
      } else {
        await delay(600);
        addBot('Qual profissional você prefere?');
        setStep('barbeiro');
      }
    } finally { setLoading(false); }
  }

  async function enviarBarbeiro(b) {
    addUser(b.nome);
    setBarbeiro(b);
    await delay(600);
    addBot('Certo, e qual o melhor dia e horário para você ser atendido?');
    setStep('slot');
  }

  async function enviarSlot(slotIso, label) {
    addUser(label);
    setSlot(slotIso);
    await delay(600);
    addBot('Que bom, qual seu telefone?');
    setStep('telefone');
  }

  async function enviarTelefone(valor) {
    addUser(valor);
    setTelefone(valor);
    setLoading(true);
    try {
      const duracaoTotal = servicosSel.reduce((acc, id) => {
        const s = servicos.find((sv) => sv.id === id);
        return acc + (s?.duracao_min || 0);
      }, 0);

      addBot('Perfeito....');
      // O primeiro serviço vai para scheduleService; múltiplos serviços são agendados no primeiro id
      const ag = await api.agendar({
        nome,
        email,
        telefone: valor,
        servico_id: servicosSel[0],
        barbeiro_id: barbeiro.id,
        inicio: slot,
      });
      setAgendamentoConfirmado(ag);

      const svcsNomes = servicosSel.map((id) => servicos.find((s) => s.id === id)?.nome).join(' & ');
      const svcsPreco = servicosSel.reduce((acc, id) => acc + (Number(servicos.find((s) => s.id === id)?.preco) || 0), 0);
      const dataFmt = new Date(slot).toLocaleString('pt-BR', {
        weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      });

      await delay(800);
      addBot(`Agendamento realizado: Um(a) ${svcsNomes} - (R$ ${svcsPreco.toFixed(2)}), com o(a) ${barbeiro.nome} no(a) ${dataFmt}.`);
      await delay(600);
      addBot('Muito obrigado, até mais!');
      setStep('confirmacao');
    } catch (e) {
      addBot(`Ops, não foi possível realizar o agendamento: ${e.message}`);
    } finally { setLoading(false); }
  }

  async function carregarMeusAgendamentos() {
    setLoading(true);
    try {
      const lista = await api.getAgendamentos(telefone);
      setMeusAgendamentos(lista);
      setStep('meus_agendamentos');
    } finally { setLoading(false); }
  }

  async function cancelarAgendamento(id) {
    await api.cancelarAgendamento(id);
    setMeusAgendamentos((prev) => prev.filter((a) => a.id !== id));
  }

  function novoAgendamento() {
    setServicosSel([]);
    setBarbeiro(null);
    setSlot(null);
    setAgendamentoConfirmado(null);
    addBot('Por qual serviço você está procurando?');
    setStep('servico');
  }

  return {
    messages, step, loading, error,
    barbearia, nome, email, servicos, servicosSel, barbeiros, barbeiro,
    slot, telefone, agendamentoConfirmado, meusAgendamentos,
    iniciar,
    enviarNome, enviarEmail, enviarServicos, enviarBarbeiro,
    enviarSlot, enviarTelefone,
    carregarMeusAgendamentos, cancelarAgendamento, novoAgendamento,
  };
}

function delay(ms) { return new Promise((r) => setTimeout(r, ms)); }
```

- [ ] **Step 2: Commit**

```bash
git add chat/src/hooks/useChat.js
git commit -m "feat(chat): add useChat state machine hook"
```

---

### Task 13: Componentes base — ChatBubble, TypingIndicator, InputField

**Files:**
- Create: `chat/src/components/ChatBubble.jsx`
- Create: `chat/src/components/TypingIndicator.jsx`
- Create: `chat/src/components/InputField.jsx`

- [ ] **Step 1: ChatBubble.jsx**

```jsx
// chat/src/components/ChatBubble.jsx
import React from 'react';

export default function ChatBubble({ role, text }) {
  const isBot = role === 'bot';
  return (
    <div style={{
      display: 'flex',
      justifyContent: isBot ? 'flex-start' : 'flex-end',
      marginBottom: 8,
      padding: '0 16px',
    }}>
      <div style={{
        maxWidth: '80%',
        backgroundColor: isBot ? 'var(--primary)' : 'var(--surface-el)',
        color: isBot ? '#1a1000' : 'var(--text)',
        borderRadius: isBot ? '18px 18px 18px 4px' : '18px 18px 4px 18px',
        padding: '12px 16px',
        fontSize: 15,
        lineHeight: 1.5,
        fontWeight: isBot ? '500' : '400',
      }}>
        {text}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: TypingIndicator.jsx**

```jsx
// chat/src/components/TypingIndicator.jsx
import React from 'react';

export default function TypingIndicator() {
  return (
    <div style={{ padding: '0 16px 8px', display: 'flex', alignItems: 'center', gap: 4 }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{
          width: 8, height: 8, borderRadius: '50%',
          backgroundColor: 'var(--primary)',
          animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
        }} />
      ))}
      <style>{`
        @keyframes pulse {
          0%, 80%, 100% { opacity: 0.3; transform: scale(0.8); }
          40% { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}
```

- [ ] **Step 3: InputField.jsx**

```jsx
// chat/src/components/InputField.jsx
import React, { useState } from 'react';

export default function InputField({ placeholder, type = 'text', onSend, extraButton }) {
  const [value, setValue] = useState('');

  function handleSend() {
    if (!value.trim()) return;
    onSend(value.trim());
    setValue('');
  }

  return (
    <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', backgroundColor: 'var(--bg)' }}>
      <input
        type={type}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        placeholder={placeholder}
        style={{
          width: '100%', backgroundColor: 'var(--surface-el)',
          border: '1px solid var(--border)', borderRadius: 12,
          padding: '14px 16px', fontSize: 15, color: 'var(--text)',
          marginBottom: 8,
        }}
      />
      <button
        onClick={handleSend}
        style={{
          width: '100%', backgroundColor: 'var(--surface-el)',
          borderRadius: 12, padding: 14, fontSize: 15,
          color: 'var(--text-muted)', fontWeight: '500',
        }}
      >
        Enviar
      </button>
      {extraButton}
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add chat/src/components/
git commit -m "feat(chat): add ChatBubble, TypingIndicator, InputField components"
```

---

### Task 14: ServicePicker e BarberPicker

**Files:**
- Create: `chat/src/components/ServicePicker.jsx`
- Create: `chat/src/components/BarberPicker.jsx`

- [ ] **Step 1: ServicePicker.jsx**

```jsx
// chat/src/components/ServicePicker.jsx
import React, { useState } from 'react';

export default function ServicePicker({ servicos, onConfirm }) {
  const [sel, setSel] = useState([]);

  function toggle(id) {
    setSel((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  }

  return (
    <div style={{ padding: '0 16px 12px' }}>
      <div style={{ fontSize: 11, color: 'var(--text-subtle)', letterSpacing: 1, marginBottom: 8 }}>
        SELECIONE OS SERVIÇOS:
      </div>
      <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 8 }}>
        {servicos.map((s) => {
          const selected = sel.includes(s.id);
          return (
            <div
              key={s.id}
              onClick={() => toggle(s.id)}
              style={{
                minWidth: 120, flexShrink: 0, borderRadius: 14,
                backgroundColor: selected ? 'var(--primary)' : 'var(--surface-el)',
                border: `2px solid ${selected ? 'var(--primary)' : 'var(--border)'}`,
                padding: 12, cursor: 'pointer', position: 'relative',
              }}
            >
              <div style={{
                position: 'absolute', top: 8, right: 8,
                width: 18, height: 18, borderRadius: 4,
                backgroundColor: selected ? '#fff' : 'transparent',
                border: `2px solid ${selected ? 'var(--primary)' : 'var(--border)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {selected && <span style={{ fontSize: 12, color: 'var(--primary)', fontWeight: 800 }}>✓</span>}
              </div>
              <div style={{ height: 60, backgroundColor: 'var(--border)', borderRadius: 8, marginBottom: 8 }} />
              <div style={{ fontSize: 14, fontWeight: '700', color: selected ? '#1a1000' : 'var(--text)', marginBottom: 2 }}>{s.nome}</div>
              <div style={{ fontSize: 12, color: selected ? '#1a1000' : 'var(--text-muted)' }}>
                R$ {Number(s.preco).toFixed(2)}
              </div>
              <div style={{ fontSize: 12, color: selected ? '#1a1000' : 'var(--text-muted)' }}>
                {s.duracao_min}min
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ fontSize: 11, color: 'var(--text-subtle)', textAlign: 'right', marginBottom: 10 }}>
        ARRASTE PARA O LADO PARA VER MAIS →
      </div>
      <button
        onClick={() => sel.length > 0 && onConfirm(sel)}
        style={{
          width: '100%', backgroundColor: sel.length > 0 ? 'var(--surface-el)' : 'var(--border)',
          borderRadius: 12, padding: 14, fontSize: 15,
          color: sel.length > 0 ? 'var(--text)' : 'var(--text-subtle)',
        }}
      >
        Enviar
      </button>
    </div>
  );
}
```

- [ ] **Step 2: BarberPicker.jsx**

```jsx
// chat/src/components/BarberPicker.jsx
import React from 'react';

export default function BarberPicker({ barbeiros, onSelect }) {
  return (
    <div style={{ padding: '0 16px 12px' }}>
      <div style={{ fontSize: 11, color: 'var(--text-subtle)', letterSpacing: 1, marginBottom: 8 }}>
        SELECIONE O PROFISSIONAL:
      </div>
      {barbeiros.map((b) => (
        <div
          key={b.id}
          onClick={() => onSelect(b)}
          style={{
            display: 'flex', alignItems: 'center', gap: 14,
            backgroundColor: 'var(--surface-el)', borderRadius: 12,
            padding: '12px 16px', marginBottom: 8,
            border: '1px solid var(--border)', cursor: 'pointer',
          }}
        >
          <div style={{
            width: 40, height: 40, borderRadius: 20,
            backgroundColor: 'var(--primary-muted)',
            border: '1px solid var(--primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 17, fontWeight: '700', color: 'var(--primary)',
          }}>
            {b.nome.charAt(0).toUpperCase()}
          </div>
          <span style={{ fontSize: 15, color: 'var(--text)', fontWeight: '600' }}>{b.nome}</span>
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add chat/src/components/ServicePicker.jsx chat/src/components/BarberPicker.jsx
git commit -m "feat(chat): add ServicePicker and BarberPicker components"
```

---

### Task 15: SlotPicker

**Files:**
- Create: `chat/src/components/SlotPicker.jsx`

- [ ] **Step 1: SlotPicker.jsx**

```jsx
// chat/src/components/SlotPicker.jsx
import React, { useState, useEffect } from 'react';

function toDateParam(d) {
  return d.toISOString().slice(0, 10);
}

function addDays(d, n) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export default function SlotPicker({ barbeiro_id, duracao_total, onSelect, getSlots }) {
  const today = new Date();
  const dias = Array.from({ length: 14 }, (_, i) => addDays(today, i));

  const [dataSel, setDataSel] = useState(today);
  const [slots, setSlots] = useState([]);
  const [slotSel, setSlotSel] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setSlots([]);
    setSlotSel(null);
    setLoading(true);
    getSlots(toDateParam(dataSel), barbeiro_id, duracao_total)
      .then(setSlots)
      .catch(() => setSlots([]))
      .finally(() => setLoading(false));
  }, [dataSel]);

  function labelData(d) {
    if (toDateParam(d) === toDateParam(today)) return 'HOJE';
    return `${String(d.getDate()).padStart(2, '0')}`;
  }

  function formatSlot(iso) {
    const d = new Date(iso);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function labelConfirm(iso) {
    const d = new Date(iso);
    return `${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()} às ${formatSlot(iso)}`;
  }

  return (
    <div style={{ padding: '0 16px 12px' }}>
      <div style={{ fontSize: 11, color: 'var(--text-subtle)', letterSpacing: 1, marginBottom: 8 }}>
        SELECIONE O DIA E HORÁRIO:
      </div>

      {/* Chips de data */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 8, marginBottom: 12 }}>
        {dias.map((d) => {
          const sel = toDateParam(d) === toDateParam(dataSel);
          return (
            <div
              key={toDateParam(d)}
              onClick={() => setDataSel(d)}
              style={{
                minWidth: 52, flexShrink: 0, borderRadius: 10,
                backgroundColor: sel ? 'var(--primary)' : 'var(--surface-el)',
                border: `1px solid ${sel ? 'var(--primary)' : 'var(--border)'}`,
                padding: '8px 6px', cursor: 'pointer', textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 9, color: sel ? '#1a1000' : 'var(--text-subtle)', fontWeight: '700' }}>
                {DIAS[d.getDay()]}
              </div>
              <div style={{ fontSize: 16, fontWeight: '800', color: sel ? '#1a1000' : 'var(--text)' }}>
                {labelData(d)}
              </div>
              <div style={{ fontSize: 9, color: sel ? '#1a1000' : 'var(--text-subtle)' }}>
                {MESES[d.getMonth()]}
              </div>
            </div>
          );
        })}
      </div>

      {/* Grid de horários */}
      {loading ? (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 20 }}>Carregando...</div>
      ) : slots.length === 0 ? (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 20 }}>
          Nenhum horário disponível
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 12 }}>
          {slots.map((s) => {
            const sel = slotSel === s.inicio;
            return (
              <button
                key={s.inicio}
                onClick={() => setSlotSel(s.inicio)}
                style={{
                  backgroundColor: sel ? 'var(--primary)' : 'var(--surface-el)',
                  color: sel ? '#1a1000' : 'var(--text)',
                  borderRadius: 10, padding: '12px 0',
                  fontSize: 14, fontWeight: sel ? '700' : '400',
                  border: `1px solid ${sel ? 'var(--primary)' : 'var(--border)'}`,
                }}
              >
                {formatSlot(s.inicio)}
              </button>
            );
          })}
        </div>
      )}

      {slotSel && (
        <>
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, marginBottom: 10 }}>
            {labelConfirm(slotSel)}
          </div>
          <button
            onClick={() => onSelect(slotSel, labelConfirm(slotSel))}
            style={{
              width: '100%', backgroundColor: 'var(--surface-el)',
              borderRadius: 12, padding: 14, fontSize: 15, color: 'var(--text)',
            }}
          >
            Enviar
          </button>
        </>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add chat/src/components/SlotPicker.jsx
git commit -m "feat(chat): add SlotPicker with date chips and time grid"
```

---

### Task 16: PhoneInput, ConfirmacaoView, MeusAgendamentos

**Files:**
- Create: `chat/src/components/PhoneInput.jsx`
- Create: `chat/src/components/ConfirmacaoView.jsx`
- Create: `chat/src/components/MeusAgendamentos.jsx`

- [ ] **Step 1: PhoneInput.jsx**

```jsx
// chat/src/components/PhoneInput.jsx
import React, { useState } from 'react';

export default function PhoneInput({ onSend }) {
  const [value, setValue] = useState('');

  return (
    <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', backgroundColor: 'var(--bg)' }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
        <div style={{
          backgroundColor: 'var(--surface-el)', border: '1px solid var(--border)',
          borderRadius: 12, padding: '14px 12px', fontSize: 20,
        }}>🇧🇷</div>
        <input
          type="tel"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && value.trim() && onSend(value.trim())}
          placeholder="Telefone"
          style={{
            flex: 1, backgroundColor: 'var(--surface-el)',
            border: '1px solid var(--border)', borderRadius: 12,
            padding: '14px 16px', fontSize: 15, color: 'var(--text)',
          }}
        />
      </div>
      <button
        onClick={() => value.trim() && onSend(value.trim())}
        style={{
          width: '100%', backgroundColor: 'var(--surface-el)',
          borderRadius: 12, padding: 14, fontSize: 15, color: 'var(--text-muted)',
        }}
      >
        Enviar
      </button>
    </div>
  );
}
```

- [ ] **Step 2: ConfirmacaoView.jsx**

```jsx
// chat/src/components/ConfirmacaoView.jsx
import React from 'react';

export default function ConfirmacaoView({ onMeusAgendamentos, onNovo }) {
  return (
    <div style={{ padding: '0 16px 12px', display: 'flex', flexDirection: 'column', gap: 8 }}>
      {[
        { label: 'Meus agendamentos', action: onMeusAgendamentos },
        { label: 'Novo agendamento', action: onNovo },
      ].map(({ label, action }) => (
        <button
          key={label}
          onClick={action}
          style={{
            width: '100%', backgroundColor: 'var(--surface-el)',
            borderRadius: 12, padding: 14, fontSize: 15, color: 'var(--text-muted)',
            border: '1px solid var(--border)',
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
```

- [ ] **Step 3: MeusAgendamentos.jsx**

```jsx
// chat/src/components/MeusAgendamentos.jsx
import React from 'react';

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function formatData(iso) {
  const d = new Date(iso);
  return `${DIAS[d.getDay()]}, ${d.getDate()} ${MESES[d.getMonth()]} às ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
}

export default function MeusAgendamentos({ agendamentos, onCancelar, onVoltar }) {
  return (
    <div style={{ flex: 1, overflow: 'auto' }}>
      <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={onVoltar} style={{ background: 'none', fontSize: 22, color: 'var(--text)' }}>←</button>
        <div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Meus</div>
          <div style={{ fontSize: 28, fontWeight: '800', color: 'var(--text)' }}>Agendamentos</div>
        </div>
      </div>

      {agendamentos.length === 0 ? (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>
          Nenhum agendamento futuro
        </div>
      ) : (
        agendamentos.map((a) => (
          <div key={a.id} style={{
            margin: '0 16px 12px',
            backgroundColor: 'var(--surface-el)',
            borderRadius: 14,
            padding: 16,
            border: '1px solid var(--border)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 6 }}>{formatData(a.inicio)}</div>
              <button
                onClick={() => onCancelar(a.id)}
                style={{
                  backgroundColor: 'var(--danger)', borderRadius: 6,
                  padding: '4px 10px', fontSize: 11, color: '#fff', fontWeight: '700',
                }}
              >
                CANCELAR
              </button>
            </div>
            <div style={{ fontSize: 17, fontWeight: '700', color: 'var(--text)' }}>{a.servico}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              PROFISSIONAL: {a.barbeiro.toUpperCase()}
            </div>
            <div style={{ fontSize: 15, fontWeight: '700', color: 'var(--primary)', marginTop: 6 }}>
              R$ {Number(a.preco).toFixed(2)}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add chat/src/components/PhoneInput.jsx chat/src/components/ConfirmacaoView.jsx chat/src/components/MeusAgendamentos.jsx
git commit -m "feat(chat): add PhoneInput, ConfirmacaoView, MeusAgendamentos components"
```

---

### Task 17: App.jsx — orquestração do chat

**Files:**
- Create: `chat/src/App.jsx`

- [ ] **Step 1: Criar App.jsx**

```jsx
// chat/src/App.jsx
import React, { useEffect, useRef } from 'react';
import { useChat } from './hooks/useChat';
import { usePublicApi } from './hooks/usePublicApi';
import ChatBubble from './components/ChatBubble';
import TypingIndicator from './components/TypingIndicator';
import InputField from './components/InputField';
import ServicePicker from './components/ServicePicker';
import BarberPicker from './components/BarberPicker';
import SlotPicker from './components/SlotPicker';
import PhoneInput from './components/PhoneInput';
import ConfirmacaoView from './components/ConfirmacaoView';
import MeusAgendamentos from './components/MeusAgendamentos';

// Extrai slug da URL: /SLUG ou ?slug=SLUG
function getSlug() {
  const path = window.location.pathname.replace(/^\//, '');
  if (path) return path;
  return new URLSearchParams(window.location.search).get('slug') || '';
}

export default function App() {
  const slug = getSlug();
  const api = usePublicApi(slug);
  const chat = useChat(slug);
  const bottomRef = useRef(null);

  useEffect(() => { chat.iniciar(); }, []);
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat.messages, chat.step, chat.loading]);

  if (chat.step === 'meus_agendamentos') {
    return (
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg)' }}>
        <MeusAgendamentos
          agendamentos={chat.meusAgendamentos}
          onCancelar={chat.cancelarAgendamento}
          onVoltar={() => chat.novoAgendamento()}
        />
      </div>
    );
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg)' }}>
      {/* Área de mensagens */}
      <div style={{ flex: 1, overflowY: 'auto', paddingTop: 20, paddingBottom: 8 }}>
        {chat.messages.map((m, i) => (
          <ChatBubble key={i} role={m.role} text={m.text} />
        ))}
        {chat.loading && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      {/* Área de input conforme o passo */}
      {chat.step === 'nome' && (
        <InputField placeholder="Seu nome e sobrenome" onSend={chat.enviarNome} />
      )}

      {chat.step === 'email' && (
        <InputField
          placeholder="Seu email"
          type="email"
          onSend={chat.enviarEmail}
          extraButton={
            <button
              onClick={() => chat.enviarEmail('')}
              style={{
                width: '100%', background: 'none',
                padding: '10px 14px', fontSize: 15, color: 'var(--text-muted)',
              }}
            >
              Pular
            </button>
          }
        />
      )}

      {chat.step === 'servico' && (
        <ServicePicker servicos={chat.servicos} onConfirm={chat.enviarServicos} />
      )}

      {chat.step === 'barbeiro' && (
        <BarberPicker barbeiros={chat.barbeiros} onSelect={chat.enviarBarbeiro} />
      )}

      {chat.step === 'slot' && (
        <SlotPicker
          barbeiro_id={chat.barbeiro?.id}
          duracao_total={chat.servicosSel.reduce((acc, id) => {
            const s = chat.servicos.find((sv) => sv.id === id);
            return acc + (s?.duracao_min || 0);
          }, 0)}
          onSelect={chat.enviarSlot}
          getSlots={api.getSlots}
        />
      )}

      {chat.step === 'telefone' && (
        <PhoneInput onSend={chat.enviarTelefone} />
      )}

      {chat.step === 'confirmacao' && (
        <ConfirmacaoView
          onMeusAgendamentos={chat.carregarMeusAgendamentos}
          onNovo={chat.novoAgendamento}
        />
      )}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add chat/src/App.jsx
git commit -m "feat(chat): add App.jsx orchestrating full chatbot flow"
```

---

### Task 18: Servir o chatbot via Node e build final

**Files:**
- Modify: `backend/src/server.js`

- [ ] **Step 1: Servir static e rota catch-all**

Abrir `backend/src/server.js` e adicionar após os imports existentes:

```js
const path = require('path');
```

Adicionar antes do handler de erros (`app.use((err, ...`):

```js
// Servir chatbot web
const chatDir = path.join(__dirname, '../../backend/public/chat');
app.use('/chat', require('express').static(chatDir));
app.get('/chat/:slug', (req, res) => {
  res.sendFile(path.join(chatDir, 'index.html'));
});
```

- [ ] **Step 2: Fazer o build do chatbot**

```bash
cd chat && npm run build
# Esperado: arquivos em backend/public/chat/
ls ../backend/public/chat/
# Esperado: index.html, assets/
```

- [ ] **Step 3: Testar abrindo no browser**

Com o backend rodando:

```bash
cd backend && node src/server.js
# Abrir: http://localhost:3000/chat/SEU_SLUG
# Esperado: chatbot abre, exibe saudação, solicita nome
```

- [ ] **Step 4: Commit**

```bash
git add backend/src/server.js backend/public/chat/
git commit -m "feat(backend): serve chatbot static build at /chat/:slug"
```

---

## Self-Review

### Spec coverage

| Requisito do spec | Task |
|---|---|
| ServiçosScreen CRUD | Task 2 |
| ProdutosScreen CRUD | Task 3 |
| Drawer + rotas navigator | Task 4 |
| `GET /p/:slug` | Task 7 |
| `GET /p/:slug/servicos` | Task 7 |
| `GET /p/:slug/barbeiros?servico_id[]=` | Task 7 |
| `GET /p/:slug/slots` com duracao_total | Task 6 + 7 |
| `POST /p/:slug/agendar` upsert cliente | Task 5 + 7 |
| `GET /p/:slug/agendamentos?telefone=` | Task 7 |
| `PATCH /p/:slug/agendamentos/:id/cancelar` | Task 7 |
| usePublicApi | Task 11 |
| useChat máquina de estados | Task 12 |
| SAUDACAO → NOME → EMAIL → SERVICO | Task 12 |
| BARBEIRO (só se 2+ profissionais) | Task 12 |
| Erro se nenhum profissional | Task 12 |
| SLOT com duração somada | Task 15 |
| TELEFONE | Task 16 |
| CONFIRMACAO + botões | Task 16 |
| MEUS_AGENDAMENTOS com cancelar | Task 16 |
| App.jsx orquestrando o fluxo | Task 17 |
| Build e serve pelo Node | Task 18 |

Todas as seções do spec têm task correspondente. ✓

### Sem placeholders ✓

Cada step tem código real ou comando específico.

### Consistência de tipos ✓

- `useChat` expõe `enviarServicos(ids: string[])`, `ServicePicker` chama `onConfirm(ids)` — match ✓  
- `SlotPicker` recebe `getSlots` do `usePublicApi`, que retorna `{ inicio, fim }[]` — `SlotPicker` usa `s.inicio` — match ✓  
- `publicController.getSlots` espera `duracao_total` (query param), `usePublicApi.getSlots` passa `duracao_total` — match ✓  
- `MeusAgendamentos` usa `a.servico`, `a.barbeiro`, `a.preco` — `publicRepository.getAgendamentosPub` retorna esses campos — match ✓
