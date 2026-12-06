const pool = require('../db');
const { ErrorHttp, asyncHandler } = require('../middlewares/errores');
const usuarios = require('../clientes/usuarios.client');

const aMinijuego = (m) => ({
  idMinijuego: m.id_minijuego,
  nombre: m.nombre,
  categoria: m.categoria,
  edadMinima: m.edad_minima,
  edadMaxima: m.edad_maxima,
  puntosBonus: m.puntos_bonus
});

const aPartida = (p) => ({
  idPartida: p.id_partida,
  idMinijuego: p.id_minijuego,
  idHijo: p.id_hijo,
  fecha: p.fecha,
  puntaje: p.puntaje,
  bonificacion: p.bonificacion
});

// GET /minijuegos?edad=7
exports.listar = asyncHandler(async (req, res) => {
  if (req.query.edad === undefined) {
    const { rows } = await pool.query('SELECT * FROM minijuegos ORDER BY id_minijuego');
    return res.json(rows.map(aMinijuego));
  }
  const edad = Number(req.query.edad);
  if (!Number.isInteger(edad) || edad < 0) throw new ErrorHttp(400, 'Edad inválida');
  const { rows } = await pool.query(
    'SELECT * FROM minijuegos WHERE $1 BETWEEN edad_minima AND edad_maxima ORDER BY id_minijuego',
    [edad]
  );
  res.json(rows.map(aMinijuego));
});

// GET /minijuegos/{idMinijuego}
exports.obtener = asyncHandler(async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM minijuegos WHERE id_minijuego = $1', [
    req.params.idMinijuego
  ]);
  if (!rows.length) throw new ErrorHttp(404, 'Minijuego no encontrado');
  res.json(aMinijuego(rows[0]));
});

// POST /minijuegos/{idMinijuego}/partidas   { idHijo, puntaje }
// Bonificación = puntos_bonus proporcional al puntaje (0 a 100); se suma al hijo en Usuarios
exports.registrarPartida = asyncHandler(async (req, res) => {
  const idHijo = parseInt(req.body.idHijo, 10);
  const { puntaje } = req.body;
  if (!Number.isInteger(idHijo)) throw new ErrorHttp(400, 'idHijo es obligatorio');
  if (!Number.isInteger(puntaje) || puntaje < 0 || puntaje > 100) {
    throw new ErrorHttp(400, 'puntaje debe ser un entero entre 0 y 100');
  }
  const { rows } = await pool.query('SELECT * FROM minijuegos WHERE id_minijuego = $1', [
    req.params.idMinijuego
  ]);
  if (!rows.length) throw new ErrorHttp(404, 'Minijuego no encontrado');

  const bonificacion = Math.round((rows[0].puntos_bonus * puntaje) / 100);
  if (bonificacion > 0) {
    await usuarios.modificarPuntos(idHijo, bonificacion); // 404 si el hijo no existe
  } else {
    await usuarios.obtenerHijo(idHijo); // solo verifica que exista
  }

  const { rows: partida } = await pool.query(
    `INSERT INTO partidas (id_minijuego, id_hijo, puntaje, bonificacion)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [req.params.idMinijuego, idHijo, puntaje, bonificacion]
  );
  res.status(201).json(aPartida(partida[0]));
});

// GET /hijos/{idHijo}/partidas
exports.historial = asyncHandler(async (req, res) => {
  const { rows } = await pool.query(
    'SELECT * FROM partidas WHERE id_hijo = $1 ORDER BY fecha DESC, id_partida DESC',
    [req.params.idHijo]
  );
  res.json(rows.map(aPartida));
});
