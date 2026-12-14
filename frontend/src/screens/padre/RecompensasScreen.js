
import React, { useCallback, useState } from 'react';
import {
  View, Text, FlatList, Switch, TextInput, Modal, Alert, Platform, StyleSheet, RefreshControl
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Boton, { COLORES } from '../../components/Boton';
import Tarjeta from '../../components/Tarjeta';
import { useSesion } from '../../context/SesionContext';
import {
  listarRecompensas, crearRecompensa, editarRecompensa,
  cambiarDisponibilidad, eliminarRecompensa, mensajeError,
  historialCanjes, confirmarEntrega
} from '../../api/recompensas';
import { listarHijos } from '../../api/usuarios';

const FORM_VACIO = { nombre: '', descripcion: '', costoPuntos: '' };

export default function RecompensasScreen() {
  const { idUsuario: idPadre, idFamilia } = useSesion();
  const [recompensas, setRecompensas] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [modal, setModal] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState(FORM_VACIO);

  const [entregasVisible, setEntregasVisible] = useState(false);
  const [entregas, setEntregas] = useState([]);
  const [cargandoEntregas, setCargandoEntregas] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      setRecompensas(await listarRecompensas(idPadre));
    } catch (e) {
      Alert.alert('Error', mensajeError(e));
    } finally {
      setCargando(false);
    }
  }, [idPadre]);

  useFocusEffect(useCallback(() => { cargar(); }, [cargar]));

  const abrirNueva = () => { setEditando(null); setForm(FORM_VACIO); setModal(true); };
  const abrirEditar = (r) => {
    setEditando(r);
    setForm({ nombre: r.nombre, descripcion: r.descripcion || '', costoPuntos: String(r.costoPuntos) });
    setModal(true);
  };

  const guardar = async () => {
    const costoPuntos = parseInt(form.costoPuntos, 10);
    if (!form.nombre.trim()) return Alert.alert('Falta el nombre');
    if (!Number.isInteger(costoPuntos) || costoPuntos <= 0) {
      return Alert.alert('El costo debe ser un número mayor que 0');
    }
    const datos = { nombre: form.nombre.trim(), descripcion: form.descripcion.trim(), costoPuntos };
    try {
      if (editando) await editarRecompensa(editando.idRecompensa, { ...datos, disponible: editando.disponible });
      else await crearRecompensa(idPadre, datos);
      setModal(false);
      cargar();
    } catch (e) {
      Alert.alert('Error', mensajeError(e));
    }
  };

  const alternar = async (r, valor) => {
    setRecompensas((lista) => lista.map((x) => (x.idRecompensa === r.idRecompensa ? { ...x, disponible: valor } : x)));
    try {
      await cambiarDisponibilidad(r.idRecompensa, valor);
    } catch (e) {
      Alert.alert('Error', mensajeError(e));
      cargar();
    }
  };

  const borrar = (r) =>
    Alert.alert('Eliminar recompensa', `¿Eliminar "${r.nombre}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar', style: 'destructive',
        onPress: async () => {
          try { await eliminarRecompensa(r.idRecompensa); cargar(); }
          catch (e) { Alert.alert('Error', mensajeError(e)); }
        }
      }
    ]);

  // --- Entregas pendientes ---
  const cargarEntregas = useCallback(async () => {
    if (!idFamilia) return;
    setCargandoEntregas(true);
    try {
      const hijos = await listarHijos(idFamilia);
      const resultados = await Promise.all(
        hijos.map(async (hijo) => {
          const canjes = await historialCanjes(hijo.idUsuario);
          return canjes
            .filter((c) => c.estado === 'PENDIENTE_ENTREGA')
            .map((c) => ({ ...c, nombreHijo: hijo.nombre }));
        })
      );
      setEntregas(resultados.flat());
    } catch (e) {
      if (Platform.OS === 'web') window.alert(mensajeError(e));
      else Alert.alert('Error', mensajeError(e));
    } finally {
      setCargandoEntregas(false);
    }
  }, [idFamilia]);

  const abrirEntregas = () => {
    setEntregasVisible(true);
    cargarEntregas();
  };

  const marcarEntregada = (canje) => {
    const mensaje = `¿Confirmas que entregaste "${canje.recompensa.nombre}" a ${canje.nombreHijo}?`;
    const ejecutar = async () => {
      try {
        await confirmarEntrega(canje.idCanje);
        if (Platform.OS === 'web') window.alert('¡Entrega registrada correctamente!');
        else Alert.alert('¡Listo!', 'La entrega fue registrada correctamente.');
        await cargarEntregas();
      } catch (e) {
        if (Platform.OS === 'web') window.alert(mensajeError(e));
        else Alert.alert('Error', mensajeError(e));
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(mensaje)) ejecutar();
      return;
    }
    Alert.alert('Confirmar entrega', mensaje, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sí, entregar', onPress: ejecutar }
    ]);
  };

  return (
    <View style={estilos.pantalla}>
      <FlatList
        data={recompensas}
        keyExtractor={(r) => String(r.idRecompensa)}
        refreshControl={<RefreshControl refreshing={cargando} onRefresh={cargar} />}
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={
          <View style={[estilos.fila, { justifyContent: 'space-between', marginBottom: 16 }]}>
            <Boton titulo="+ Nueva recompensa" onPress={abrirNueva} style={{ flex: 1, marginRight: 8 }} />
            <Boton titulo="Entregas" variante="secundario" onPress={abrirEntregas} />
          </View>
        }
        ListEmptyComponent={!cargando && <Text style={estilos.vacio}>Aún no hay recompensas.</Text>}
        renderItem={({ item: r }) => (
          <Tarjeta>
            <View style={estilos.fila}>
              <View style={{ flex: 1 }}>
                <Text style={estilos.nombre}>{r.nombre}</Text>
                {!!r.descripcion && <Text style={estilos.desc}>{r.descripcion}</Text>}
                <Text style={estilos.costo}>{r.costoPuntos} puntos</Text>
              </View>
              <View style={{ alignItems: 'center' }}>
                <Switch value={r.disponible} onValueChange={(v) => alternar(r, v)} trackColor={{ true: COLORES.primario }} />
                <Text style={estilos.desc}>{r.disponible ? 'Activa' : 'Inactiva'}</Text>
              </View>
            </View>
            <View style={[estilos.fila, { marginTop: 12 }]}>
              <Boton titulo="Editar" variante="secundario" onPress={() => abrirEditar(r)} style={{ flex: 1, marginRight: 8 }} />
              <Boton titulo="Eliminar" variante="peligro" onPress={() => borrar(r)} style={{ flex: 1 }} />
            </View>
          </Tarjeta>
        )}
      />

      {/* Modal de entregas pendientes */}
      <Modal visible={entregasVisible} animationType="slide" transparent onRequestClose={() => setEntregasVisible(false)}>
        <View style={estilos.fondoModal}>
          <View style={[estilos.modal, { maxHeight: '85%' }]}>
            <View style={[estilos.fila, { justifyContent: 'space-between', marginBottom: 12 }]}>
              <Text style={estilos.tituloModal}>Entregas pendientes</Text>
              <Boton titulo="Cerrar" variante="secundario" onPress={() => setEntregasVisible(false)} />
            </View>
            <FlatList
              data={entregas}
              keyExtractor={(item) => String(item.idCanje)}
              refreshing={cargandoEntregas}
              onRefresh={cargarEntregas}
              ListEmptyComponent={!cargandoEntregas && <Text style={estilos.vacio}>¡Todo al día! No hay entregas pendientes.</Text>}
              renderItem={({ item }) => (
                <Tarjeta>
                  <Text style={estilos.nombre}>{item.recompensa.nombre}</Text>
                  <Text style={estilos.desc}>Para: {item.nombreHijo}</Text>
                  <Text style={estilos.costo}>{item.puntosGastados} puntos</Text>
                  <Text style={estilos.pendiente}>Pendiente de entrega</Text>
                  <Boton titulo="Marcar como entregada" onPress={() => marcarEntregada(item)} style={{ marginTop: 12 }} />
                </Tarjeta>
              )}
            />
          </View>
        </View>
      </Modal>

      <Modal visible={modal} animationType="slide" transparent onRequestClose={() => setModal(false)}>
        <View style={estilos.fondoModal}>
          <View style={estilos.modal}>
            <Text style={estilos.tituloModal}>{editando ? 'Editar recompensa' : 'Nueva recompensa'}</Text>
            <TextInput style={estilos.input} placeholder="Nombre" value={form.nombre}
              onChangeText={(t) => setForm({ ...form, nombre: t })} />
            <TextInput style={estilos.input} placeholder="Descripción (opcional)" value={form.descripcion}
              onChangeText={(t) => setForm({ ...form, descripcion: t })} />
            <TextInput style={estilos.input} placeholder="Costo en puntos" keyboardType="number-pad" value={form.costoPuntos}
              onChangeText={(t) => setForm({ ...form, costoPuntos: t.replace(/[^0-9]/g, '') })} />
            <View style={estilos.fila}>
              <Boton titulo="Cancelar" variante="secundario" onPress={() => setModal(false)} style={{ flex: 1, marginRight: 8 }} />
              <Boton titulo="Guardar" onPress={guardar} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: COLORES.fondo },
  fila: { flexDirection: 'row', alignItems: 'center' },
  nombre: { fontSize: 17, fontWeight: '700', color: COLORES.texto },
  desc: { color: COLORES.suave, marginTop: 2, fontSize: 13 },
  costo: { color: COLORES.primario, fontWeight: '700', marginTop: 6 },
  pendiente: { color: '#D97706', fontWeight: '700', marginTop: 6 },
  vacio: { textAlign: 'center', color: COLORES.suave, marginTop: 32 },
  fondoModal: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modal: { backgroundColor: '#fff', padding: 20, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  tituloModal: { fontSize: 18, fontWeight: '800', color: COLORES.texto, marginBottom: 12 },
  input: { borderWidth: 1, borderColor: COLORES.borde, borderRadius: 10, padding: 12, marginBottom: 12 }
});
