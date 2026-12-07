import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registrarPadre } from "../../api/usuarios";

export default function RegistroScreen() {
  const navigate = useNavigate();

  const [formulario, setFormulario] = useState({
    nombre: "",
    correo: "",
    contrasena: "",
    telefono: "",
  });

  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;

    setFormulario((actual) => ({
      ...actual,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setCargando(true);

    try {
      await registrarPadre(formulario);

      alert("¡Registro exitoso! Ahora puedes iniciar sesión.");
      navigate("/login");
    } catch (err) {
      setError(err.message || "No se pudo completar el registro.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <main>
      <h1>Crear cuenta de padre</h1>
      <p>Regístrate para comenzar a utilizar FamQuest.</p>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="nombre">Nombre completo</label>
          <input
            id="nombre"
            name="nombre"
            type="text"
            value={formulario.nombre}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label htmlFor="correo">Correo electrónico</label>
          <input
            id="correo"
            name="correo"
            type="email"
            value={formulario.correo}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label htmlFor="contrasena">Contraseña</label>
          <input
            id="contrasena"
            name="contrasena"
            type="password"
            value={formulario.contrasena}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label htmlFor="telefono">Teléfono</label>
          <input
            id="telefono"
            name="telefono"
            type="tel"
            value={formulario.telefono}
            onChange={handleChange}
            required
          />
        </div>

        {error && <p role="alert">{error}</p>}

        <button type="submit" disabled={cargando}>
          {cargando ? "Registrando..." : "Crear cuenta"}
        </button>
      </form>

      <p>
        ¿Ya tienes cuenta?{" "}
        <button type="button" onClick={() => navigate("/login")}>
          Iniciar sesión
        </button>
      </p>
    </main>
  );
}
