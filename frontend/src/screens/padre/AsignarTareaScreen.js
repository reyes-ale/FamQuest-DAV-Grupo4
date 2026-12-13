
import React, { useCallback, useState } from 'react';
import {
  View, Text, TextInput, ScrollView, Alert,
  StyleSheet, TouchableOpacity
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Boton, { COLORES } from '../../components/Boton';
import Tarjeta from '../../components/Tarjeta';
import { useSesion } from '../../context/SesionContext';
import { listarHijos, mensajeError } from '../../api/usuarios';
import { crearTarea } from '../../api/tareas';

export default function AsignarTareaScreen() {
  const { idFamilia, idPadre } = useSesion();

  const [hijos, setHijos] = useState([]);
  const [hijoSeleccionado, setHijoSeleccionado] = useState(null);
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [puntos, setPuntos] = useState('');
  const [tipo, setTipo] = useState('HOGAR');
  const [fechaLimite, setFechaLimite] = useState('');
  const [cargando, setCargando] = useState(false);

  const cargarHijos = useCallback(async () => {
    if (!idFamilia) return;
    try {
      const datos = await listarHijos(idFamilia);
      setHijos(datos);
    } catch (error) {
      Alert.alert('Error', mensajeError(error));
    }
  }, [idFamilia]);

  useFocusEffect(useCallback(() => {
    cargarHijos();
  }, [cargarHijos]));

  const guardar = async () => {
    if (!hijoSeleccionado) {
      return Alert.alert('Selecciona un hijo');
    }
    if (!titulo.trim() || !puntos.trim()) {
      return Alert.alert('Completa el título y los puntos');
    }

    const cantidad = Number(puntos);
    if (!Number.isInteger(cantidad) || cantidad < 0) {
      return Alert.alert('Puntos inválidos', 'Escribe un número entero igual o mayor que cero.');
    }

    if (fechaLimite && !/^\d{4}-\d{2}-\d{2}$/.test(fechaLimite)) {
      return Alert.alert('Fecha inválida', 'Usa el formato AAAA-MM-DD.');
    }

    setCargando(true);
    try {
      await crearTarea(hijoSeleccionado, {
        idPadre,
        titulo: titulo.trim(),
        descripcion: descripcion.trim(),
        puntos: cantidad,
        tipo,
        ...(fechaLimite ? { fechaLimite } : {})
      });

      Alert.alert('¡Listo!', 'La tarea fue asignada correctamente.');
      setTitulo('');
      setDescripcion('');
      setPuntos('');
      setFechaLimite('');
      setTipo('HOGAR');
      setHijoSeleccionado(null);
    } catch (error) {
      Alert.alert('No se pudo asignar', mensajeError(error));
    } finally {
      setCargando(false);
    }
  };

  if (!idFamilia || !idPadre) {
    return (
      <View style={estilos.centro}>
        <Text>No se encontró la información de tu familia o padre.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={estilos.pantalla} contentContainerStyle={estilos.contenido}>
      <Text style={estilos.titulo}>Asignar una tarea</Text>
      <Text style={estilos.subtitulo}>Selecciona al hijo que realizará la tarea.</Text>

      {hijos.map((hijo) => (
        <TouchableOpacity
          key={hijo.idUsuario}
          onPress={() => setHijoSeleccionado(hijo.idUsuario)}
        >
          <Tarjeta>
            <Text style={[
              estilos.nombre,
              hijoSeleccionado === hijo.idUsuario && estilos.seleccionado
            ]}>
              {hijoSeleccionado === hijo.idUsuario ? '✓ ' : ''}
              {hijo.nombre}
            </Text>
          </Tarjeta>
        </TouchableOpacity>
      ))}

      <Text style={estilos.etiqueta}>Título de la tarea</Text>
      <TextInput
        style={estilos.campo}
        value={titulo}
        onChangeText={setTitulo}
        placeholder="Ej. Ordenar mi habitación"
      />

      <Text style={estilos.etiqueta}>Descripción</Text>
      <TextInput
        style={[estilos.campo, estilos.multilinea]}
        value={descripcion}
        onChangeText={setDescripcion}
        placeholder="Describe qué debe hacer"
        multiline
      />

      <Text style={estilos.etiqueta}>Puntos de recompensa</Text>
      <TextInput
        style={estilos.campo}
        value={puntos}
        onChangeText={setPuntos}
        placeholder="Ej. 20"
        keyboardType="numeric"
      />

      <Text style={estilos.etiqueta}>Tipo de tarea</Text>
      <View style={estilos.fila}>
        {['HOGAR', 'EDUCATIVA'].map((opcion) => (
          <TouchableOpacity
            key={opcion}
            style={[estilos.tipo, tipo === opcion && estilos.tipoActivo]}
            onPress={() => setTipo(opcion)}
          >
            <Text style={tipo === opcion ? estilos.textoActivo : estilos.textoTipo}>
              {opcion === 'HOGAR' ? 'Hogar' : 'Educativa'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={estilos.etiqueta}>Fecha límite (opcional)</Text>
      <TextInput
        style={estilos.campo}
        value={fechaLimite}
        onChangeText={setFechaLimite}
        placeholder="AAAA-MM-DD"
      />

      <Boton
        titulo={cargando ? 'Guardando...' : 'Asignar tarea'}
        onPress={guardar}
        disabled={cargando}
        style={{ marginTop: 20, marginBottom: 30 }}
      />
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: COLORES.fondo },
  contenido: { padding: 16 },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  titulo: { fontSize: 22, fontWeight: '800', color: COLORES.texto, marginBottom: 6 },
  subtitulo: { color: COLORES.suave, marginBottom: 16 },
  nombre: { fontSize: 16, fontWeight: '700', color: COLORES.texto },
  seleccionado: { color: COLORES.primario },
  etiqueta: { fontWeight: '700', color: COLORES.texto, marginTop: 14, marginBottom: 6 },
  campo: {
    backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DDD',
    borderRadius: 10, padding: 12, color: COLORES.texto
  },
  multilinea: { minHeight: 80, textAlignVertical: 'top' },
  fila: { flexDirection: 'row', gap: 10 },
  tipo: {
    flex: 1, padding: 12, borderRadius: 10,
    backgroundColor: '#FFFFFF', alignItems: 'center'
  },
  tipoActivo: { backgroundColor: COLORES.primario },
  textoTipo: { color: COLORES.texto, fontWeight: '600' },
  textoActivo: { color: '#FFFFFF', fontWeight: '700' }
});
