import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { formatTime } from '../utils/dateHelpers';

const STATUS_CONFIG = {
  AGENDADO:  { color: colors.statusAgendado,  label: 'AGENDADO' },
  CONFIRMADO:{ color: colors.statusConfirmado, label: 'CONFIRMADO' },
  CANCELADO: { color: colors.statusCancelado,  label: 'CANCELADO' },
  CONCLUIDO: { color: colors.statusConcluido,  label: 'CONCLUÍDO' },
};

export default function AgendaBloco({ agendamento, isAdmin, onPress }) {
  const config = STATUS_CONFIG[agendamento.status] || STATUS_CONFIG.AGENDADO;

  return (
    <TouchableOpacity onPress={() => onPress && onPress(agendamento)} activeOpacity={0.75}>
      <View style={[styles.card, { borderLeftColor: config.color }]}>
        <View style={styles.timeCol}>
          <Text style={styles.timeStart}>{formatTime(agendamento.inicio)}</Text>
          <View style={styles.timeLine} />
          <Text style={styles.timeEnd}>{formatTime(agendamento.fim)}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoCol}>
          <Text style={styles.clienteNome} numberOfLines={1}>{agendamento.cliente}</Text>
          <Text style={styles.servicoNome} numberOfLines={1}>{agendamento.servico}</Text>
          {isAdmin && (
            <View style={styles.barbeiroRow}>
              <Ionicons name="cut-outline" size={11} color={colors.primary} style={{ marginRight: 4 }} />
              <Text style={styles.barbeiroNome} numberOfLines={1}>{agendamento.barbeiro}</Text>
            </View>
          )}
        </View>

        <View style={styles.statusCol}>
          <View style={[styles.statusDot, { backgroundColor: config.color }]} />
          <Text style={[styles.statusLabel, { color: config.color }]}>{config.label}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderLeftWidth: 3,
    borderRadius: 12,
    marginVertical: 5,
    marginHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  timeCol: { width: 44, alignItems: 'center' },
  timeStart: { fontSize: 12, fontWeight: '700', color: colors.text },
  timeLine: { width: 1, height: 12, backgroundColor: colors.border, marginVertical: 3 },
  timeEnd: { fontSize: 11, color: colors.textMuted },
  divider: { width: 1, height: 40, backgroundColor: colors.border, marginHorizontal: 14 },
  infoCol: { flex: 1 },
  clienteNome: { fontSize: 15, fontWeight: '700', color: colors.text, marginBottom: 3 },
  servicoNome: { fontSize: 13, color: colors.textMuted, marginBottom: 2 },
  barbeiroRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  barbeiroNome: { fontSize: 11, color: colors.primary },
  statusCol: { alignItems: 'center', marginLeft: 12, minWidth: 64 },
  statusDot: { width: 6, height: 6, borderRadius: 3, marginBottom: 4 },
  statusLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 1 },
});
