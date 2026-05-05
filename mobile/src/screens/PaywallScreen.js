import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  TextInput, ActivityIndicator, Alert, StatusBar,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { useSubscription } from '../hooks/useSubscription';
import { startPayment } from '../services/subscriptionService';
import PixQRCode from '../components/PixQRCode';
import { useAuth } from '../hooks/useAuth';
import { colors } from '../theme/colors';

const METHODS = [
  { key: 'pix', label: 'PIX', iconName: 'lightning-bolt', iconLib: 'mci', sub: 'Aprovação imediata' },
  { key: 'creditcard', label: 'Cartão', iconName: 'credit-card', iconLib: 'feather', sub: 'Débito / Crédito' },
  { key: 'boleto', label: 'Boleto', iconName: 'barcode', iconLib: 'mci', sub: 'Vence em 3 dias' },
];

function MethodIcon({ iconName, iconLib, color }) {
  if (iconLib === 'mci') return <MaterialCommunityIcons name={iconName} size={22} color={color} />;
  return <Feather name={iconName} size={20} color={color} />;
}

function InputField({ label, ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={iStyles.group}>
      <Text style={iStyles.label}>{label}</Text>
      <TextInput
        style={[iStyles.input, focused && iStyles.inputFocused]}
        placeholderTextColor={colors.textSubtle}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        {...props}
      />
    </View>
  );
}

const iStyles = StyleSheet.create({
  group: { marginBottom: 12 },
  label: { fontSize: 10, fontWeight: '700', color: colors.textMuted, letterSpacing: 2, marginBottom: 6 },
  input: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 13,
    fontSize: 15,
    color: colors.text,
  },
  inputFocused: { borderColor: colors.primary },
});

export default function PaywallScreen() {
  const { subscription, refresh } = useSubscription(true);
  const { logout } = useAuth();
  const [method, setMethod] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pixResult, setPixResult] = useState(null);

  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardExp, setCardExp] = useState('');

  const [custName, setCustName] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custDoc, setCustDoc] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custStreet, setCustStreet] = useState('');
  const [custNumber, setCustNumber] = useState('');
  const [custNeigh, setCustNeigh] = useState('');
  const [custCity, setCustCity] = useState('');
  const [custState, setCustState] = useState('');
  const [custZip, setCustZip] = useState('');

  async function pagar() {
    setLoading(true);
    try {
      let payload = { method };

      if (method === 'creditcard' || method === 'boleto') {
        if (!custName || !custEmail || !custDoc) {
          Alert.alert('Atenção', 'Nome, email e CPF são obrigatórios');
          setLoading(false);
          return;
        }
        payload.customer = {
          name: custName, email: custEmail, documentNumber: custDoc,
          phone: custPhone,
          address: {
            type: 'BILLING', street: custStreet, number: custNumber,
            neighborhood: custNeigh, city: custCity, state: custState,
            zipCode: custZip, country: 'BR',
          },
        };
      }

      if (method === 'creditcard') {
        if (!cardNumber || !cardName || !cardCvv || !cardExp) {
          Alert.alert('Atenção', 'Preencha todos os dados do cartão');
          setLoading(false);
          return;
        }
        payload.card = { number: cardNumber, name: cardName, cvv: cardCvv, expiration: cardExp };
      }

      const result = await startPayment(payload);

      if (method === 'pix') {
        setPixResult(result);
      } else {
        Alert.alert('Pagamento enviado', 'Aguardando confirmação do pagamento.');
      }
    } catch (err) {
      const msg = err.response?.data?.erro || err.response?.data?.detalhe?.error?.message || 'Erro ao processar pagamento';
      Alert.alert('Erro', msg);
    } finally {
      setLoading(false);
    }
  }

  const diasRestantes = subscription?.diasRestantes || 0;
  const isExpired = subscription?.expirado;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* Hero */}
      <View style={styles.hero}>
        <View style={styles.logoMark}>
          <Ionicons name="cut-outline" size={22} color={colors.primary} />
        </View>
        <Text style={styles.brand}>EasyBarber</Text>

        {!isExpired && diasRestantes > 0 ? (
          <View style={styles.trialBadge}>
            <Ionicons name="time-outline" size={13} color={colors.primary} style={{ marginRight: 5 }} />
            <Text style={styles.trialTxt}>{diasRestantes} dias de trial restantes</Text>
          </View>
        ) : isExpired ? (
          <View style={[styles.trialBadge, styles.expiredBadge]}>
            <Text style={styles.expiredTxt}>Período gratuito encerrado</Text>
          </View>
        ) : null}

        <View style={styles.precoArea}>
          <Text style={styles.precoLabel}>PLANO MENSAL</Text>
          <View style={styles.precoRow}>
            <Text style={styles.precoCurrency}>R$</Text>
            <Text style={styles.precoValue}>29</Text>
            <Text style={styles.precoCents}>,90</Text>
          </View>
          <Text style={styles.precoSub}>por mês · cancele quando quiser</Text>
        </View>
      </View>

      {!pixResult && (
        <>
          {/* Método */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>FORMA DE PAGAMENTO</Text>
            <View style={styles.methods}>
              {METHODS.map((m) => (
                <TouchableOpacity
                  key={m.key}
                  style={[styles.method, method === m.key && styles.methodSel]}
                  onPress={() => setMethod(m.key)}
                  activeOpacity={0.75}
                >
                  <MethodIcon iconName={m.iconName} iconLib={m.iconLib} color={method === m.key ? colors.primary : colors.textMuted} />
                  <Text style={[styles.methodLabel, method === m.key && styles.methodLabelSel]}>
                    {m.label}
                  </Text>
                  <Text style={styles.methodSub}>{m.sub}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {(method === 'creditcard' || method === 'boleto') && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>DADOS DO TITULAR</Text>
              <View style={styles.card}>
                <InputField label="NOME COMPLETO" placeholder="Nome" value={custName} onChangeText={setCustName} />
                <InputField label="EMAIL" placeholder="email@exemplo.com" value={custEmail} onChangeText={setCustEmail} keyboardType="email-address" autoCapitalize="none" />
                <InputField label="CPF" placeholder="Somente números" value={custDoc} onChangeText={setCustDoc} keyboardType="numeric" />
                <InputField label="TELEFONE" placeholder="DDD + número" value={custPhone} onChangeText={setCustPhone} keyboardType="phone-pad" />

                <Text style={[styles.sectionTitle, { marginTop: 8 }]}>ENDEREÇO DE COBRANÇA</Text>
                <InputField label="RUA" placeholder="Nome da rua" value={custStreet} onChangeText={setCustStreet} />
                <View style={styles.row}>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <InputField label="NÚMERO" placeholder="Nº" value={custNumber} onChangeText={setCustNumber} />
                  </View>
                  <View style={{ flex: 2 }}>
                    <InputField label="BAIRRO" placeholder="Bairro" value={custNeigh} onChangeText={setCustNeigh} />
                  </View>
                </View>
                <View style={styles.row}>
                  <View style={{ flex: 2, marginRight: 8 }}>
                    <InputField label="CIDADE" placeholder="Cidade" value={custCity} onChangeText={setCustCity} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <InputField label="ESTADO" placeholder="SP" value={custState} onChangeText={setCustState} autoCapitalize="characters" />
                  </View>
                </View>
                <InputField label="CEP" placeholder="Somente números" value={custZip} onChangeText={setCustZip} keyboardType="numeric" />
              </View>
            </View>
          )}

          {method === 'creditcard' && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>DADOS DO CARTÃO</Text>
              <View style={styles.card}>
                <InputField label="NÚMERO DO CARTÃO" placeholder="0000 0000 0000 0000" value={cardNumber} onChangeText={setCardNumber} keyboardType="numeric" />
                <InputField label="NOME NO CARTÃO" placeholder="Como aparece no cartão" value={cardName} onChangeText={setCardName} autoCapitalize="characters" />
                <View style={styles.row}>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <InputField label="VALIDADE" placeholder="MM/AAAA" value={cardExp} onChangeText={setCardExp} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <InputField label="CVV" placeholder="123" value={cardCvv} onChangeText={setCardCvv} keyboardType="numeric" secureTextEntry />
                  </View>
                </View>
              </View>
            </View>
          )}

          {method && (
            <TouchableOpacity
              style={[styles.btnPagar, loading && { opacity: 0.6 }]}
              onPress={pagar}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading
                ? <ActivityIndicator color={colors.background} />
                : <Text style={styles.btnPagarTxt}>PAGAR R$ 29,90</Text>
              }
            </TouchableOpacity>
          )}
        </>
      )}

      {pixResult && (
        <View style={styles.section}>
          <View style={styles.card}>
            <PixQRCode emv={pixResult.emv} chargeId={pixResult.chargeId} />
            <Text style={styles.pixWaiting}>Aguardando confirmação do pagamento...</Text>
            <TouchableOpacity style={styles.btnVerificar} onPress={refresh}>
              <Text style={styles.btnVerificarTxt}>VERIFICAR PAGAMENTO</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <TouchableOpacity onPress={logout} style={styles.btnSair}>
        <Text style={styles.btnSairTxt}>Sair da conta</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: 48 },

  hero: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingTop: 64,
    paddingBottom: 32,
    paddingHorizontal: 28,
    alignItems: 'center',
  },
  logoMark: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primaryMuted,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  logoIcon: { fontSize: 20, color: colors.primary },
  brand: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: 8,
    marginBottom: 16,
  },

  trialBadge: {
    backgroundColor: colors.primaryMuted,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: colors.primary,
    marginBottom: 24,
  },
  trialTxt: { color: colors.primary, fontSize: 13, fontWeight: '600' },
  expiredBadge: { backgroundColor: '#2A0808', borderColor: colors.danger },
  expiredTxt: { color: colors.danger, fontSize: 13, fontWeight: '600' },

  precoArea: { alignItems: 'center' },
  precoLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 3,
    marginBottom: 8,
  },
  precoRow: { flexDirection: 'row', alignItems: 'flex-start' },
  precoCurrency: { fontSize: 18, fontWeight: '700', color: colors.primary, marginTop: 8, marginRight: 2 },
  precoValue: { fontSize: 52, fontWeight: '800', color: colors.primary, lineHeight: 60 },
  precoCents: { fontSize: 24, fontWeight: '700', color: colors.primary, marginTop: 14 },
  precoSub: { fontSize: 12, color: colors.textMuted, marginTop: 4 },

  section: { paddingHorizontal: 20, paddingTop: 28 },
  sectionTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 3,
    marginBottom: 14,
  },

  methods: { flexDirection: 'row', gap: 10 },
  method: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  methodSel: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryMuted,
  },
  methodIcon: { fontSize: 22, marginBottom: 6 },
  methodLabel: { fontSize: 13, fontWeight: '700', color: colors.textMuted, marginBottom: 2 },
  methodLabelSel: { color: colors.primary },
  methodSub: { fontSize: 10, color: colors.textSubtle, textAlign: 'center' },

  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: { flexDirection: 'row' },

  btnPagar: {
    backgroundColor: colors.primary,
    marginHorizontal: 20,
    marginTop: 28,
    borderRadius: 12,
    padding: 17,
    alignItems: 'center',
  },
  btnPagarTxt: {
    color: colors.background,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 3,
  },

  pixWaiting: {
    textAlign: 'center',
    color: colors.textMuted,
    marginTop: 16,
    fontSize: 14,
  },
  btnVerificar: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 13,
    alignItems: 'center',
    marginTop: 12,
  },
  btnVerificarTxt: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
  },

  btnSair: { marginTop: 36, alignItems: 'center' },
  btnSairTxt: { color: colors.textSubtle, fontSize: 14 },
});
