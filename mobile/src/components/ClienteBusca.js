import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Modal, FlatList } from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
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
      <View style={styles.searchContainer}>
        <Feather name="search" size={16} color={colors.textMuted} style={{ marginRight: 8 }} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar cliente pelo nome..."
          value={busca}
          onChangeText={pesquisar}
          placeholderTextColor={colors.textSubtle}
        />
      </View>

      {resultados.length > 0 && (
        <View style={styles.resultList}>
          {resultados.map((item) => (
            <TouchableOpacity key={item.id} style={styles.resultItem} onPress={() => onSelect(item)} activeOpacity={0.75}>
              <View style={styles.resultAvatar}>
                <Text style={styles.resultAvatarTxt}>{item.nome.charAt(0).toUpperCase()}</Text>
              </View>
              <View>
                <Text style={styles.resultNome}>{item.nome}</Text>
                {item.telefone && <Text style={styles.resultTel}>{item.telefone}</Text>}
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <TouchableOpacity style={styles.btnNovo} onPress={() => setShowNovo(true)}>
        <Ionicons name="person-add-outline" size={16} color={colors.primary} style={{ marginRight: 8 }} />
        <Text style={styles.btnNovoTxt}>Cadastrar novo cliente</Text>
      </TouchableOpacity>

      <Modal visible={showNovo} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Novo Cliente</Text>

            <Text style={styles.fieldLabel}>NOME</Text>
            <View style={styles.inputWrap}>
              <Feather name="user" size={15} color={colors.textMuted} style={{ marginRight: 8 }} />
              <TextInput
                style={styles.input}
                placeholder="Nome completo *"
                value={nome}
                onChangeText={setNome}
                placeholderTextColor={colors.textSubtle}
              />
            </View>

            <Text style={styles.fieldLabel}>TELEFONE</Text>
            <View style={styles.inputWrap}>
              <Feather name="phone" size={15} color={colors.textMuted} style={{ marginRight: 8 }} />
              <TextInput
                style={styles.input}
                placeholder="(XX) XXXXX-XXXX"
                value={tel}
                onChangeText={setTel}
                keyboardType="phone-pad"
                placeholderTextColor={colors.textSubtle}
              />
            </View>

            <TouchableOpacity style={styles.btnSalvar} onPress={criar}>
              <Text style={styles.btnSalvarTxt}>SALVAR CLIENTE</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowNovo(false)} style={styles.btnCancelarArea}>
              <Text style={styles.btnCancelarTxt}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: 10, paddingHorizontal: 12, marginBottom: 8,
  },
  searchInput: { flex: 1, paddingVertical: 13, fontSize: 15, color: colors.text },
  resultList: {
    backgroundColor: colors.surface, borderRadius: 10, borderWidth: 1,
    borderColor: colors.border, marginBottom: 8, overflow: 'hidden',
  },
  resultItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  resultAvatar: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: colors.primaryMuted, borderWidth: 1, borderColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  resultAvatarTxt: { color: colors.primary, fontWeight: '700', fontSize: 14 },
  resultNome: { fontSize: 15, fontWeight: '600', color: colors.text },
  resultTel: { fontSize: 12, color: colors.textMuted, marginTop: 1 },
  btnNovo: {
    paddingVertical: 14, alignItems: 'center', flexDirection: 'row', justifyContent: 'center',
    borderWidth: 1, borderColor: colors.border, borderRadius: 10, borderStyle: 'dashed',
  },
  btnNovoTxt: { color: colors.primary, fontSize: 14, fontWeight: '600' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modal: {
    backgroundColor: colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: 28, paddingBottom: 40, borderTopWidth: 1, borderColor: colors.border,
  },
  modalHandle: {
    width: 36, height: 4, borderRadius: 2, backgroundColor: colors.border,
    alignSelf: 'center', marginBottom: 20,
  },
  modalTitle: { fontSize: 20, fontWeight: '800', color: colors.text, marginBottom: 24 },
  fieldLabel: { fontSize: 10, fontWeight: '700', color: colors.textMuted, letterSpacing: 2, marginBottom: 8 },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surfaceElevated, borderWidth: 1, borderColor: colors.border,
    borderRadius: 10, paddingHorizontal: 14, marginBottom: 16,
  },
  input: { flex: 1, paddingVertical: 14, fontSize: 15, color: colors.text },
  btnSalvar: {
    backgroundColor: colors.primary, borderRadius: 10, padding: 15,
    alignItems: 'center', marginTop: 8,
  },
  btnSalvarTxt: { color: colors.background, fontSize: 13, fontWeight: '800', letterSpacing: 3 },
  btnCancelarArea: { paddingTop: 16, alignItems: 'center' },
  btnCancelarTxt: { color: colors.textMuted, fontSize: 14 },
});
