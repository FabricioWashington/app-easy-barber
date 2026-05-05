import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ActivityIndicator, Alert, Share, Linking, Switch,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme/colors';
import api from '../services/api';

const BASE_URL = 'https://chat.easybarber.com/';

export default function MeuLinkScreen() {
  const navigation = useNavigation();
  const [slug, setSlug] = useState('');
  const [online, setOnline] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editando, setEditando] = useState(false);
  const [slugEdit, setSlugEdit] = useState('');

  useEffect(() => {
    api.get('/link')
      .then(({ data }) => {
        setSlug(data.slug || '');
        setOnline(!!data.online);
        setSlugEdit(data.slug || '');
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const linkCompleto = slug ? `${BASE_URL}${slug}` : '';

  async function salvar() {
    if (!slugEdit.trim()) {
      Alert.alert('Atenção', 'Digite um slug para o link.');
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.patch('/link', { slug: slugEdit.trim(), online });
      setSlug(data.slug);
      setOnline(!!data.online);
      setSlugEdit(data.slug);
      setEditando(false);
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar o link.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleOnline(val) {
    setOnline(val);
    try {
      await api.patch('/link', { slug, online: val });
    } catch {
      setOnline(!val);
      Alert.alert('Erro', 'Não foi possível atualizar o status.');
    }
  }

  async function copiarLink() {
    if (!linkCompleto) return;
    await Share.share({ message: linkCompleto });
  }

  function compartilharWhatsApp() {
    if (!linkCompleto) return;
    Linking.openURL(`https://wa.me/?text=${encodeURIComponent(linkCompleto)}`);
  }

  function compartilharFacebook() {
    if (!linkCompleto) return;
    Linking.openURL(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(linkCompleto)}`);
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
        <Text style={styles.headerSub}>Compartilhar</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.titulo}>Meu link</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Fale de sua agenda para seus clientes.</Text>
          <Text style={styles.cardSub}>
            Compartilhe seu link com seus clientes para que eles possam realizar o agendamento dos serviços.
          </Text>

          <View style={styles.linkRow}>
            {editando ? (
              <View style={styles.editRow}>
                <Text style={styles.baseUrl}>{BASE_URL}</Text>
                <TextInput
                  style={styles.slugInput}
                  value={slugEdit}
                  onChangeText={setSlugEdit}
                  autoCapitalize="none"
                  autoCorrect={false}
                  placeholder="meu-slug"
                  placeholderTextColor={colors.textSubtle}
                />
              </View>
            ) : (
              <Text style={styles.linkText} numberOfLines={1}>
                {linkCompleto || 'Link não configurado'}
              </Text>
            )}
            {editando ? (
              <TouchableOpacity style={styles.copyBtn} onPress={salvar} disabled={saving}>
                {saving
                  ? <ActivityIndicator color={colors.background} size="small" />
                  : <Text style={styles.copyTxt}>Salvar</Text>
                }
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.copyBtn} onPress={copiarLink} disabled={!linkCompleto}>
                <Text style={styles.copyTxt}>Copiar link</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.statusRow}>
            <View style={styles.statusLeft}>
              <View style={[styles.statusDot, { backgroundColor: online ? colors.success : colors.textSubtle }]} />
              <Text style={styles.statusTxt}>
                Seu link está{' '}
                <Text style={{ fontWeight: '700', color: online ? colors.success : colors.textMuted }}>
                  {online ? 'online' : 'offline'}
                </Text>
              </Text>
            </View>
            <TouchableOpacity onPress={editando ? () => setEditando(false) : () => navigation.navigate('ConfigurarLink')}>
              <Text style={styles.configurarLink}>{editando ? 'Cancelar' : 'Configurar link'}</Text>
            </TouchableOpacity>
          </View>

          {slug && (
            <View style={styles.onlineToggleRow}>
              <Text style={styles.onlineLabel}>Receber agendamentos online</Text>
              <Switch
                value={online}
                onValueChange={toggleOnline}
                trackColor={{ false: colors.border, true: colors.success }}
                thumbColor={colors.text}
              />
            </View>
          )}

          <View style={styles.shareRow}>
            <TouchableOpacity style={styles.shareBtn} onPress={compartilharWhatsApp}>
              <View style={[styles.shareIcon, { backgroundColor: '#25D366' }]}>
                <Ionicons name="logo-whatsapp" size={26} color="#fff" />
              </View>
              <Text style={styles.shareTxt}>WhatsApp</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.shareBtn} onPress={copiarLink}>
              <View style={[styles.shareIcon, { backgroundColor: colors.surfaceElevated, borderWidth: 1, borderColor: colors.border }]}>
                <Ionicons name="qr-code-outline" size={26} color={colors.text} />
              </View>
              <Text style={styles.shareTxt}>QRCode</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.shareBtn} onPress={compartilharFacebook}>
              <View style={[styles.shareIcon, { backgroundColor: '#1877F2' }]}>
                <Ionicons name="logo-facebook" size={26} color="#fff" />
              </View>
              <Text style={styles.shareTxt}>Facebook</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.shareBtn} onPress={copiarLink}>
              <View style={[styles.shareIcon, { backgroundColor: colors.surfaceElevated, borderWidth: 1, borderColor: colors.border }]}>
                <Ionicons name="ellipsis-horizontal" size={26} color={colors.text} />
              </View>
              <Text style={styles.shareTxt}>Mais</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  loadingContainer: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },

  header: {
    paddingTop: 56, paddingBottom: 12, paddingHorizontal: 20,
    flexDirection: 'column', gap: 4,
  },
  headerSub: { fontSize: 13, color: colors.textMuted },
  titulo: { fontSize: 28, fontWeight: '800', color: colors.text, paddingHorizontal: 20, marginBottom: 20 },

  scroll: { paddingBottom: 40 },

  card: {
    marginHorizontal: 16,
    backgroundColor: colors.primary,
    borderRadius: 16,
    padding: 20,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.background, marginBottom: 6 },
  cardSub: { fontSize: 13, color: colors.background, opacity: 0.85, marginBottom: 16 },

  linkRow: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
    alignItems: 'center',
  },
  linkText: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 13,
    color: colors.textMuted,
  },
  editRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  baseUrl: { fontSize: 12, color: colors.textSubtle },
  slugInput: {
    flex: 1,
    fontSize: 13,
    color: colors.text,
    paddingVertical: 14,
  },
  copyBtn: {
    backgroundColor: colors.text,
    paddingHorizontal: 16,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 90,
  },
  copyTxt: { fontSize: 13, fontWeight: '700', color: colors.background },

  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusTxt: { fontSize: 13, color: colors.background },
  configurarLink: { fontSize: 13, fontWeight: '700', color: colors.background, textDecorationLine: 'underline' },

  onlineToggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.15)',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 16,
  },
  onlineLabel: { fontSize: 13, color: colors.background },

  shareRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 8,
  },
  shareBtn: { alignItems: 'center', gap: 6 },
  shareIcon: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  shareTxt: { fontSize: 11, color: colors.background, fontWeight: '500' },
});
