import React from 'react';
import { Text, Pressable } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { pantallasHijo } from './pantallas';
import { COLORES } from '../components/Boton';
import { useSesion } from '../context/SesionContext';

const Tab = createBottomTabNavigator();

export default function HijoTabs() {
  const { logout } = useSesion();

  // El hijo no tiene pestaña de perfil, así que "Salir" va en el encabezado
  const botonSalir = () => (
    <Pressable onPress={logout} style={{ marginRight: 16 }}>
      <Text style={{ color: COLORES.peligro, fontWeight: '700' }}>Salir</Text>
    </Pressable>
  );

  return (
    <Tab.Navigator screenOptions={{ tabBarActiveTintColor: COLORES.primario, headerRight: botonSalir }}>
      {Object.entries(pantallasHijo).map(([nombre, componente]) => (
        <Tab.Screen key={nombre} name={nombre} component={componente} />
      ))}
    </Tab.Navigator>
  );
}
