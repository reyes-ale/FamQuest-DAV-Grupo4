import Pendiente from '../components/Pendiente';
import RecompensasScreen from '../screens/padre/RecompensasScreen';
import TiendaScreen from '../screens/hijo/TiendaScreen';

export const pantallasPadre = {
  Familia: Pendiente, // screens/padre/FamiliaScreen.js
  Hijos: Pendiente, // screens/padre/HijosScreen.js
  Asignar: Pendiente, // screens/padre/AsignarTareaScreen.js
  Revisar: Pendiente, // screens/padre/RevisarTareasScreen.js
  Recompensas: RecompensasScreen // 
};

export const pantallasHijo = {
  Tareas: Pendiente, // screens/hijo/MisTareasScreen.js
  Tienda: TiendaScreen // 
};
