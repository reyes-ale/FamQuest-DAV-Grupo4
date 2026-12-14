
import React, { useCallback, useState } from 'react';
import {
  View, Text, FlatList, Alert, StyleSheet, Modal, TextInput, Platform
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Boton, { COLORES } from '../../components/Boton';
import Tarjeta from '../../components/Tarjeta';
import { useSesion } from '../../context/SesionContext';
import { listarHijos, mensajeError } from '../../api/usuarios';
import { listarTareas, cambiarEstadoTarea } from '../../api/tareas';

export default function RevisarTareasScreen() {
  const { idFamilia } = useSesion();
  const [tareas, setTareas] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [tareaRechazo, setTareaRechazo] = useState(null);
  const [comentario, setComentario] = useState('');

  const cargar = useCallback(async () => {
    if (!idFamilia) return;

    setCargando(true);
    try {
      const hijos = await listarHijos(idFamilia);
      const resultados = await Promise.all(
        hijos.map((hijo) => listarTareas(hijo.idUsuario, 'EN_REVISION'))
      );

      const pendientes = resultados.flatMap((resultado) =>
        Array.isArray(resultado) ? resultado : resultado.tareas || []
      );

      setTareas(pendientes);
    } catch (error) {
      Alert.alert('Error', mensajeError(error));
    } finally {
      setCargando(false);
    }
  }, [idFamilia]);

  useFocusEffect(useCallback(() => {
    cargar();
  }, [cargar]));

  
const aprobar = async (tarea) => {
  const mensaje = `¿Aprobar "${tarea.titulo}"? Se otorgarán ${tarea.puntos} puntos.`;

  // Web
  if (Platform.OS === 'web') {
    const confirmado = window.confirm(mensaje);
    if (!confirmado) return;

    try {
      await cambiarEstadoTarea(tarea.idTarea, {
        estado: 'APROBADA'
      });

      window.alert('¡Tarea aprobada! Los puntos fueron otorgados.');
      cargar();
    } catch (error) {
      window.alert(mensajeError(error));
    }

    return;
  }

  // Confirmación para Android/iOS
  Alert.alert('Aprobar tarea', mensaje, [
    { text: 'Cancelar', style: 'cancel' },
    {
      text: 'Aprobar',
      onPress: async () => {
        try {
          await cambiarEstadoTarea(tarea.idTarea, {
            estado: 'APROBADA'
          });

          Alert.alert('¡Tarea aprobada!', 'Los puntos fueron otorgados.');
          cargar();
        } catch (error) {
          Alert.alert('Error', mensajeError(error));
        }
      }
    }
  ]);
};


  const abrirRechazo = (tarea) => {
    setTareaRechazo(tarea);
    setComentario('');
  };

  const rechazar = async () => {
    if (!comentario.trim()) {
      return Alert.alert('Escribe el motivo del rechazo');
    }

    try {
      await cambiarEstadoTarea(tareaRechazo.idTarea, {
        estado: 'RECHAZADA',
        comentario: comentario.trim()
      });
      setTareaRechazo(null);
      Alert.alert('Tarea rechazada', 'Se notificÃ³ el motivo del rechazo.');
      cargar();
    } catch (error) {
      Alert.alert('Error', mensajeError(error));
    }
  };

  if (!idFamilia) {
    return (
      <View style={estilos.centro}>
        <Text style={estilos.vacio}>Primero debes tener una familia registrada.</Text>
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
          <Text style={estilos.titulo}>Tareas por revisar</Text>
        }
        ListEmptyComponent={
          !cargando && (
            <Text style={estilos.vacio}>
              No hay tareas pendientes de revision.
            </Text>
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
            <Text style={estilos.evidencia}>
              Evidencia: {item.evidencia || 'No proporcionada'}
            </Text>

            <View style={estilos.fila}>
              <View style={estilos.boton}>
                <Boton titulo="Aprobar" onPress={() => aprobar(item)} />
              </View>
              <View style={estilos.boton}>
                <Boton
                  titulo="Rechazar"
                  variante="peligro"
                  onPress={() => abrirRechazo(item)}
                />
              </View>
            </View>
          </Tarjeta>
        )}
      />

      <Modal
        visible={!!tareaRechazo}
        transparent
        animationType="slide"
        onRequestClose={() => setTareaRechazo(null)}
      >
        <View style={estilos.fondoModal}>
          <View style={estilos.modal}>
            <Text style={estilos.titulo}>Motivo del rechazo</Text>
            <Text style={estilos.descripcion}>
              Explica que debe corregir el hijo.
            </Text>
            <TextInput
              style={estilos.campo}
              value={comentario}
              onChangeText={setComentario}
              placeholder="Escribe el motivo..."
              multiline
            />
            <Boton titulo="Confirmar rechazo" onPress={rechazar} />
            <Boton
              titulo="Cancelar"
              variante="secundario"
              onPress={() => setTareaRechazo(null)}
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
  evidencia: { color: COLORES.primario, marginTop: 8 },
  vacio: { textAlign: 'center', color: COLORES.suave, marginTop: 30 },
  fila: { flexDirection: 'row', marginTop: 14 },
  boton: { flex: 1, marginRight: 8 },
  fondoModal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: 20
  },
  modal: { backgroundColor: COLORES.fondo, borderRadius: 18, padding: 20 },
  campo: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 10,
    padding: 12,
    minHeight: 90,
    textAlignVertical: 'top',
    marginVertical: 14
  }
});
