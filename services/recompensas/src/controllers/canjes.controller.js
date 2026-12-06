const pool = require('../db');
const { ErrorHttp, asyncHandler } = require('../middlewares/errores');
const usuarios = require('../clientes/usuarios.client');
const { aRecompensa } = require('./recompensas.controller');

const SELECT_CANJE = `
  SELECT c.*, r.id_padre, r.nombre, r.descripcion, r.costo_puntos, r.disponible
    FROM canjes c JOIN recompensas r ON r.id_recompensa = c.id_recompensa`;

// fila SQL -> objeto Canje del Swagger (incluye la recompensa)
const aCanje = (c) => ({
  idCanje: c.id_canje,
  idHijo: c.id_hijo,
  fechaCanje: c.fecha_canje,
  puntosGastados: c.puntos_gastados,
  estado: c.estado,
  recompensa: aRecompensa(c)
});

// POST /hijos/{idHijo}/canjes   { idRecompensa }
// Resta los puntos en Usuarios (409 si no alcanzan) y registra el canje
exports.canjear = asyncHandler(async (req, res) => {
  const idHijo = parseInt(req.params.idHijo, 10);
  const idRecompensa = parseInt(req.body.idRecompensa, 10);
  if (!Number.isInteger(idHijo)) throw new ErrorHttp(400, 'idHijo inválido');
  if (!Number.isInteger(idRecompensa)) throw new ErrorHttp(400, 'idRecompensa es obligatorio');

  const { rows } = await pool.query('SELECT * FROM recompensas WHERE id_recompensa = $1', [idRecompensa]);
  if (!rows.length) throw new ErrorHttp(404, 'Recompensa no encontrada');
  const recompensa = rows[0];
  if (!recompensa.disponible) throw new ErrorHttp(400, 'La recompensa no está disponible');

  // 404 si no existe el hijo, 409 si no le alcanzan los puntos
  await usuarios.modificarPuntos(idHijo, -recompensa.costo_puntos);

  try {
    const { rows: nuevo } = await pool.query(
      `INSERT INTO canjes (id_hijo, id_recompensa, puntos_gastados, estado)
       VALUES ($1, $2, $3, 'PENDIENTE_ENTREGA') RETURNING id_canje`,
      [idHijo, idRecompensa, recompensa.costo_puntos]
    );
    const { rows: canje } = await pool.query(`${SELECT_CANJE} WHERE c.id_canje = $1`, [nuevo[0].id_canje]);
    res.status(201).json(aCanje(canje[0]));
  } catch (error) {
    // Si falló guardar el canje, se devuelven los puntos al hijo
    await usuarios.modificarPuntos(idHijo, recompensa.costo_puntos).catch(() => {});
    throw error;
  }
});

// GET /hijos/{idHijo}/canjes?estado=
exports.historial = asyncHandler(async (req, res) => {
  const params = [req.params.idHijo];
  let filtro = '';
  if (req.query.estado) {
    if (!['PENDIENTE_ENTREGA', 'ENTREGADO'].includes(req.query.estado)) {
      throw new ErrorHttp(400, 'estado inválido');
    }
    params.push(req.query.estado);
    filtro = ' AND c.estado = $2';
  }
  const { rows } = await pool.query(
    `${SELECT_CANJE} WHERE c.id_hijo = $1${filtro} ORDER BY c.fecha_canje DESC, c.id_canje DESC`,
    params
  );
  res.json(rows.map(aCanje));
});

// GET /canjes/{idCanje}
exports.obtener = asyncHandler(async (req, res) => {
  const { rows } = await pool.query(`${SELECT_CANJE} WHERE c.id_canje = $1`, [req.params.idCanje]);
  if (!rows.length) throw new ErrorHttp(404, 'Canje no encontrado');
  res.json(aCanje(rows[0]));
});

// PATCH /canjes/{idCanje}   { estado: "ENTREGADO" }
exports.confirmarEntrega = asyncHandler(async (req, res) => {
  if (req.body.estado !== 'ENTREGADO') throw new ErrorHttp(400, 'estado debe ser ENTREGADO');
  const { rows } = await pool.query('SELECT estado FROM canjes WHERE id_canje = $1', [req.params.idCanje]);
  if (!rows.length) throw new ErrorHttp(404, 'Canje no encontrado');
  if (rows[0].estado === 'ENTREGADO') throw new ErrorHttp(409, 'El canje ya fue entregado');
  await pool.query("UPDATE canjes SET estado = 'ENTREGADO' WHERE id_canje = $1", [req.params.idCanje]);
  const { rows: canje } = await pool.query(`${SELECT_CANJE} WHERE c.id_canje = $1`, [req.params.idCanje]);
  res.json(aCanje(canje[0]));
});
