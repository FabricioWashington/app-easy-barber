import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme/colors';

export default function PlaceholderScreen({ route }) {
  const navigation = useNavigation();
  const titulo = route?.params?.titulo || 'Tela';

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={22} color={colors.primary} />
      </TouchableOpacity>
      <Text style={styles.titulo}>{titulo}</Text>
      <Text style={styles.sub}>Em breve</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  back: { position: 'absolute', top: 56, left: 20 },
  titulo: { fontSize: 22, fontWeight: '800', color: colors.text, marginBottom: 8 },
  sub: { fontSize: 14, color: colors.textMuted },
});
