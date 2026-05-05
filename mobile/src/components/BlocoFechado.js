import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

export default function BlocoFechado({ inicio, fim, onEditPress }) {
  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <Text style={styles.horario}>{inicio} - {fim}</Text>
        <TouchableOpacity onPress={onEditPress} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Ionicons name="create-outline" size={18} color={colors.textMuted} />
        </TouchableOpacity>
      </View>
      <Text style={styles.titulo}>Fechado</Text>
      <Text style={styles.sub}>Horário de almoço configurado</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: 12,
    marginVertical: 5,
    marginHorizontal: 16,
    padding: 16,
    minHeight: 120,
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  horario: { fontSize: 13, fontWeight: '700', color: colors.textMuted },
  titulo: { fontSize: 22, fontWeight: '700', color: colors.textMuted, marginBottom: 4 },
  sub: { fontSize: 13, color: colors.textSubtle },
});
