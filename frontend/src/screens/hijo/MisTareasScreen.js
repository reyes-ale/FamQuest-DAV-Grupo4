
import React, { useCallback, useState } from 'react';
import {
  View, Text, FlatList, TextInput, Alert, Platform,
  StyleSheet, Modal
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Boton, { COLORES } from '../../components/Boton';
import Tarjeta from '../../components/Tarjeta';
import { useSesion } from '../../context/SesionContext';
import { mensajeError } from '../../api/usuarios';
import { listarTareas, cambiarEstadoTarea } from '../../api/tareas';

export default function MisTareasScreen() {
  const { usuario } = useSesion();
  const idHijo = usuario?.idUsuario;

  const [tareas, setTareas] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [tareaSeleccionada, setTareaSeleccionada] = useState(null);
  const [evidencia, setEvidencia] = useState('');

  const cargar = useCallback(async () => {
    if (!idHijo) return;

    setCargando(true);
    try {
      const resultado = await listarTareas(idHijo);
      setTareas(
        Array.isArray(resultado) ? resultado : resultado.tareas || []
      );
    } catch (error) {
      if (Platform.OS === 'web') window.alert(mensajeError(error));
      else Alert.alert('Error', mensajeError(error));
    } finally {
      setCargando(false);
    }
  }, [idHijo]);

  useFocusEffect(useCallback(() => {
    cargar();
  }, [cargar]));

  const enviarEvidencia = async () => {
    if (!evidencia.trim()) {
      if (Platform.OS === 'web') window.alert('Escribe cómo realizaste la tarea.');
      else Alert.alert('Falta la evidencia', 'Escribe cómo realizaste la tarea.');
      return;
    }

    try {
      await cambiarEstadoTarea(tareaSeleccionada.idTarea, {
        estado: 'EN_REVISION',
        evidencia: evidencia.trim()
      });

      setTareaSeleccionada(null);
      setEvidencia('');

      if (Platform.OS === 'web') {
        window.alert('¡Tu tarea fue enviada para revisión!');
      } else {
        Alert.alert('¡Enviada!', 'Tu tarea fue enviada para revisión.');
      }

      await cargar();
    } catch (error) {
      if (Platform.OS === 'web') window.alert(mensajeError(error));
      else Alert.alert('Error', mensajeError(error));
    }
  };

  if (!idHijo) {
    return (
      <View style={estilos.centro}>
        <Text style={estilos.vacio}>
          No se encontró la información de tu usuario.
        </Text>
      </View>
    );
  }

  return (
    <View style={estilos.pantalla}>
      <FlatList
        data={tareas}
        keyExtractor={(item) => String(item.idTarea)}
        contentContainerStyle={{ padding: 16 }}
        refreshing={cargando}
        onRefresh={cargar}
        ListHeaderComponent={
          <Text style={estilos.titulo}>Mis tareas</Text>
        }
        ListEmptyComponent={
          !cargando && (
            <Text style={estilos.vacio}>Todavía no tienes tareas asignadas.</Text>
          )
        }
        renderItem={({ item }) => (
          <Tarjeta>
            <Text style={estilos.nombre}>{item.titulo}</Text>
            {!!item.descripcion && (
              <Text style={estilos.descripcion}>{item.descripcion}</Text>
            )}
            <Text style={estilos.dato}>Puntos: {item.puntos}</Text>
            <Text style={estilos.dato}>Tipo: {item.tipo}</Text>
            <Text style={estilos.estado}>Estado: {item.estado}</Text>

            {item.estado === 'PENDIENTE' && (
              <Boton
                titulo="Enviar para revisión"
                onPress={() => {
                  setTareaSeleccionada(item);
                  setEvidencia('');
                }}
                style={{ marginTop: 12 }}
              />
            )}

            {item.estado === 'RECHAZADA' && (
              <>
                {!!item.comentario && (
                  <Text style={estilos.rechazo}>
                    Motivo del rechazo: {item.comentario}
                  </Text>
                )}
                <Boton
                  titulo="Corregir y reenviar"
                  onPress={() => {
                    setTareaSeleccionada(item);
                    setEvidencia('');
                  }}
                  style={{ marginTop: 12 }}
                />
              </>
            )}
          </Tarjeta>
        )}
      />

      <Modal
        visible={!!tareaSeleccionada}
        transparent
        animationType="slide"
        onRequestClose={() => setTareaSeleccionada(null)}
      >
        <View style={estilos.fondoModal}>
          <View style={estilos.modal}>
            <Text style={estilos.titulo}>
              {tareaSeleccionada?.estado === 'RECHAZADA'
                ? 'Corregir tarea'
                : 'Enviar evidencia'}
            </Text>
            <Text style={estilos.descripcion}>
              {tareaSeleccionada?.estado === 'RECHAZADA'
                ? 'Realiza las correcciones indicadas y describe cómo completaste la tarea.'
                : 'Describe cómo completaste la tarea.'}
            </Text>
            <TextInput
              style={estilos.campo}
              value={evidencia}
              onChangeText={setEvidencia}
              placeholder="Describe cómo realizaste la tarea..."
              multiline
            />
            <Boton
              titulo="Enviar evidencia"
              onPress={enviarEvidencia}
            />
            <Boton
              titulo="Cancelar"
              variante="secundario"
              onPress={() => setTareaSeleccionada(null)}
              style={{ marginTop: 8 }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: COLORES.fondo },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  titulo: { fontSize: 22, fontWeight: '800', color: COLORES.texto, marginBottom: 14 },
  nombre: { fontSize: 17, fontWeight: '700', color: COLORES.texto },
  descripcion: { color: COLORES.suave, marginTop: 6 },
  dato: { color: COLORES.texto, marginTop: 5 },
  estado: { color: COLORES.primario, fontWeight: '700', marginTop: 8 },
  rechazo: { color: '#B83232', marginTop: 8 },
  vacio: { textAlign: 'center', color: COLORES.suave, marginTop: 30 },
  fondoModal: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center', padding: 20
  },
  modal: { backgroundColor: COLORES.fondo, borderRadius: 18, padding: 20 },
  campo: {
    backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DDD',
    borderRadius: 10, padding: 12, minHeight: 90,
    textAlignVertical: 'top', marginVertical: 14
  }
});
