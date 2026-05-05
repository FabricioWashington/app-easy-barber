import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Switch,
  TouchableOpacity, ActivityIndicator, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { getHorarios, updateHorarios } from '../services/barbeiroService';

const DIAS = ['Domingo', 'Segunda-Feira', 'Terça-Feira', 'Quarta-Feira', 'Quinta-Feira', 'Sexta-Feira', 'Sábado'];

function horarioInicial() {
  return Array.from({ length: 7 }, (_, i) => ({
    dia_semana: i,
    atendendo: i >= 1 && i <= 6,
    abertura: '09:00',
    almoco_inicio: '12:00',
    almoco_fim: '13:00',
    fechamento: '18:00',
  }));
}

export default function ConfiguracoesScreen() {
  const navigation = useNavigation();
  const [horarios, setHorarios] = useState(horarioInicial());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getHorarios()
      .then((data) => {
        if (data && data.length > 0) {
          setHorarios(horarioInicial().map((h) => {
            const found = data.find((d) => d.dia_semana === h.dia_semana);
            if (!found) return h;
            return {
              ...h,
              atendendo: !!found.abertura,
              abertura: found.abertura ? found.abertura.slice(0, 5) : h.abertura,
              almoco_inicio: found.almoco_inicio ? found.almoco_inicio.slice(0, 5) : h.almoco_inicio,
              almoco_fim: found.almoco_fim ? found.almoco_fim.slice(0, 5) : h.almoco_fim,
              fechamento: found.fechamento ? found.fechamento.slice(0, 5) : h.fechamento,
            };
          }));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function toggleAtendendo(idx) {
    setHorarios((prev) => prev.map((h, i) => i === idx ? { ...h, atendendo: !h.atendendo } : h));
  }

  async function salvar() {
    setSaving(true);
    try {
      await updateHorarios(horarios);
      Alert.alert('Sucesso', 'Horários salvos com sucesso.');
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar os horários.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Configure o horário de funcionamento deste profissional</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {horarios.map((h, idx) => (
          <View key={h.dia_semana} style={styles.diaCard}>
            <View style={styles.diaRow}>
              <Text style={styles.diaNome}>{DIAS[h.dia_semana].toUpperCase()}</Text>
              <View style={styles.diaToggle}>
                {!h.atendendo && <Text style={styles.naoAtendendo}>NÃO ATENDENDO</Text>}
                {h.atendendo && <Text style={styles.atendendo}>ATENDENDO</Text>}
                <Switch
                  value={h.atendendo}
                  onValueChange={() => toggleAtendendo(idx)}
                  trackColor={{ false: colors.border, true: colors.success }}
                  thumbColor={colors.text}
                />
              </View>
            </View>

            {h.atendendo && (
              <View style={styles.horariosRow}>
                <View style={styles.horaGroup}>
                  <Text style={styles.horaValor}>{h.abertura}</Text>
                  <Text style={styles.horaLabel}>INÍCIO</Text>
                </View>
                <View style={styles.almocoGroup}>
                  <Text style={styles.horaValor}>{h.almoco_inicio}</Text>
                  <Text style={styles.horaLabel}>ALMOÇO</Text>
                </View>
                <View style={styles.almocoGroup}>
                  <Text style={styles.horaValor}>{h.almoco_fim}</Text>
                  <Text style={styles.horaLabel}> </Text>
                </View>
                <View style={styles.horaGroup}>
                  <Text style={styles.horaValor}>{h.fechamento}</Text>
                  <Text style={styles.horaLabel}>FIM</Text>
                </View>
              </View>
            )}
          </View>
        ))}
      </ScrollView>

      <TouchableOpacity style={styles.saveBtn} onPress={salvar} disabled={saving}>
        {saving
          ? <ActivityIndicator color={colors.background} />
          : <Text style={styles.saveTxt}>CADASTRAR</Text>
        }
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  loadingContainer: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  header: {
    paddingTop: 56, paddingBottom: 20, paddingHorizontal: 20,
    backgroundColor: colors.surface,
    borderBottomWidth: 1, borderBottomColor: colors.border,
    flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  backBtn: { marginRight: 4 },
  headerTitle: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.text, textAlign: 'center' },
  scroll: { padding: 16, paddingBottom: 100 },
  diaCard: {
    marginBottom: 20, borderBottomWidth: 1,
    borderBottomColor: colors.border, paddingBottom: 16,
  },
  diaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  diaNome: { fontSize: 13, fontWeight: '700', color: colors.textMuted, letterSpacing: 1 },
  diaToggle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  naoAtendendo: { fontSize: 11, color: colors.textMuted, fontWeight: '600' },
  atendendo: { fontSize: 11, color: colors.success, fontWeight: '700' },
  horariosRow: { flexDirection: 'row', justifyContent: 'space-between' },
  horaGroup: { alignItems: 'center', flex: 1 },
  almocoGroup: { alignItems: 'center', flex: 1 },
  horaValor: {
    fontSize: 18, fontWeight: '700', color: colors.text,
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 10, paddingVertical: 8,
    borderRadius: 8, overflow: 'hidden', textAlign: 'center',
  },
  horaLabel: { fontSize: 9, color: colors.textSubtle, marginTop: 4, fontWeight: '600', letterSpacing: 0.5 },
  saveBtn: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: colors.primary, paddingVertical: 18,
    alignItems: 'center',
  },
  saveTxt: { fontSize: 14, fontWeight: '800', color: colors.background, letterSpacing: 2 },
});
