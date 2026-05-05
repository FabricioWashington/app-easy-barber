import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  RefreshControl, ActivityIndicator, StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { DrawerContext } from '../navigation/AppNavigator';
import { useAuth } from '../hooks/useAuth';
import { useAgenda } from '../hooks/useAgenda';
import { useSubscription } from '../hooks/useSubscription';
import AgendaBloco from '../components/AgendaBloco';
import BlocoFechado from '../components/BlocoFechado';
import { colors } from '../theme/colors';
import { formatDate, addDays, toDateParam } from '../utils/dateHelpers';
import { updateAgendamento } from '../services/agendamentoService';
import { getHorarios } from '../services/barbeiroService';

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function buildTimeline(agendamentos, horarioDia) {
  const items = agendamentos.map((ag) => ({ type: 'agendamento', ...ag, _sortKey: ag.inicio }));

  if (horarioDia?.almoco_inicio && horarioDia?.almoco_fim) {
    items.push({
      type: 'horario_fechado',
      id: 'almoco',
      inicio: horarioDia.almoco_inicio.slice(0, 5),
      fim: horarioDia.almoco_fim.slice(0, 5),
      _sortKey: `1970-01-01T${horarioDia.almoco_inicio.slice(0, 5)}:00`,
    });
  }

  items.sort((a, b) => (a._sortKey < b._sortKey ? -1 : 1));
  return items;
}

export default function AgendaScreen() {
  const { user } = useAuth();
  const { agendamentos, loading, selectedDate, refresh, changeDate } = useAgenda();
  const { subscription } = useSubscription();
  const navigation = useNavigation();
  const { openDrawer } = React.useContext(DrawerContext);
  const [horarios, setHorarios] = useState([]);

  useEffect(() => {
    refresh();
    getHorarios().then(setHorarios).catch(() => {});
  }, []);

  const diasRestantes = subscription?.diasRestantes || 0;
  const showTrialBanner = subscription?.status === 'trial' && diasRestantes <= 7 && !subscription?.expirado;

  const diasSemana = Array.from({ length: 7 }, (_, i) => addDays(selectedDate, i - 3));

  const horarioDia = horarios.find((h) => h.dia_semana === selectedDate.getDay()) || null;
  const timeline = buildTimeline(agendamentos, horarioDia);

  function renderItem({ item }) {
    if (item.type === 'horario_fechado') {
      return (
        <BlocoFechado
          inicio={item.inicio}
          fim={item.fim}
          onEditPress={() => navigation.navigate('Configuracoes')}
        />
      );
    }
    return (
      <AgendaBloco
        agendamento={item}
        isAdmin={user?.perfil === 'ADMIN'}
        onPress={async (ag) => {
          if (ag.status === 'AGENDADO') {
            await updateAgendamento(ag.id, { status: 'CONFIRMADO' });
            refresh();
          }
        }}
      />
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {showTrialBanner && (
        <View style={styles.trialBanner}>
          <Ionicons name="time-outline" size={14} color={colors.primary} style={{ marginRight: 6 }} />
          <Text style={styles.trialTxt}>Trial expira em {diasRestantes} dia(s)</Text>
          <Text style={styles.trialLink}>  Assinar</Text>
          <Ionicons name="arrow-forward" size={12} color={colors.primary} />
        </View>
      )}

      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>Agenda</Text>
          <TouchableOpacity
            style={styles.menuBtn}
            onPress={openDrawer}
          >
            <Ionicons name="menu-outline" size={26} color={colors.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.dateSelectorRow}>
          <TouchableOpacity style={styles.arrowBtn} onPress={() => changeDate(addDays(selectedDate, -1))}>
            <Ionicons name="chevron-back" size={20} color={colors.primary} />
          </TouchableOpacity>

          <View style={styles.dateChips}>
            {diasSemana.map((d, i) => {
              const isSelected = toDateParam(d) === toDateParam(selectedDate);
              return (
                <TouchableOpacity
                  key={i}
                  style={[styles.chip, isSelected && styles.chipSelected]}
                  onPress={() => changeDate(d)}
                >
                  <Text style={[styles.chipDow, isSelected && styles.chipTxtSelected]}>
                    {DIAS_SEMANA[d.getDay()]}
                  </Text>
                  <Text style={[styles.chipDay, isSelected && styles.chipTxtSelected]}>
                    {d.getDate()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity style={styles.arrowBtn} onPress={() => changeDate(addDays(selectedDate, 1))}>
            <Ionicons name="chevron-forward" size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>

        <Text style={styles.dateLabel}>{formatDate(toDateParam(selectedDate) + 'T12:00:00')}</Text>
      </View>

      {loading ? (
        <View style={styles.loadingArea}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={timeline}
          keyExtractor={(item) => item.id?.toString() || item.type + item.inicio}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={() => refresh()} tintColor={colors.primary} />
          }
          renderItem={renderItem}
          ListEmptyComponent={
            <View style={styles.emptyArea}>
              <Ionicons name="calendar-outline" size={40} color={colors.textSubtle} style={{ marginBottom: 12 }} />
              <Text style={styles.emptyTxt}>Nenhum agendamento</Text>
              <Text style={styles.emptySub}>Toque em + para criar</Text>
            </View>
          }
          contentContainerStyle={{ paddingVertical: 12, paddingBottom: 100 }}
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('NovoAgendamento')}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={28} color={colors.background} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  trialBanner: {
    backgroundColor: colors.primaryMuted,
    borderBottomWidth: 1,
    borderBottomColor: colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  trialTxt: { color: colors.primary, fontSize: 13 },
  trialLink: { color: colors.primary, fontSize: 13, fontWeight: '700' },

  header: {
    paddingTop: 56,
    paddingBottom: 16,
    paddingHorizontal: 20,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: { fontSize: 24, fontWeight: '800', color: colors.text, letterSpacing: 1 },
  menuBtn: {
    width: 32, height: 32,
    alignItems: 'center', justifyContent: 'center',
  },

  dateSelectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  arrowBtn: { padding: 4 },
  dateChips: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginHorizontal: 4,
  },
  chip: {
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 6,
    borderRadius: 8,
    minWidth: 34,
  },
  chipSelected: { backgroundColor: colors.primary },
  chipDow: { fontSize: 9, color: colors.textMuted, fontWeight: '600', letterSpacing: 0.5, marginBottom: 2 },
  chipDay: { fontSize: 15, color: colors.text, fontWeight: '700' },
  chipTxtSelected: { color: colors.background },

  dateLabel: { fontSize: 12, color: colors.textMuted, letterSpacing: 1, textTransform: 'uppercase' },

  loadingArea: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyArea: { alignItems: 'center', marginTop: 80 },
  emptyTxt: { fontSize: 16, color: colors.textMuted, fontWeight: '600' },
  emptySub: { fontSize: 13, color: colors.textSubtle, marginTop: 4 },

  fab: {
    position: 'absolute',
    bottom: 28,
    right: 24,
    backgroundColor: colors.primary,
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: colors.primary,
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
});
