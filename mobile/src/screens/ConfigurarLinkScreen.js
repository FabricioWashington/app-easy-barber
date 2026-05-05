import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Switch,
  TouchableOpacity, ActivityIndicator, Alert, TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme/colors';
import api from '../services/api';

const BASE_URL = 'https://chat.easybarber.com/';

const PERIODOS = [
  { label: 'Até 7 dias corridos no futuro', value: 7 },
  { label: 'Até 15 dias corridos no futuro', value: 15 },
  { label: 'Até 30 dias corridos no futuro', value: 30 },
  { label: 'Até 45 dias corridos no futuro', value: 45 },
  { label: 'Até 60 dias corridos no futuro', value: 60 },
  { label: 'Até 90 dias corridos no futuro', value: 90 },
];

const ANTECEDENCIAS = [
  { label: 'Não exigir antecedência', value: 0 },
  { label: '15 minutos antes', value: 15 },
  { label: '30 minutos antes', value: 30 },
  { label: '1 hora antes', value: 60 },
  { label: '2 horas antes', value: 120 },
  { label: '4 horas antes', value: 240 },
  { label: '1 dia antes', value: 1440 },
];

const ANTECEDENCIAS_CANCELAMENTO = [
  { label: 'Até o início do agendamento', value: 0 },
  { label: '30 minutos antes', value: 30 },
  { label: '1 hora antes', value: 60 },
  { label: '2 horas antes', value: 120 },
  { label: '4 horas antes', value: 240 },
  { label: '1 dia antes', value: 1440 },
];

function Dropdown({ label, options, value, onChange }) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value) || options[0];

  return (
    <View style={dd.container}>
      {label ? <Text style={dd.label}>{label}</Text> : null}
      <TouchableOpacity style={dd.btn} onPress={() => setOpen(!open)}>
        <Text style={dd.btnTxt}>{selected.label}</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={16} color={colors.textMuted} />
      </TouchableOpacity>
      {open && (
        <View style={dd.list}>
          {options.map((o) => (
            <TouchableOpacity
              key={o.value}
              style={dd.option}
              onPress={() => { onChange(o.value); setOpen(false); }}
            >
              <Text style={[dd.optionTxt, o.value === value && dd.optionSelected]}>
                {o.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

function ToggleCard({ label, value, onChange, descricao }) {
  return (
    <View style={styles.toggleCard}>
      <View style={styles.toggleRow}>
        <Switch
          value={value}
          onValueChange={onChange}
          trackColor={{ false: colors.border, true: colors.success }}
          thumbColor={colors.text}
        />
        <Text style={styles.toggleLabel}>{label}</Text>
      </View>
      {descricao ? <Text style={styles.toggleDesc}>{descricao}</Text> : null}
    </View>
  );
}

export default function ConfigurarLinkScreen() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [slug, setSlug] = useState('');
  const [online, setOnline] = useState(false);
  const [corPrincipal, setCorPrincipal] = useState('#D4A853');
  const [agendamentoAnonimo, setAgendamentoAnonimo] = useState(true);
  const [listaEspera, setListaEspera] = useState(false);
  const [cancelarPeloChat, setCancelarPeloChat] = useState(true);
  const [antecedenciaCancelamento, setAntecedenciaCancelamento] = useState(0);
  const [antecedenciaMinima, setAntecedenciaMinima] = useState(0);
  const [periodoMaximo, setPeriodoMaximo] = useState(45);
  const [textoAdicional, setTextoAdicional] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/link'),
      api.get('/configuracoes'),
    ]).then(([linkRes, configRes]) => {
      const l = linkRes.data;
      const c = configRes.data;
      setSlug(l?.slug || '');
      setOnline(!!l?.online);
      if (c) {
        setCorPrincipal(c.cor_principal || '#D4A853');
        setAgendamentoAnonimo(c.agendamento_anonimo ?? true);
        setListaEspera(c.lista_espera ?? false);
        setCancelarPeloChat(c.cancelar_pelo_chat ?? true);
        setAntecedenciaCancelamento(c.antecedencia_cancelamento ?? 0);
        setAntecedenciaMinima(c.antecedencia_minima_agendar ?? 0);
        setPeriodoMaximo(c.periodo_maximo_agendar ?? 45);
        setTextoAdicional(c.texto_adicional || '');
      }
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  async function salvar() {
    setSaving(true);
    try {
      await Promise.all([
        api.patch('/link', { slug, online }),
        api.patch('/configuracoes', {
          cor_principal: corPrincipal,
          agendamento_anonimo: agendamentoAnonimo,
          lista_espera: listaEspera,
          cancelar_pelo_chat: cancelarPeloChat,
          antecedencia_cancelamento: antecedenciaCancelamento,
          antecedencia_minima_agendar: antecedenciaMinima,
          periodo_maximo_agendar: periodoMaximo,
          texto_adicional: textoAdicional,
        }),
      ]);
      Alert.alert('Sucesso', 'Configurações salvas.');
      navigation.goBack();
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar as configurações.');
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
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Configurações do link</Text>
        <Text style={styles.headerSub}>Ajuste os campos abaixo para configurar parâmetros de seu link.</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>

        <ToggleCard
          label="Receber agendamentos pelo link"
          value={online}
          onChange={setOnline}
          descricao="Desativando essa função você estará desligando seu link de agendamento."
        />

        {!online ? null : <>

        <Text style={styles.sectionLabel}>LINK PERSONALIZADO</Text>
        <View style={styles.linkInputRow}>
          <Text style={styles.baseUrl}>{BASE_URL}</Text>
          <TextInput
            style={styles.slugInput}
            value={slug}
            onChangeText={setSlug}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="seu-link-de-agendamento"
            placeholderTextColor={colors.textSubtle}
          />
        </View>
        <Text style={styles.hint}>Escolha um nome único para o seu link e torne sua página mais profissional.</Text>

        <Dropdown
          label="PERÍODO MÁXIMO PARA AGENDAR"
          options={PERIODOS}
          value={periodoMaximo}
          onChange={setPeriodoMaximo}
        />
        <Text style={styles.hint}>O tempo máximo futuro em que a agenda fica disponível para o cliente agendar um horário.</Text>

        <Dropdown
          label="ANTECEDÊNCIA MÍNIMA PARA AGENDAR"
          options={ANTECEDENCIAS}
          value={antecedenciaMinima}
          onChange={setAntecedenciaMinima}
        />

        <Text style={styles.sectionLabel}>EVITE AGENDAMENTO EM CIMA DA HORA:</Text>
        <Text style={styles.hint}>Configure um tempo mínimo para agendar, ou seja, o tempo mínimo necessário entre seu cliente agendar e o início do atendimento.</Text>

        <Text style={styles.sectionLabel}>COR PRINCIPAL DA PÁGINA DE AGENDAMENTO</Text>
        <View style={[styles.corPreview, { backgroundColor: corPrincipal }]} />
        <Text style={styles.hint}>Personalize sua página de agendamento: Configure uma cor principal para caixa de texto de seu link de agendamento.</Text>

        <ToggleCard
          label="Agendamento em modo anônimo"
          value={agendamentoAnonimo}
          onChange={setAgendamentoAnonimo}
          descricao="Seus clientes poderão agendar com navegador em modo anônimo ou privado?"
        />

        <ToggleCard
          label="Lista de espera"
          value={listaEspera}
          onChange={setListaEspera}
          descricao="Permitir que clientes se inscrevam em uma lista de espera quando todos os horários estiverem ocupados?"
        />

        <ToggleCard
          label="Cancelar agendamento pelo chat"
          value={cancelarPeloChat}
          onChange={setCancelarPeloChat}
          descricao="Seus clientes poderão cancelar os agendamentos ainda em aberto em nome deles?"
        />

        <Dropdown
          label="ANTECEDÊNCIA PARA CANCELAMENTO"
          options={ANTECEDENCIAS_CANCELAMENTO}
          value={antecedenciaCancelamento}
          onChange={setAntecedenciaCancelamento}
        />
        <Text style={styles.hint}>EVITE CANCELAMENTOS EM CIMA DA HORA: O tempo mínimo de antecedência para o cliente cancelar um agendamento</Text>

        <Text style={styles.sectionLabel}>TEXTO ADICIONAL (MAX. 120 CARACTERES)</Text>
        <TextInput
          style={styles.textoInput}
          value={textoAdicional}
          onChangeText={(t) => setTextoAdicional(t.slice(0, 120))}
          multiline
          numberOfLines={4}
          placeholder=""
          placeholderTextColor={colors.textSubtle}
        />
        <Text style={styles.hint}>O texto adicionado aparecerá para o cliente após a confirmação do agendamento.</Text>

        <View style={{ height: 100 }} />

        </>}
      </ScrollView>

      <TouchableOpacity style={styles.saveBtn} onPress={salvar} disabled={saving}>
        {saving
          ? <ActivityIndicator color={colors.background} />
          : <Text style={styles.saveTxt}>SALVAR</Text>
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
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: colors.text, marginTop: 12, marginBottom: 4, textAlign: 'center' },
  headerSub: { fontSize: 13, color: colors.textMuted, textAlign: 'center' },

  scroll: { padding: 16 },

  sectionLabel: {
    fontSize: 11, fontWeight: '700', color: colors.textSubtle,
    letterSpacing: 1, marginTop: 20, marginBottom: 8,
  },
  hint: { fontSize: 12, color: colors.textSubtle, marginTop: 6, marginBottom: 4 },

  toggleCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 6 },
  toggleLabel: { fontSize: 15, color: colors.text, fontWeight: '500', flex: 1 },
  toggleDesc: { fontSize: 12, color: colors.textMuted, lineHeight: 18 },

  linkInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  baseUrl: { fontSize: 13, color: colors.textSubtle },
  slugInput: { flex: 1, fontSize: 14, color: colors.text, paddingVertical: 12 },

  corPreview: {
    height: 56,
    borderRadius: 10,
    marginBottom: 4,
  },

  textoInput: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    color: colors.text,
    fontSize: 14,
    minHeight: 100,
    textAlignVertical: 'top',
  },

  saveBtn: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: colors.primary, paddingVertical: 18,
    alignItems: 'center',
  },
  saveTxt: { fontSize: 14, fontWeight: '800', color: colors.background, letterSpacing: 2 },
});

const dd = StyleSheet.create({
  container: { marginTop: 16 },
  label: { fontSize: 11, fontWeight: '700', color: colors.textSubtle, letterSpacing: 1, marginBottom: 8 },
  btn: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: colors.surface, borderRadius: 10,
    borderWidth: 1, borderColor: colors.border,
    paddingHorizontal: 16, paddingVertical: 14,
  },
  btnTxt: { fontSize: 14, color: colors.text },
  list: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: 10, borderWidth: 1, borderColor: colors.border,
    marginTop: 4, overflow: 'hidden',
  },
  option: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  optionTxt: { fontSize: 14, color: colors.textMuted },
  optionSelected: { color: colors.primary, fontWeight: '700' },
});
