const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3001/famquest/v1";

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.mensaje ||
      data?.message ||
      `Error ${response.status}: ${response.statusText}`
    );
  }

  return data;
}

// SESIONES

export function iniciarSesion(correo, contrasena) {
  return request("/sesiones", {
    method: "POST",
    body: JSON.stringify({ correo, contrasena }),
  });
}

// PADRES

export function registrarPadre(padre) {
  return request("/padres", {
    method: "POST",
    body: JSON.stringify(padre),
  });
}

export function obtenerPadre(idPadre) {
  return request(`/padres/${idPadre}`);
}

export function actualizarPadre(idPadre, padre) {
  return request(`/padres/${idPadre}`, {
    method: "PUT",
    body: JSON.stringify(padre),
  });
}

// FAMILIAS

export function crearFamilia(familia) {
  return request("/familias", {
    method: "POST",
    body: JSON.stringify(familia),
  });
}

export function obtenerFamilia(idFamilia) {
  return request(`/familias/${idFamilia}`);
}

export function agregarMiembro(idFamilia, idUsuario) {
  return request(`/familias/${idFamilia}/miembros`, {
    method: "POST",
    body: JSON.stringify({ idUsuario }),
  });
}

export function eliminarMiembro(idFamilia, idUsuario) {
  return request(`/familias/${idFamilia}/miembros/${idUsuario}`, {
    method: "DELETE",
  });
}

// HIJOS

export function crearHijo(idFamilia, hijo) {
  return request(`/familias/${idFamilia}/hijos`, {
    method: "POST",
    body: JSON.stringify(hijo),
  });
}

export function listarHijos(idFamilia) {
  return request(`/familias/${idFamilia}/hijos`);
}

export function obtenerHijo(idHijo) {
  return request(`/hijos/${idHijo}`);
}

export function actualizarHijo(idHijo, hijo) {
  return request(`/hijos/${idHijo}`, {
    method: "PUT",
    body: JSON.stringify(hijo),
  });
}

export function eliminarHijo(idHijo) {
  return request(`/hijos/${idHijo}`, {
    method: "DELETE",
  });
}

// AVATAR

export function obtenerAvatar(idHijo) {
  return request(`/hijos/${idHijo}/avatar`);
}

export function actualizarAvatar(idHijo, avatar) {
  return request(`/hijos/${idHijo}/avatar`, {
    method: "PUT",
    body: JSON.stringify(avatar),
  });
}
