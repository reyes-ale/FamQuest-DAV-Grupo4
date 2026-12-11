import React, { useState } from 'react';
import { View, Text, Alert, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import Boton, { COLORES } from '../../components/Boton';
import Campo from '../../components/Campo';
import { useSesion } from '../../context/SesionContext';
import { mensajeError } from '../../api/usuarios';

// Inicio de sesión para padres e hijos (el rol lo devuelve la API)
export default function LoginScreen({ onIrARegistro }) {
  const { login } = useSesion();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [cargando, setCargando] = useState(false);

  const entrar = async () => {
    if (!correo.trim() || !contrasena) {
      return Alert.alert('Faltan datos', 'Escribe tu correo y tu contraseña.');
    }
    setCargando(true);
    try {
      await login(correo, contrasena); // App.js cambia de pantalla según el rol
    } catch (e) {
      Alert.alert('No se pudo iniciar sesión', mensajeError(e));
      setCargando(false);
    }
  };

  return (
    <KeyboardAvoidingView style={estilos.pantalla} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
        <Text style={estilos.logo}>FamQuest</Text>
        <Text style={estilos.sub}>Tareas en familia, recompensas para todos</Text>

        <Campo etiqueta="Correo electrónico" value={correo} onChangeText={setCorreo}
          placeholder="ejemplo@correo.com" keyboardType="email-address" autoCapitalize="none" />
        <Campo etiqueta="Contraseña" value={contrasena} onChangeText={setContrasena}
          placeholder="Tu contraseña" secureTextEntry />

        <Boton titulo={cargando ? 'Ingresando...' : 'Iniciar sesión'} onPress={entrar}
          deshabilitado={cargando} style={{ marginTop: 8 }} />
        <Boton titulo="Soy padre y no tengo cuenta" variante="secundario" onPress={onIrARegistro}
          style={{ marginTop: 12 }} />

        <Text style={estilos.nota}>
          Los hijos entran con el correo y la contraseña que les creó su padre o madre.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: COLORES.fondo },
  contenido: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logo: { fontSize: 36, fontWeight: '800', color: COLORES.primario, textAlign: 'center' },
  sub: { color: COLORES.suave, textAlign: 'center', marginBottom: 32, marginTop: 4 },
  nota: { color: COLORES.suave, textAlign: 'center', marginTop: 24, fontSize: 13 }
});
