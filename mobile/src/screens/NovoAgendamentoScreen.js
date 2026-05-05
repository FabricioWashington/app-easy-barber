import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet,
  ActivityIndicator, Alert, StatusBar,
} from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../hooks/useAuth';
import ClienteBusca from '../components/ClienteBusca';
import SlotList from '../components/SlotList';
import { getServicos } from '../services/servicoService';
import { getBarbeiros } from '../services/barbeiroService';
import { getSlots } from '../services/agendaService';
import { createAgendamento } from '../services/agendamentoService';
import { colors } from '../theme/colors';
import { toDateParam, addDays, formatDate } from '../utils/dateHelpers';

const PASSOS = ['Cliente', 'Serviço', 'Barbeiro', 'Horário'];

export default function NovoAgendamentoScreen() {
  const { user } = useAuth();
  const navigation = useNavigation();
  const [passo, setPasso] = useState(0);
  const [cliente, setCliente] = useState(null);
  const [servico, setServico] = useState(null);
  const [barbeiro, setBarbeiro] = useState(null);
  const [data, setData] = useState(new Date());
  const [slot, setSlot] = useState(null);
  const [servicos, setServicos] = useState([]);
  const [barbeiros, setBarbeiros] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getServicos().then(setServicos);
    if (user.perfil === 'ADMIN') getBarbeiros().then(setBarbeiros);
    else setBarbeiro({ id: user.id, nome: user.nome });
  }, []);

  useEffect(() => {
    if (passo === 3 && servico && barbeiro) carregarSlots();
  }, [passo, data]);

  async function carregarSlots() {
    setLoading(true);
    try { setSlots(await getSlots(toDateParam(data), barbeiro.id, servico.id)); }
    finally { setLoading(false); }
  }

  async function confirmar() {
    if (!cliente || !servico || !barbeiro || !slot) return;
    setLoading(true);
    try {
      await createAgendamento({
        cliente_id: cliente.id, barbeiro_id: barbeiro.id,
        servico_id: servico.id, inicio: slot,
      });
      navigation.navigate('Agenda');
    } catch (err) {
      Alert.alert('Erro', err.response?.data?.erro || 'Não foi possível criar o agendamento');
    } finally { setLoading(false); }
  }

  const passosTotais = user.perfil === 'ADMIN' ? 4 : 3;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.surface} />

      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={24} color={colors.primary} />
          </TouchableOpacity>
          <Text style={styles.titulo}>Novo Agendamento</Text>
          <View style={{ width: 32 }} />
        </View>

        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${((passo + 1) / passosTotais) * 100}%` }]} />
        </View>

        <View style={styles.passos}>
          {PASSOS.slice(0, passosTotais).map((p, i) => (
            <View key={p} style={styles.passoItem}>
              <View style={[
                styles.passoCircle,
                i < passo && styles.passoCircleDone,
                i === passo && styles.passoCircleAtivo,
              ]}>
                {i < passo
                  ? <Ionicons name="checkmark" size={12} color={colors.primary} />
                  : <Text style={[styles.passoNum, i === passo && styles.passoNumAtivo]}>{i + 1}</Text>
                }
              </View>
              <Text style={[styles.passoLabel, i === passo && styles.passoLabelAtivo]}>{p}</Text>
            </View>
          ))}
        </View>
      </View>

      <ScrollView style={styles.corpo} keyboardShouldPersistTaps="handled">
        {passo === 0 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Selecione o cliente</Text>
            <ClienteBusca onSelect={(c) => { setCliente(c); setPasso(1); }} />
          </View>
        )}

        {passo === 1 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Selecione o serviço</Text>
            {servicos.map((s) => (
              <TouchableOpacity
                key={s.id}
                style={[styles.opcao, servico?.id === s.id && styles.opcaoSel]}
                onPress={() => { setServico(s); setPasso(user.perfil === 'ADMIN' ? 2 : 3); }}
                activeOpacity={0.75}
              >
                <View style={styles.opcaoLeft}>
                  <Text style={[styles.opcaoNome, servico?.id === s.id && styles.opcaoNomeSel]}>{s.nome}</Text>
                  <Text style={styles.opcaoDet}>{s.duracao_min} min</Text>
                </View>
                <Text style={[styles.opcaoPreco, servico?.id === s.id && styles.opcaoPrecSel]}>
                  R$ {Number(s.preco).toFixed(2)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {passo === 2 && user.perfil === 'ADMIN' && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Selecione o barbeiro</Text>
            {barbeiros.map((b) => (
              <TouchableOpacity
                key={b.id}
                style={[styles.opcao, barbeiro?.id === b.id && styles.opcaoSel]}
                onPress={() => { setBarbeiro(b); setPasso(3); }}
                activeOpacity={0.75}
              >
                <View style={styles.barbeiroBadge}>
                  <Text style={styles.barbeiroInitial}>{b.nome.charAt(0).toUpperCase()}</Text>
                </View>
                <Text style={[styles.opcaoNome, barbeiro?.id === b.id && styles.opcaoNomeSel]}>{b.nome}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {passo === 3 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Escolha o dia</Text>
            <View style={styles.navData}>
              <TouchableOpacity style={styles.navBtn} onPress={() => setData(addDays(data, -1))}>
                <Ionicons name="chevron-back" size={20} color={colors.primary} />
              </TouchableOpacity>
              <Text style={styles.dataTxt}>{formatDate(toDateParam(data) + 'T12:00:00')}</Text>
              <TouchableOpacity style={styles.navBtn} onPress={() => setData(addDays(data, 1))}>
                <Ionicons name="chevron-forward" size={20} color={colors.primary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.stepTitle}>Horários disponíveis</Text>
            {loading
              ? <ActivityIndicator color={colors.primary} style={{ marginTop: 20 }} />
              : <SlotList slots={slots} selected={slot} onSelect={setSlot} />
            }
          </View>
        )}
      </ScrollView>

      <View style={styles.rodape}>
        {passo > 0 && (
          <TouchableOpacity style={styles.btnVoltar} onPress={() => setPasso(passo - 1)}>
            <Text style={styles.btnVoltarTxt}>Voltar</Text>
          </TouchableOpacity>
        )}
        {passo === 3 && slot && (
          <TouchableOpacity
            style={[styles.btnConfirmar, loading && { opacity: 0.6 }]}
            onPress={confirmar}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color={colors.background} />
              : <Text style={styles.btnConfirmarTxt}>CONFIRMAR</Text>
            }
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingTop: 52, paddingBottom: 16, paddingHorizontal: 20,
    backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  backBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  titulo: { fontSize: 17, fontWeight: '700', color: colors.text },
  progressBar: { height: 2, backgroundColor: colors.border, borderRadius: 2, marginBottom: 16, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.primary, borderRadius: 2 },
  passos: { flexDirection: 'row', justifyContent: 'space-between' },
  passoItem: { alignItems: 'center', flex: 1 },
  passoCircle: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: colors.surfaceElevated, borderWidth: 1, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center', marginBottom: 4,
  },
  passoCircleAtivo: { backgroundColor: colors.primary, borderColor: colors.primary },
  passoCircleDone: { backgroundColor: colors.primaryMuted, borderColor: colors.primary },
  passoNum: { fontSize: 11, color: colors.textMuted, fontWeight: '700' },
  passoNumAtivo: { color: colors.background },
  passoLabel: { fontSize: 10, color: colors.textSubtle, letterSpacing: 0.5 },
  passoLabelAtivo: { color: colors.primary, fontWeight: '600' },
  corpo: { flex: 1, paddingHorizontal: 20 },
  stepContent: { paddingTop: 24, paddingBottom: 20 },
  stepTitle: {
    fontSize: 13, fontWeight: '700', color: colors.textMuted,
    letterSpacing: 2, textTransform: 'uppercase', marginBottom: 16,
  },
  opcao: {
    backgroundColor: colors.surface, borderRadius: 12, padding: 16, marginBottom: 8,
    borderWidth: 1, borderColor: colors.border, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'space-between',
  },
  opcaoSel: { borderColor: colors.primary, backgroundColor: colors.primaryMuted },
  opcaoLeft: { flex: 1 },
  opcaoNome: { fontSize: 15, fontWeight: '600', color: colors.text },
  opcaoNomeSel: { color: colors.primary },
  opcaoDet: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  opcaoPreco: { fontSize: 15, fontWeight: '700', color: colors.textMuted },
  opcaoPrecSel: { color: colors.primary },
  barbeiroBadge: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.primaryMuted, borderWidth: 1, borderColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  barbeiroInitial: { color: colors.primary, fontWeight: '700', fontSize: 15 },
  navData: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 24, gap: 20 },
  navBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.surfaceElevated, borderWidth: 1, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  dataTxt: { fontSize: 16, fontWeight: '700', color: colors.text },
  rodape: {
    flexDirection: 'row', padding: 20, gap: 12,
    backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border,
  },
  btnVoltar: {
    flex: 1, borderRadius: 10, padding: 14,
    alignItems: 'center', borderWidth: 1, borderColor: colors.border,
  },
  btnVoltarTxt: { color: colors.textMuted, fontSize: 15, fontWeight: '600' },
  btnConfirmar: {
    flex: 2, backgroundColor: colors.primary, borderRadius: 10, padding: 14, alignItems: 'center',
  },
  btnConfirmarTxt: { color: colors.background, fontSize: 13, fontWeight: '800', letterSpacing: 3 },
});
