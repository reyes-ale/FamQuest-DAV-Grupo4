import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import PadreTabs from './src/navigation/PadreTabs';
import HijoTabs from './src/navigation/HijoTabs';
import Boton, { COLORES } from './src/components/Boton';

export default function App() {
  const [rol, setRol] = useState(null);

  if (!rol) {
    return (
      <View style={estilos.centro}>
        <Text style={estilos.titulo}>FamQuest</Text>
        <Text style={estilos.sub}>Modo de prueba: elige un perfil</Text>
        <Boton titulo="Entrar como padre" onPress={() => setRol('PADRE')} style={estilos.boton} />
        <Boton titulo="Entrar como hijo" variante="secundario" onPress={() => setRol('HIJO')} style={estilos.boton} />
        <StatusBar style="auto" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {rol === 'PADRE' ? <PadreTabs /> : <HijoTabs />}
      <StatusBar style="auto" />
    </NavigationContainer>
  );
}

const estilos = StyleSheet.create({
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORES.fondo, padding: 24 },
  titulo: { fontSize: 32, fontWeight: '800', color: COLORES.primario },
  sub: { color: COLORES.suave, marginBottom: 24, marginTop: 4 },
  boton: { alignSelf: 'stretch', marginBottom: 12 }
});
