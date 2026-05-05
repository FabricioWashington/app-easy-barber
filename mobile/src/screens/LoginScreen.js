import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ImageBackground, StatusBar, Dimensions, KeyboardAvoidingView,
  Platform, ActivityIndicator, ScrollView,
} from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../hooks/useAuth';
import { colors } from '../theme/colors';

const { height } = Dimensions.get('window');
const BG_IMAGE = { uri: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=800&q=80' };

export default function LoginScreen() {
  const { login } = useAuth();
  const navigation = useNavigation();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSenha, setShowSenha] = useState(false);

  async function handleLogin() {
    if (!email || !senha) { setErro('Preencha email e senha'); return; }
    setErro(''); setLoading(true);
    try { await login(email, senha); }
    catch { setErro('Email ou senha inválidos'); }
    finally { setLoading(false); }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <ImageBackground source={BG_IMAGE} style={styles.hero} resizeMode="cover">
        <View style={styles.heroOverlay} />
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.brand}>EasyBarber</Text>
      </ImageBackground>

      <ScrollView
        style={styles.panel}
        contentContainerStyle={styles.panelContent}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        <Text style={styles.welcome}>
          <Text style={styles.welcomeBold}>Bem-vindo parceiro</Text>
          {', entre com\nseus dados para ter acesso a sua agenda'}
        </Text>

        <View style={styles.inputWrap}>
          <Feather name="mail" size={16} color={colors.textMuted} style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholderTextColor={colors.textMuted}
          />
        </View>

        <View style={styles.inputWrap}>
          <Feather name="lock" size={16} color={colors.textMuted} style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Senha"
            value={senha}
            onChangeText={setSenha}
            secureTextEntry={!showSenha}
            placeholderTextColor={colors.textMuted}
          />
          <TouchableOpacity onPress={() => setShowSenha((s) => !s)} style={styles.eyeBtn}>
            <Feather name={showSenha ? 'eye-off' : 'eye'} size={18} color={colors.textMuted} />
          </TouchableOpacity>
        </View>

        {erro ? <Text style={styles.erro}>{erro}</Text> : null}

        <TouchableOpacity
          style={[styles.btn, loading && { opacity: 0.6 }]}
          onPress={handleLogin}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading
            ? <ActivityIndicator color={colors.background} />
            : <Text style={styles.btnTxt}>ENVIAR</Text>
          }
        </TouchableOpacity>

        <TouchableOpacity style={styles.linkArea}>
          <Text style={styles.linkTxt}>Esqueceu sua senha?</Text>
        </TouchableOpacity>

        <Text style={styles.aviso}>
          Sua agenda possui dados sensíveis de{'\n'}
          seus clientes,{' '}
          <Text style={styles.avisoDestaque}>não forneça seu acesso a ninguém.</Text>
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  hero: {
    height: height * 0.38,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 28,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  backBtn: {
    position: 'absolute',
    top: 52,
    left: 16,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    fontSize: 36,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 6,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },

  panel: {
    flex: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginTop: -20,
  },
  panelContent: {
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 40,
  },

  welcome: {
    fontSize: 14,
    color: colors.textMuted,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 28,
  },
  welcomeBold: {
    color: colors.text,
    fontWeight: '700',
  },

  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 14,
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

  erro: {
    color: '#E57373',
    fontSize: 13,
    marginBottom: 12,
    textAlign: 'center',
  },

  btn: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 17,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  btnTxt: {
    color: colors.background,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 4,
  },

  linkArea: { alignItems: 'center', marginBottom: 28 },
  linkTxt: {
    color: colors.textMuted,
    fontSize: 14,
    textDecorationLine: 'underline',
  },

  aviso: {
    textAlign: 'center',
    fontSize: 11,
    color: colors.textSubtle,
    lineHeight: 18,
  },
  avisoDestaque: { color: colors.textMuted },
});
