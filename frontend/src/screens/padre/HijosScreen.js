import React, { useCallback, useState } from 'react';
import {
  View, Text, FlatList, Modal, Alert, StyleSheet, RefreshControl, ScrollView
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Boton, { COLORES } from '../../components/Boton';
import Tarjeta from '../../components/Tarjeta';
import Campo from '../../components/Campo';
import { useSesion } from '../../context/SesionContext';
import {
  listarHijos, crearHijo, actualizarHijo, eliminarHijo, mensajeError
} from '../../api/usuarios';

const FORM_VACIO = { nombre: '', correo: '', contrasena: '', fechaNacimiento: '' };
const FECHA_VALIDA = /^\d{4}-\d{2}-\d{2}$/;

// Calcula la edad a partir de la fecha de nacimiento
const edadDe = (fecha) => {
  if (!fecha) return null;
  const nacimiento = new Date(fecha);
  const hoy = new Date();
  let edad = hoy.getFullYear() - nacimiento.getFullYear();
  const cumple = new Date(hoy.getFullYear(), nacimiento.getMonth(), nacimiento.getDate());
  if (hoy < cumple) edad -= 1;
  return edad;
};

// Pestaña Hijos del padre: lista, agregar, editar y eliminar hijos
export default function HijosScreen() {
  const { idFamilia } = useSesion();
  const [hijos, setHijos] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [modal, setModal] = useState(false);
  const [editando, setEditando] = useState(null); // hijo en edición o null
  const [form, setForm] = useState(FORM_VACIO);

  const cargar = useCallback(async () => {
    if (!idFamilia) return;
    setCargando(true);
    try {
      setHijos(await listarHijos(idFamilia));
    } catch (e) {
      Alert.alert('Error', mensajeError(e));
    } finally {
      setCargando(false);
    }
  }, [idFamilia]);

  useFocusEffect(useCallback(() => { cargar(); }, [cargar]));

  if (!idFamilia) {
    return (
      <View style={[estilos.pantalla, estilos.centro]}>
        <Text style={estilos.vacio}>Primero crea tu familia en la pestaña Familia.</Text>
      </View>
    );
  }

  const abrirNuevo = () => { setEditando(null); setForm(FORM_VACIO); setModal(true); };
  const abrirEditar = (h) => {
    setEditando(h);
    setForm({
      nombre: h.nombre,
      correo: h.correo,
      contrasena: '',
      fechaNacimiento: String(h.fechaNacimiento).slice(0, 10)
    });
    setModal(true);
  };

  const guardar = async () => {
    if (!form.nombre.trim() || !form.correo.trim()) return Alert.alert('Nombre y correo son obligatorios');
    if (!editando && !form.contrasena) return Alert.alert('Escribe una contraseña para tu hijo');
    if (!FECHA_VALIDA.test(form.fechaNacimiento)) {
      return Alert.alert('Fecha inválida', 'Usa el formato AAAA-MM-DD, por ejemplo 2016-05-01.');
    }

    const datos = {
      nombre: form.nombre.trim(),
      correo: form.correo.trim().toLowerCase(),
      fechaNacimiento: form.fechaNacimiento
    };
    if (form.contrasena) datos.contrasena = form.contrasena;

    try {
      if (editando) await actualizarHijo(editando.idUsuario, datos);
      else await crearHijo(idFamilia, datos);
      setModal(false);
      cargar();
    } catch (e) {
      Alert.alert('Error', mensajeError(e));
    }
  };

  const eliminar = (h) =>
    Alert.alert('Eliminar hijo', `¿Eliminar a ${h.nombre}? Se borrarán sus puntos y su avatar.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await eliminarHijo(h.idUsuario);
            cargar();
          } catch (e) {
            Alert.alert('Error', mensajeError(e));
          }
        }
      }
    ]);

  return (
    <View style={estilos.pantalla}>
      <FlatList
        data={hijos}
        keyExtractor={(h) => String(h.idUsuario)}
        refreshControl={<RefreshControl refreshing={cargando} onRefresh={cargar} />}
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={<Boton titulo="+ Agregar hijo" onPress={abrirNuevo} style={{ marginBottom: 16 }} />}
        ListEmptyComponent={!cargando && <Text style={estilos.vacio}>Aún no tienes hijos registrados.</Text>}
        renderItem={({ item: h }) => (
          <Tarjeta>
            <Text style={estilos.nombre}>{h.nombre}</Text>
            <Text style={estilos.desc}>{h.correo}</Text>
            <Text style={estilos.desc}>{edadDe(h.fechaNacimiento)} años</Text>
            <View style={estilos.fila}>
              <Text style={estilos.puntos}>{h.puntosActuales} puntos</Text>
              <Text style={estilos.exp}>{h.experiencia} XP</Text>
            </View>
            <View style={estilos.fila}>
              <Boton titulo="Editar" variante="secundario" onPress={() => abrirEditar(h)} style={estilos.botonFila} />
              <Boton titulo="Eliminar" variante="peligro" onPress={() => eliminar(h)} style={estilos.botonFila} />
            </View>
          </Tarjeta>
        )}
      />

      <Modal visible={modal} animationType="slide" transparent onRequestClose={() => setModal(false)}>
        <View style={estilos.fondoModal}>
          <ScrollView style={estilos.modal} keyboardShouldPersistTaps="handled">
            <Text style={estilos.titulo}>{editando ? 'Editar hijo' : 'Nuevo hijo'}</Text>
            <Campo etiqueta="Nombre" value={form.nombre} onChangeText={(v) => setForm({ ...form, nombre: v })} />
            <Campo etiqueta="Correo (para que inicie sesión)" value={form.correo} autoCapitalize="none"
              keyboardType="email-address" onChangeText={(v) => setForm({ ...form, correo: v })} />
            <Campo etiqueta={editando ? 'Nueva contraseña (opcional)' : 'Contraseña'} value={form.contrasena}
              secureTextEntry onChangeText={(v) => setForm({ ...form, contrasena: v })} />
            <Campo etiqueta="Fecha de nacimiento" value={form.fechaNacimiento} placeholder="AAAA-MM-DD"
              onChangeText={(v) => setForm({ ...form, fechaNacimiento: v })} />
            <Boton titulo="Guardar" onPress={guardar} />
            <Boton titulo="Cancelar" variante="secundario" onPress={() => setModal(false)}
              style={{ marginTop: 8, marginBottom: 24 }} />
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: COLORES.fondo },
  centro: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  titulo: { fontSize: 20, fontWeight: '800', color: COLORES.texto, marginBottom: 12 },
  nombre: { fontSize: 17, fontWeight: '700', color: COLORES.texto },
  desc: { color: COLORES.suave, marginTop: 2, fontSize: 13 },
  fila: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  puntos: { color: COLORES.primario, fontWeight: '700', marginRight: 16 },
  exp: { color: COLORES.ok, fontWeight: '700' },
  botonFila: { flex: 1, marginRight: 8 },
  vacio: { textAlign: 'center', color: COLORES.suave, marginTop: 32 },
  fondoModal: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modal: { backgroundColor: COLORES.fondo, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '85%' }
});
