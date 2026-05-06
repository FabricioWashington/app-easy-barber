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
