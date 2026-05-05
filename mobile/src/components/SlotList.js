import React from 'react';
import { View, FlatList, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { formatTime } from '../utils/dateHelpers';

export default function SlotList({ slots, selected, onSelect }) {
  return (
    <FlatList
      data={slots}
      keyExtractor={(item) => item.inicio}
      numColumns={4}
      scrollEnabled={false}
      renderItem={({ item }) => {
        const sel = selected === item.inicio;
        return (
          <TouchableOpacity
            style={[styles.slot, sel && styles.slotSel]}
            onPress={() => onSelect(item.inicio)}
            activeOpacity={0.75}
          >
            <Text style={[styles.txt, sel && styles.txtSel]}>{formatTime(item.inicio)}</Text>
          </TouchableOpacity>
        );
      }}
      ListEmptyComponent={
        <View style={styles.emptyArea}>
          <Text style={styles.emptyTxt}>Nenhum horário disponível</Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  slot: {
    flex: 1,
    margin: 4,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  slotSel: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  txt: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
  },
  txtSel: {
    color: colors.background,
    fontWeight: '700',
  },
  emptyArea: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  emptyTxt: {
    color: colors.textMuted,
    fontSize: 14,
  },
});
