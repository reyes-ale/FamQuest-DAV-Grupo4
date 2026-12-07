import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { obtenerHijos } from '../../api/usuarios';
import { useSesion } from '../../context/SesionContext';

function HijosScreen() {
  const [hijos, setHijos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const { idUsuario } = useSesion();

  useEffect(() => {
    const cargarHijos = async () => {
      try {
        setCargando(true);
        const respuesta = await obtenerHijos(idUsuario);
        setHijos(Array.isArray(respuesta) ? respuesta : respuesta.hijos || []);
      } catch (err) {
        setError('No se pudieron cargar los hijos.');
        console.error(err);
      } finally {
        setCargando(false);
      }
    };

    if (idUsuario) cargarHijos();
  }, [idUsuario]);

  if (cargando) return <p>Cargando hijos...</p>;

  return (
    <main>
      <h1>Mis hijos</h1>

      <button onClick={() => navigate('/familia')}>
        Volver a mi familia
      </button>

      {error && <p>{error}</p>}

      {!error && hijos.length === 0 && (
        <p>Aún no tienes hijos registrados.</p>
      )}

      <section>
        {hijos.map((hijo) => (
          <article key={hijo.id_hijo}>
            <h2>{hijo.nombre}</h2>
            <p>Edad: {hijo.edad ?? 'No especificada'}</p>
            <p>Puntos: {hijo.puntos ?? 0}</p>
          </article>
        ))}
      </section>
    </main>
  );
}

export default HijosScreen;
