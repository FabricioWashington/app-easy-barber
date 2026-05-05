import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Clipboard } from 'react-native';
import { colors } from '../theme/colors';

export default function PixQRCode({ emv, chargeId }) {
  function copiar() {
    Clipboard.setString(emv);
    Alert.alert('Copiado!', 'Código PIX copiado para a área de transferência.');
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Pix Copia e Cola</Text>
      <View style={styles.codigoBox}>
        <Text style={styles.codigo} numberOfLines={3} selectable>{emv}</Text>
      </View>
      <TouchableOpacity style={styles.btn} onPress={copiar}>
        <Text style={styles.btnTxt}>Copiar código PIX</Text>
      </TouchableOpacity>
      <Text style={styles.info}>Abra o app do seu banco e cole o código para pagar</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  label: { fontSize: 15, fontWeight: 'bold', color: colors.text, marginBottom: 8 },
  codigoBox: { backgroundColor: colors.white, borderRadius: 8, padding: 12, borderWidth: 1, borderColor: colors.border, marginBottom: 12 },
  codigo: { fontSize: 11, color: colors.textMuted, fontFamily: 'monospace' },
  btn: { backgroundColor: colors.primary, borderRadius: 8, padding: 14, alignItems: 'center', marginBottom: 8 },
  btnTxt: { color: colors.white, fontSize: 15, fontWeight: 'bold' },
  info: { fontSize: 12, color: colors.textMuted, textAlign: 'center' },
});
