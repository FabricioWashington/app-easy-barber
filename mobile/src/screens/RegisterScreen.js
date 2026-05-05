import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  StatusBar, ActivityIndicator, ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons, Feather, MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../hooks/useAuth';
import { colors } from '../theme/colors';

function Field({ label, children }) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
    </View>
  );
}

export default function RegisterScreen() {
  const { register } = useAuth();
  const navigation = useNavigation();

  const [nomeEstab, setNomeEstab] = useState('');
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [showSenha, setShowSenha] = useState(false);
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (!nomeEstab || !nome || !email || !senha) {
      setErro('Preencha todos os campos obrigatórios');
      return;
    }
    if (senha.length < 6) {
      setErro('A senha deve ter pelo menos 6 caracteres');
      return;
    }
    setErro('');
    setLoading(true);
    try {
      await register(nome, nomeEstab, email, senha, telefone);
    } catch (err) {
      setErro(err.response?.data?.erro || err.message || 'Erro ao criar conta');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          <View style={styles.header}>
            <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
              <Ionicons name="chevron-back" size={26} color={colors.text} />
            </TouchableOpacity>
            <Text style={styles.titulo}>Cadastro</Text>
            <Text style={styles.subtitulo}>
              Preencha os campos abaixo{'\n'}para criar sua agenda.
            </Text>
          </View>

          <Field label="NOME DO ESTABELECIMENTO">
            <View style={styles.inputWrap}>
              <MaterialIcons name="store" size={16} color={colors.textMuted} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Ex: Barbearia do João"
                value={nomeEstab}
                onChangeText={setNomeEstab}
                placeholderTextColor={colors.textMuted}
              />
            </View>
          </Field>

          <Field label="SEU NOME COMPLETO">
            <View style={styles.inputWrap}>
              <Feather name="user" size={16} color={colors.textMuted} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Nome completo"
                value={nome}
                onChangeText={setNome}
                placeholderTextColor={colors.textMuted}
              />
            </View>
          </Field>

          <Field label="SEU TELEFONE">
            <View style={styles.inputWrap}>
              <View style={styles.phoneFlag}>
                <Text style={styles.phoneFlagTxt}>BR</Text>
                <Ionicons name="chevron-down" size={12} color={colors.textMuted} />
              </View>
              <View style={styles.phoneSep} />
              <TextInput
                style={styles.input}
                placeholder="Telefone"
                value={telefone}
                onChangeText={setTelefone}
                keyboardType="phone-pad"
                placeholderTextColor={colors.textMuted}
              />
            </View>
          </Field>

          <Field label="SEU E-MAIL">
            <View style={styles.inputWrap}>
              <Feather name="mail" size={16} color={colors.textMuted} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="email@exemplo.com"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                placeholderTextColor={colors.textMuted}
              />
            </View>
          </Field>

          <Field label="DIGITE SUA SENHA">
            <View style={styles.inputWrap}>
              <Feather name="lock" size={16} color={colors.textMuted} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Mínimo 6 caracteres"
                value={senha}
                onChangeText={setSenha}
                secureTextEntry={!showSenha}
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
              />
              <TouchableOpacity onPress={() => setShowSenha((s) => !s)} style={styles.eyeBtn}>
                <Feather name={showSenha ? 'eye-off' : 'eye'} size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
          </Field>

          {erro ? <Text style={styles.erro}>{erro}</Text> : null}

          <View style={{ height: 24 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.btn, loading && { opacity: 0.6 }]}
          onPress={handleRegister}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading
            ? <ActivityIndicator color={colors.background} />
            : <Text style={styles.btnTxt}>FINALIZAR CADASTRO</Text>
          }
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingHorizontal: 24, paddingBottom: 20 },

  header: {
    paddingTop: 60,
    paddingBottom: 32,
    alignItems: 'center',
  },
  backBtn: {
    position: 'absolute',
    top: 52,
    left: 0,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titulo: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 8,
  },
  subtitulo: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },

  fieldGroup: { marginBottom: 16 },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 1.5,
    marginBottom: 8,
  },

  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
  },
  inputIcon: { marginRight: 10 },
  input: {
    flex: 1,
    paddingVertical: 15,
    fontSize: 15,
    color: colors.text,
  },
  eyeBtn: { padding: 4 },

  phoneFlag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingRight: 12,
  },
  phoneFlagTxt: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
  },
  phoneSep: {
    width: 1,
    height: 22,
    backgroundColor: colors.border,
    marginRight: 12,
  },

  erro: {
    color: '#E57373',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
  },

  footer: {
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
    paddingTop: 12,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  btn: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 17,
    alignItems: 'center',
  },
  btnTxt: {
    color: colors.background,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 3,
  },
});
