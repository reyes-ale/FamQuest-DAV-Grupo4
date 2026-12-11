import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { COLORES } from './Boton';

// Etiqueta + caja de texto con el estilo de la app
export default function Campo({ etiqueta, style, ...props }) {
  return (
    <View style={[estilos.contenedor, style]}>
      {!!etiqueta && <Text style={estilos.etiqueta}>{etiqueta}</Text>}
      <TextInput placeholderTextColor={COLORES.suave} style={estilos.input} {...props} />
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { marginBottom: 12 },
  etiqueta: { color: COLORES.texto, fontWeight: '600', marginBottom: 4 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: COLORES.borde,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: COLORES.texto
  }
});
