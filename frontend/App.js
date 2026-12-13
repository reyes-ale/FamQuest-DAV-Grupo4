import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SesionProvider, useSesion } from './src/context/SesionContext';
import PadreTabs from './src/navigation/PadreTabs';
import HijoTabs from './src/navigation/HijoTabs';
import LoginScreen from './src/screens/auth/LoginScreen';
import RegistroScreen from './src/screens/auth/RegistroScreen';

// Decide qué mostrar según la sesión:
// sin sesión -> Login/Registro, PADRE -> pestañas del padre, HIJO -> pestañas del hijo
function Contenido() {
  const { autenticado, rol } = useSesion();
  const [registrando, setRegistrando] = useState(false);

  if (!autenticado) {
    return registrando
      ? <RegistroScreen onIrALogin={() => setRegistrando(false)} />
      : <LoginScreen onIrARegistro={() => setRegistrando(true)} />;
  }

  return (
    <NavigationContainer>
      {rol === 'PADRE' ? <PadreTabs /> : <HijoTabs />}
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SesionProvider>
      <Contenido />
      <StatusBar style="auto" />
    </SesionProvider>
  );
}
