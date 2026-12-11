import React, { createContext, useContext, useState } from 'react';
import { iniciarSesion } from '../api/usuarios';

const SesionContext = createContext(null);

// Datos del usuario que inició sesión:
// { idUsuario, nombre, correo, rol, idFamilia, idPadre }
export function SesionProvider({ children }) {
  const [usuario, setUsuario] = useState(null);

  async function login(correo, contrasena) {
    const datos = await iniciarSesion(correo.trim().toLowerCase(), contrasena);
    setUsuario(datos);
    return datos;
  }

  function logout() {
    setUsuario(null);
  }

  // Se usa cuando el padre crea su familia después de registrarse
  function asignarFamilia(idFamilia) {
    setUsuario((actual) => ({ ...actual, idFamilia }));
  }

  // Se usa cuando el padre edita su perfil
  function actualizarDatos(datos) {
    setUsuario((actual) => ({ ...actual, ...datos }));
  }

  return (
    <SesionContext.Provider
      value={{
        usuario,
        idUsuario: usuario?.idUsuario ?? null,
        rol: usuario?.rol ?? null,
        idFamilia: usuario?.idFamilia ?? null,
        idPadre: usuario?.idPadre ?? null,
        autenticado: usuario !== null,
        login,
        logout,
        asignarFamilia,
        actualizarDatos
      }}
    >
      {children}
    </SesionContext.Provider>
  );
}

// Hook para leer la sesión desde cualquier pantalla
export function useSesion() {
  const context = useContext(SesionContext);
  if (!context) {
    throw new Error('useSesion debe utilizarse dentro de un SesionProvider');
  }
  return context;
}
