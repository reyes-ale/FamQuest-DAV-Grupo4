import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { pantallasPadre } from './pantallas';
import { COLORES } from '../components/Boton';

const Tab = createBottomTabNavigator();

export default function PadreTabs() {
  return (
    <Tab.Navigator screenOptions={{ tabBarActiveTintColor: COLORES.primario }}>
      {Object.entries(pantallasPadre).map(([nombre, componente]) => (
        <Tab.Screen key={nombre} name={nombre} component={componente} />
      ))}
    </Tab.Navigator>
  );
}
