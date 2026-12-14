import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, Alert, Platform, StyleSheet, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Boton, { COLORES } from '../../components/Boton';
import Tarjeta from '../../components/Tarjeta';
import { useSesion } from '../../context/SesionContext';
import {
  listarRecompensas, canjearRecompensa, historialCanjes, puntosDelHijo, mensajeError
} from '../../api/recompensas';

export default function TiendaScreen() {
  const { idUsuario: idHijo, idPadre } = useSesion();
  const [recompensas, setRecompensas] = useState([]);
  const [canjes, setCanjes] = useState([]);
  const [puntos, setPuntos] = useState(null);
  const [cargando, setCargando] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      setRecompensas(await listarRecompensas(idPadre, true));
      setCanjes(await historialCanjes(idHijo));
    } catch (e) {
      Alert.alert('Error', mensajeError(e));
    }
    try { setPuntos(await puntosDelHijo(idHijo)); } catch { setPuntos(null); }
    setCargando(false);
  }, [idHijo, idPadre]);

  useFocusEffect(useCallback(() => { cargar(); }, [cargar]));


const procesarCanje = async (r) => {
  try {
    await canjearRecompensa(idHijo, r.idRecompensa);

    if (Platform.OS === 'web') {
      window.alert('¡Listo! Tu recompensa quedó pendiente de entrega.');
    } else {
      Alert.alert('¡Listo!', 'Tu recompensa quedó pendiente de entrega.');
    }

    await cargar();
  } catch (e) {
    const sinPuntos = e.response?.status === 409;
    const titulo = sinPuntos ? 'No te alcanzan los puntos' : 'Error';
    const mensaje = sinPuntos
      ? 'Completa más tareas para ganar puntos.'
      : mensajeError(e);

    if (Platform.OS === 'web') {
      window.alert(`${titulo}\n${mensaje}`);
    } else {
      Alert.alert(titulo, mensaje);
    }

    await cargar();
  }
};

const canjear = (r) => {
  const mensaje = `¿Canjear "${r.nombre}" por ${r.costoPuntos} puntos?`;

  if (Platform.OS === 'web') {
    if (window.confirm(mensaje)) {
      procesarCanje(r);
    }
    return;
  }

  Alert.alert('Canjear', mensaje, [
    { text: 'Cancelar', style: 'cancel' },
    {
      text: 'Canjear',
      onPress: () => procesarCanje(r)
    }
  ]);
};


  const alcanza = (r) => puntos === null || puntos >= r.costoPuntos;

  return (
    <View style={estilos.pantalla}>
      <FlatList
        data={recompensas}
        keyExtractor={(r) => String(r.idRecompensa)}
        refreshControl={<RefreshControl refreshing={cargando} onRefresh={cargar} />}
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={
          <View style={estilos.puntos}>
            <Text style={estilos.puntosLabel}>Tus puntos</Text>
            <Text style={estilos.puntosValor}>{puntos === null ? '—' : puntos}</Text>
          </View>
        }
        ListEmptyComponent={!cargando && <Text style={estilos.vacio}>No hay recompensas disponibles.</Text>}
        renderItem={({ item: r }) => (
          <Tarjeta>
            <Text style={estilos.nombre}>{r.nombre}</Text>
            {!!r.descripcion && <Text style={estilos.desc}>{r.descripcion}</Text>}
            <Text style={estilos.costo}>{r.costoPuntos} puntos</Text>
            <Boton titulo={alcanza(r) ? 'Canjear' : 'Puntos insuficientes'} deshabilitado={!alcanza(r)}
              onPress={() => canjear(r)} style={{ marginTop: 10 }} />
          </Tarjeta>
        )}
        ListFooterComponent={
          canjes.length > 0 && (
            <View style={{ marginTop: 8 }}>
              <Text style={estilos.seccion}>Mis canjes</Text>
              {canjes.map((c) => (
                <Tarjeta key={c.idCanje}>
                  <Text style={estilos.nombre}>{c.recompensa.nombre}</Text>
                  <Text style={estilos.desc}>{c.puntosGastados} puntos</Text>
                  <Text style={[estilos.estado, { color: c.estado === 'ENTREGADO' ? COLORES.ok : COLORES.suave }]}>
                    {c.estado === 'ENTREGADO' ? 'Entregado' : 'Pendiente de entrega'}
                  </Text>
                </Tarjeta>
              ))}
            </View>
          )
        }
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: COLORES.fondo },
  puntos: { backgroundColor: COLORES.primario, borderRadius: 16, padding: 16, marginBottom: 16, alignItems: 'center' },
  puntosLabel: { color: '#E9E4FF' },
  puntosValor: { color: '#fff', fontSize: 36, fontWeight: '800' },
  nombre: { fontSize: 17, fontWeight: '700', color: COLORES.texto },
  desc: { color: COLORES.suave, marginTop: 2, fontSize: 13 },
  costo: { color: COLORES.primario, fontWeight: '700', marginTop: 6 },
  estado: { marginTop: 6, fontWeight: '600' },
  seccion: { fontSize: 18, fontWeight: '800', color: COLORES.texto, marginBottom: 8 },
  vacio: { textAlign: 'center', color: COLORES.suave, marginTop: 32 }
});
