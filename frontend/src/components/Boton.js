import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';

export const COLORES = {
  primario: '#6C4CF1',
  fondo: '#F5F3FF',
  texto: '#1F1B3A',
  suave: '#7A7596',
  ok: '#22A06B',
  peligro: '#D64545',
  borde: '#E2DEF5'
};

// variante: 'primario' | 'secundario' | 'peligro'
export default function Boton({ titulo, onPress, variante = 'primario', deshabilitado, style }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitado}
      style={({ pressed }) => [
        estilos.base,
        estilos[variante],
        (pressed || deshabilitado) && { opacity: 0.6 },
        style
      ]}
    >
      <Text style={[estilos.texto, variante === 'secundario' && { color: COLORES.primario }]}>
        {titulo}
      </Text>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  base: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12, alignItems: 'center' },
  primario: { backgroundColor: COLORES.primario },
  secundario: { backgroundColor: '#fff', borderWidth: 1, borderColor: COLORES.primario },
  peligro: { backgroundColor: COLORES.peligro },
  texto: { color: '#fff', fontWeight: '700', fontSize: 15 }
});
