import React, { useCallback, useState } from 'react';
import {
  View, Text, ScrollView, Modal, Alert, StyleSheet, RefreshControl
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Boton, { COLORES } from '../../components/Boton';
import Tarjeta from '../../components/Tarjeta';
import Campo from '../../components/Campo';
import { useSesion } from '../../context/SesionContext';
import {
  crearFamilia, obtenerFamilia, listarHijos, obtenerPadre, actualizarPadre, mensajeError
} from '../../api/usuarios';

// Pestaña principal del padre: su familia, un resumen de sus hijos y su perfil
export default function FamiliaScreen() {
  const { idUsuario, idFamilia, asignarFamilia, actualizarDatos, logout } = useSesion();
  const [familia, setFamilia] = useState(null);
  const [hijos, setHijos] = useState([]);
  const [perfil, setPerfil] = useState(null);
  const [nombreFamilia, setNombreFamilia] = useState('');
  const [cargando, setCargando] = useState(false);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ nombre: '', correo: '', telefono: '', contrasena: '' });

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      setPerfil(await obtenerPadre(idUsuario));
      if (idFamilia) {
        setFamilia(await obtenerFamilia(idFamilia));
        setHijos(await listarHijos(idFamilia));
      }
    } catch (e) {
      Alert.alert('Error', mensajeError(e));
    } finally {
      setCargando(false);
    }
  }, [idUsuario, idFamilia]);

  useFocusEffect(useCallback(() => { cargar(); }, [cargar]));

  const crear = async () => {
    if (!nombreFamilia.trim()) return Alert.alert('Escribe el nombre de tu familia');
    try {
      const nueva = await crearFamilia(nombreFamilia.trim(), idUsuario);
      asignarFamilia(nueva.idFamilia); // recarga la pantalla con la familia creada
      Alert.alert('¡Familia creada!', 'Ahora agrega a tus hijos en la pestaña Hijos.');
    } catch (e) {
      Alert.alert('Error', mensajeError(e));
    }
  };

  const abrirEditar = () => {
    setForm({ nombre: perfil.nombre, correo: perfil.correo, telefono: perfil.telefono || '', contrasena: '' });
    setModal(true);
  };

  const guardarPerfil = async () => {
    if (!form.nombre.trim() || !form.correo.trim()) return Alert.alert('Nombre y correo son obligatorios');
    try {
      const datos = {
        nombre: form.nombre.trim(),
        correo: form.correo.trim().toLowerCase(),
        telefono: form.telefono.trim()
      };
      if (form.contrasena) datos.contrasena = form.contrasena; // solo si quiere cambiarla
      const actualizado = await actualizarPadre(idUsuario, datos);
      setPerfil(actualizado);
      actualizarDatos({ nombre: actualizado.nombre, correo: actualizado.correo });
      setModal(false);
    } catch (e) {
      Alert.alert('Error', mensajeError(e));
    }
  };

  const totalPuntos = hijos.reduce((suma, h) => suma + (h.puntosActuales || 0), 0);

  return (
    <View style={estilos.pantalla}>
      <ScrollView
        contentContainerStyle={{ padding: 16 }}
        refreshControl={<RefreshControl refreshing={cargando} onRefresh={cargar} />}
      >
        {!idFamilia ? (
          <Tarjeta>
            <Text style={estilos.titulo}>Crea tu familia</Text>
            <Text style={estilos.desc}>
              Es el primer paso: después podrás agregar a tus hijos y asignarles tareas.
            </Text>
            <Campo value={nombreFamilia} onChangeText={setNombreFamilia}
              placeholder="Ej. Familia Reyes" style={{ marginTop: 12 }} />
            <Boton titulo="Crear familia" onPress={crear} />
          </Tarjeta>
        ) : (
          <View style={estilos.banner}>
            <Text style={estilos.bannerLabel}>Mi familia</Text>
            <Text style={estilos.bannerNombre}>{familia?.nombre ?? '...'}</Text>
            <Text style={estilos.bannerCodigo}>Código: {familia?.codigoInvitacion ?? '—'}</Text>
            <View style={estilos.resumen}>
              <View style={estilos.dato}>
                <Text style={estilos.datoValor}>{hijos.length}</Text>
                <Text style={estilos.datoLabel}>Hijos</Text>
              </View>
              <View style={estilos.dato}>
                <Text style={estilos.datoValor}>{totalPuntos}</Text>
                <Text style={estilos.datoLabel}>Puntos en total</Text>
              </View>
            </View>
          </View>
        )}

        {perfil && (
          <Tarjeta>
            <Text style={estilos.seccion}>Mi perfil</Text>
            <Text style={estilos.nombre}>{perfil.nombre}</Text>
            <Text style={estilos.desc}>{perfil.correo}</Text>
            <Text style={estilos.desc}>{perfil.telefono || 'Sin teléfono'}</Text>
            <Boton titulo="Editar perfil" variante="secundario" onPress={abrirEditar} style={{ marginTop: 12 }} />
          </Tarjeta>
        )}

        <Boton titulo="Cerrar sesión" variante="peligro" onPress={logout} style={{ marginTop: 8 }} />
      </ScrollView>

      <Modal visible={modal} animationType="slide" transparent onRequestClose={() => setModal(false)}>
        <View style={estilos.fondoModal}>
          <View style={estilos.modal}>
            <Text style={estilos.titulo}>Editar perfil</Text>
            <Campo etiqueta="Nombre" value={form.nombre} onChangeText={(v) => setForm({ ...form, nombre: v })} />
            <Campo etiqueta="Correo" value={form.correo} autoCapitalize="none" keyboardType="email-address"
              onChangeText={(v) => setForm({ ...form, correo: v })} />
            <Campo etiqueta="Teléfono" value={form.telefono} keyboardType="phone-pad"
              onChangeText={(v) => setForm({ ...form, telefono: v })} />
            <Campo etiqueta="Nueva contraseña (opcional)" value={form.contrasena} secureTextEntry
              onChangeText={(v) => setForm({ ...form, contrasena: v })} />
            <Boton titulo="Guardar" onPress={guardarPerfil} />
            <Boton titulo="Cancelar" variante="secundario" onPress={() => setModal(false)} style={{ marginTop: 8 }} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: COLORES.fondo },
  titulo: { fontSize: 20, fontWeight: '800', color: COLORES.texto, marginBottom: 8 },
  seccion: { fontSize: 13, fontWeight: '700', color: COLORES.suave, marginBottom: 6, textTransform: 'uppercase' },
  nombre: { fontSize: 17, fontWeight: '700', color: COLORES.texto },
  desc: { color: COLORES.suave, marginTop: 2 },
  banner: { backgroundColor: COLORES.primario, borderRadius: 16, padding: 20, marginBottom: 12 },
  bannerLabel: { color: '#E9E4FF' },
  bannerNombre: { color: '#fff', fontSize: 26, fontWeight: '800', marginTop: 2 },
  bannerCodigo: { color: '#E9E4FF', marginTop: 4 },
  resumen: { flexDirection: 'row', marginTop: 16 },
  dato: { flex: 1, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 12, padding: 12, marginRight: 8 },
  datoValor: { color: '#fff', fontSize: 24, fontWeight: '800' },
  datoLabel: { color: '#E9E4FF', fontSize: 12 },
  fondoModal: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modal: { backgroundColor: COLORES.fondo, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 }
});
