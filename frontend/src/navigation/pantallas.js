
import FamiliaScreen from '../screens/padre/FamiliaScreen';
import HijosScreen from '../screens/padre/HijosScreen';
import AsignarTareaScreen from '../screens/padre/AsignarTareaScreen';
import RevisarTareasScreen from '../screens/padre/RevisarTareasScreen';
import RecompensasScreen from '../screens/padre/RecompensasScreen';
import MisTareasScreen from '../screens/hijo/MisTareasScreen';
import TiendaScreen from '../screens/hijo/TiendaScreen';

export const pantallasPadre = {
  Familia: FamiliaScreen,
  Hijos: HijosScreen,
  Asignar: AsignarTareaScreen,
  Revisar: RevisarTareasScreen,
  Recompensas: RecompensasScreen
};

export const pantallasHijo = {
  Tareas: MisTareasScreen,
  Tienda: TiendaScreen
};
