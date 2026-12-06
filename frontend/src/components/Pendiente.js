import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORES } from './Boton';

// Pantalla temporal para las pantallas de los otros integrantes que aún no existen
export default function Pendiente({ route }) {
  return (
    <View style={estilos.centro}>
      <Text style={estilos.titulo}>{route?.name}</Text>
      <Text style={estilos.sub}>Pantalla pendiente</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORES.fondo },
  titulo: { fontSize: 20, fontWeight: '700', color: COLORES.texto },
  sub: { color: COLORES.suave, marginTop: 4 }
});
