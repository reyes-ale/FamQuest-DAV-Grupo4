
import { createContext, useContext, useState } from "react";
import { iniciarSesion } from "../api/usuarios";

const SesionContext = createContext(null);

export function SesionProvider({ children }) {
  const [sesion, setSesion] = useState({
    idUsuario: null,
    rol: null,
  });

  // Inicio de sesion y guardar los datos del usuario
  async function login(correo, contrasena) {
    const usuario = await iniciarSesion(correo, contrasena);

    setSesion({
      idUsuario: usuario.idUsuario,
      rol: usuario.rol,
    });

    return usuario;
  }

  // Cerrar sesión
  function logout() {
    setSesion({
      idUsuario: null,
      rol: null,
    });
  }

  return (
    <SesionContext.Provider
      value={{
        idUsuario: sesion.idUsuario,
        rol: sesion.rol,
        login,
        logout,
        autenticado: sesion.idUsuario !== null,
      }}
    >
      {children}
    </SesionContext.Provider>
  );
}

// Hook de sesion para cualquier pantalla
export function useSesion() {
  const context = useContext(SesionContext);

  if (!context) {
    throw new Error(
      "useSesion debe utilizarse dentro de un SesionProvider"
    );
  }

  return context;
}
