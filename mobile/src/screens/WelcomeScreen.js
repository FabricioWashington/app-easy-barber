import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ImageBackground, StatusBar, Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme/colors';

const { height } = Dimensions.get('window');
const BG_IMAGE = { uri: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=800&q=80' };

export default function WelcomeScreen() {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <ImageBackground source={BG_IMAGE} style={styles.hero} resizeMode="cover">
        <View style={styles.heroOverlay} />
        <Text style={styles.brand}>EasyBarber</Text>
      </ImageBackground>

      <View style={styles.panel}>
        <Text style={styles.headline}>Bem-vindo a agenda feita{'\n'}para você</Text>
        <Text style={styles.sub}>
          Planeje e organize seu dia a dia, alcance seus objetivos{'\n'}e transforme seu futuro.
        </Text>

        <TouchableOpacity
          style={styles.btnPrimary}
          onPress={() => navigation.navigate('Login')}
          activeOpacity={0.85}
        >
          <Text style={styles.btnPrimaryTxt}>ENTRAR</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnSecondary}
          onPress={() => navigation.navigate('Register')}
          activeOpacity={0.85}
        >
          <Text style={styles.btnSecondaryTxt}>CADASTRAR</Text>
        </TouchableOpacity>

        <Text style={styles.termos}>
          <Text style={styles.termosLink}>Termos e Condições</Text>
          {' | '}
          <Text style={styles.termosLink}>Política de Privacidade</Text>
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  hero: {
    height: height * 0.42,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 32,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  brand: {
    fontSize: 38,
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
    paddingHorizontal: 28,
    paddingTop: 36,
  },
  headline: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
    lineHeight: 32,
    marginBottom: 12,
  },
  sub: {
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 20,
    marginBottom: 36,
  },

  btnPrimary: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 17,
    alignItems: 'center',
    marginBottom: 12,
  },
  btnPrimaryTxt: {
    color: colors.background,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 3,
  },
  btnSecondary: {
    backgroundColor: 'transparent',
    borderRadius: 12,
    paddingVertical: 17,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 32,
  },
  btnSecondaryTxt: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 3,
  },

  termos: {
    textAlign: 'center',
    fontSize: 11,
    color: colors.textSubtle,
  },
  termosLink: {
    color: colors.textMuted,
    textDecorationLine: 'underline',
  },
});
