import Pendiente from '../components/Pendiente';
import FamiliaScreen from '../screens/padre/FamiliaScreen';
import HijosScreen from '../screens/padre/HijosScreen';
import RecompensasScreen from '../screens/padre/RecompensasScreen';
import TiendaScreen from '../screens/hijo/TiendaScreen';

export const pantallasPadre = {
  Familia: FamiliaScreen,
  Hijos: HijosScreen,
  Asignar: Pendiente, // screens/padre/AsignarTareaScreen.js (servicio Tareas)
  Revisar: Pendiente, // screens/padre/RevisarTareasScreen.js (servicio Tareas)
  Recompensas: RecompensasScreen
};

export const pantallasHijo = {
  Tareas: Pendiente, // screens/hijo/MisTareasScreen.js (servicio Tareas)
  Tienda: TiendaScreen
};
