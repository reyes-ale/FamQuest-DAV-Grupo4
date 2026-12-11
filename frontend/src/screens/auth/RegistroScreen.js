import React, { useState } from 'react';
import { Text, Alert, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import Boton, { COLORES } from '../../components/Boton';
import Campo from '../../components/Campo';
import { registrarPadre, mensajeError } from '../../api/usuarios';

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Registro de un padre (los hijos los crea el padre desde la pestaña Hijos)
export default function RegistroScreen({ onIrALogin }) {
  const [form, setForm] = useState({ nombre: '', correo: '', contrasena: '', telefono: '' });
  const [cargando, setCargando] = useState(false);

  const cambiar = (campo) => (valor) => setForm((actual) => ({ ...actual, [campo]: valor }));

  const registrar = async () => {
    if (!form.nombre.trim() || !form.correo.trim() || !form.contrasena) {
      return Alert.alert('Faltan datos', 'Nombre, correo y contraseña son obligatorios.');
    }
    if (!CORREO_VALIDO.test(form.correo.trim())) {
      return Alert.alert('Correo inválido', 'Revisa el formato del correo.');
    }
    if (form.contrasena.length < 4) {
      return Alert.alert('Contraseña muy corta', 'Usa al menos 4 caracteres.');
    }

    setCargando(true);
    try {
      await registrarPadre({
        nombre: form.nombre.trim(),
        correo: form.correo.trim().toLowerCase(),
        contrasena: form.contrasena,
        telefono: form.telefono.trim()
      });
      Alert.alert('¡Cuenta creada!', 'Ahora inicia sesión con tu correo y contraseña.');
      onIrALogin();
    } catch (e) {
      Alert.alert('No se pudo registrar', mensajeError(e));
    } finally {
      setCargando(false);
    }
  };

  return (
    <KeyboardAvoidingView style={estilos.pantalla} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
        <Text style={estilos.titulo}>Crear cuenta de padre</Text>
        <Text style={estilos.sub}>Después podrás crear tu familia y agregar a tus hijos.</Text>

        <Campo etiqueta="Nombre completo" value={form.nombre} onChangeText={cambiar('nombre')} />
        <Campo etiqueta="Correo electrónico" value={form.correo} onChangeText={cambiar('correo')}
          keyboardType="email-address" autoCapitalize="none" />
        <Campo etiqueta="Contraseña" value={form.contrasena} onChangeText={cambiar('contrasena')} secureTextEntry />
        <Campo etiqueta="Teléfono (opcional)" value={form.telefono} onChangeText={cambiar('telefono')}
          keyboardType="phone-pad" />

        <Boton titulo={cargando ? 'Registrando...' : 'Crear cuenta'} onPress={registrar}
          deshabilitado={cargando} style={{ marginTop: 8 }} />
        <Boton titulo="Ya tengo cuenta" variante="secundario" onPress={onIrALogin} style={{ marginTop: 12 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: COLORES.fondo },
  contenido: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  titulo: { fontSize: 26, fontWeight: '800', color: COLORES.texto },
  sub: { color: COLORES.suave, marginBottom: 24, marginTop: 4 }
});
