import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, TextInput, TouchableOpacity,
  StyleSheet, Modal, ActivityIndicator, StatusBar,
} from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { getClientes, getHistorico } from '../services/clienteService';
import { formatTime, formatDate } from '../utils/dateHelpers';

const STATUS_LABEL = { AGENDADO: 'Agendado', CONFIRMADO: 'Confirmado', CANCELADO: 'Cancelado', CONCLUIDO: 'Concluído' };
const STATUS_COLOR = {
  AGENDADO: colors.statusAgendado, CONFIRMADO: colors.statusConfirmado,
  CANCELADO: colors.statusCancelado, CONCLUIDO: colors.statusConcluido,
};

export default function ClientesScreen() {
  const [clientes, setClientes] = useState([]);
  const [busca, setBusca] = useState('');
  const [loading, setLoading] = useState(false);
  const [selecionado, setSelecionado] = useState(null);
  const [historico, setHistorico] = useState([]);

  useEffect(() => { carregar(''); }, []);

  async function carregar(texto) {
    setBusca(texto); setLoading(true);
    try { setClientes(await getClientes(texto || undefined)); }
    finally { setLoading(false); }
  }

  async function abrirHistorico(c) {
    setSelecionado(c);
    setHistorico(await getHistorico(c.id));
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.surface} />

      <View style={styles.header}>
        <Text style={styles.titulo}>Clientes</Text>
        <View style={styles.searchContainer}>
          <Feather name="search" size={16} color={colors.textMuted} style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por nome..."
            value={busca}
            onChangeText={carregar}
            placeholderTextColor={colors.textSubtle}
          />
          {busca.length > 0 && (
            <TouchableOpacity onPress={() => carregar('')}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingArea}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={clientes}
          keyExtractor={(i) => i.id}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.item} onPress={() => abrirHistorico(item)} activeOpacity={0.75}>
              <View style={styles.avatar}>
                <Text style={styles.avatarTxt}>{item.nome.charAt(0).toUpperCase()}</Text>
              </View>
              <View style={styles.itemInfo}>
                <Text style={styles.nome}>{item.nome}</Text>
                {item.telefone && (
                  <View style={styles.telRow}>
                    <Feather name="phone" size={11} color={colors.textMuted} style={{ marginRight: 4 }} />
                    <Text style={styles.tel}>{item.telefone}</Text>
                  </View>
                )}
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textSubtle} />
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.emptyArea}>
              <Ionicons name="people-outline" size={40} color={colors.textSubtle} style={{ marginBottom: 12 }} />
              <Text style={styles.emptyTxt}>Nenhum cliente encontrado</Text>
            </View>
          }
          contentContainerStyle={{ paddingBottom: 40 }}
        />
      )}

      <Modal visible={!!selecionado} animationType="slide" transparent>
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <View style={styles.modalAvatar}>
                <Text style={styles.modalAvatarTxt}>{selecionado?.nome.charAt(0).toUpperCase()}</Text>
              </View>
              <View>
                <Text style={styles.modalTitulo}>{selecionado?.nome}</Text>
                <Text style={styles.modalSub}>Histórico de atendimentos</Text>
              </View>
            </View>

            <FlatList
              data={historico}
              keyExtractor={(i) => i.id}
              renderItem={({ item }) => (
                <View style={styles.histItem}>
                  <View style={styles.histLeft}>
                    <Text style={styles.histData}>{formatDate(item.inicio)}</Text>
                    <Text style={styles.histHora}>{formatTime(item.inicio)}</Text>
                  </View>
                  <View style={styles.histRight}>
                    <Text style={styles.histServico}>{item.servico}</Text>
                    <View style={[styles.statusBadge, { backgroundColor: STATUS_COLOR[item.status] + '22' }]}>
                      <Text style={[styles.statusTxt, { color: STATUS_COLOR[item.status] }]}>
                        {STATUS_LABEL[item.status] || item.status}
                      </Text>
                    </View>
                  </View>
                </View>
              )}
              ListEmptyComponent={<Text style={styles.emptyHistTxt}>Nenhum atendimento registrado</Text>}
              style={{ maxHeight: 340 }}
            />

            <TouchableOpacity style={styles.btnFechar} onPress={() => setSelecionado(null)}>
              <Text style={styles.btnFecharTxt}>FECHAR</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingTop: 56, paddingHorizontal: 20, paddingBottom: 16,
    backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  titulo: { fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: 14, letterSpacing: 1 },
  searchContainer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surfaceElevated, borderWidth: 1, borderColor: colors.border,
    borderRadius: 10, paddingHorizontal: 12,
  },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 15, color: colors.text },
  loadingArea: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  item: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  avatar: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: colors.primaryMuted, borderWidth: 1, borderColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', marginRight: 14,
  },
  avatarTxt: { color: colors.primary, fontWeight: '700', fontSize: 17 },
  itemInfo: { flex: 1 },
  nome: { fontSize: 15, fontWeight: '600', color: colors.text },
  telRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  tel: { fontSize: 12, color: colors.textMuted },
  emptyArea: { alignItems: 'center', paddingTop: 80 },
  emptyTxt: { color: colors.textMuted, fontSize: 15 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' },
  modal: {
    backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingTop: 12, paddingHorizontal: 24, paddingBottom: 40,
    borderTopWidth: 1, borderColor: colors.border, maxHeight: '80%',
  },
  modalHandle: {
    width: 36, height: 4, borderRadius: 2, backgroundColor: colors.border,
    alignSelf: 'center', marginBottom: 24,
  },
  modalHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  modalAvatar: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: colors.primaryMuted, borderWidth: 1, borderColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', marginRight: 14,
  },
  modalAvatarTxt: { color: colors.primary, fontWeight: '800', fontSize: 20 },
  modalTitulo: { fontSize: 18, fontWeight: '800', color: colors.text },
  modalSub: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  histItem: {
    flexDirection: 'row', paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: colors.border, alignItems: 'center',
  },
  histLeft: { width: 72 },
  histData: { fontSize: 11, color: colors.textMuted, fontWeight: '600' },
  histHora: { fontSize: 13, color: colors.primary, fontWeight: '700', marginTop: 2 },
  histRight: { flex: 1, paddingLeft: 14 },
  histServico: { fontSize: 14, color: colors.text, fontWeight: '600', marginBottom: 4 },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  statusTxt: { fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  emptyHistTxt: { textAlign: 'center', color: colors.textMuted, paddingVertical: 24, fontSize: 14 },
  btnFechar: {
    backgroundColor: colors.surfaceElevated, borderRadius: 10, padding: 14,
    alignItems: 'center', marginTop: 20, borderWidth: 1, borderColor: colors.border,
  },
  btnFecharTxt: { color: colors.textMuted, fontSize: 13, fontWeight: '700', letterSpacing: 2 },
});
