import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSesion } from "../../context/SesionContext";

export default function LoginScreen() {
  const { login } = useSesion();
  const navigate = useNavigate();

  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setCargando(true);

    try {
      const usuario = await login(correo, contrasena);

      if (usuario.rol === "PADRE") {
        navigate("/padre/familia");
      } else if (usuario.rol === "HIJO") {
        navigate("/hijo");
      } else {
        setError("No se reconoce el rol de este usuario.");
      }
    } catch (err) {
      setError(err.message || "No se pudo iniciar sesión.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <main>
      <h1>Iniciar sesión</h1>
      <p>Ingresa tus datos para continuar en FamQuest.</p>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="correo">Correo electrónico</label>
          <input
            id="correo"
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            placeholder="ejemplo@correo.com"
            required
          />
        </div>

        <div>
          <label htmlFor="contrasena">Contraseña</label>
          <input
            id="contrasena"
            type="password"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            placeholder="Ingresa tu contraseña"
            required
          />
        </div>

        {error && <p role="alert">{error}</p>}

        <button type="submit" disabled={cargando}>
          {cargando ? "Ingresando..." : "Iniciar sesión"}
        </button>
      </form>

      <p>
        ¿No tienes cuenta?{" "}
        <button type="button" onClick={() => navigate("/registro")}>
          Registrarse
        </button>
      </p>
    </main>
  );
}
