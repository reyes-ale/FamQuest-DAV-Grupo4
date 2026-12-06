const pool = require('../db');
const { ErrorHttp, asyncHandler } = require('../middlewares/errores');

// fila SQL -> objeto del Swagger
const aRecompensa = (r) => ({
  idRecompensa: r.id_recompensa,
  idPadre: r.id_padre,
  nombre: r.nombre,
  descripcion: r.descripcion,
  costoPuntos: r.costo_puntos,
  disponible: r.disponible
});

const validar = ({ nombre, costoPuntos }) => {
  if (!nombre || typeof nombre !== 'string' || !nombre.trim()) {
    throw new ErrorHttp(400, 'El nombre es obligatorio');
  }
  if (!Number.isInteger(costoPuntos) || costoPuntos <= 0) {
    throw new ErrorHttp(400, 'costoPuntos debe ser un entero mayor que 0');
  }
};

// POST /padres/{idPadre}/recompensas
exports.crear = asyncHandler(async (req, res) => {
  const idPadre = parseInt(req.params.idPadre, 10);
  if (!Number.isInteger(idPadre)) throw new ErrorHttp(400, 'idPadre inválido');
  validar(req.body);
  const { nombre, descripcion = null, costoPuntos } = req.body;
  const { rows } = await pool.query(
    `INSERT INTO recompensas (id_padre, nombre, descripcion, costo_puntos, disponible)
     VALUES ($1, $2, $3, $4, TRUE) RETURNING *`,
    [idPadre, nombre.trim(), descripcion, costoPuntos]
  );
  res.status(201).json(aRecompensa(rows[0]));
});

// GET /padres/{idPadre}/recompensas?disponible=true
exports.listarPorPadre = asyncHandler(async (req, res) => {
  const idPadre = parseInt(req.params.idPadre, 10);
  if (!Number.isInteger(idPadre)) throw new ErrorHttp(400, 'idPadre inválido');
  const params = [idPadre];
  let filtro = '';
  if (req.query.disponible !== undefined) {
    params.push(req.query.disponible === 'true');
    filtro = ' AND disponible = $2';
  }
  const { rows } = await pool.query(
    `SELECT * FROM recompensas WHERE id_padre = $1${filtro} ORDER BY id_recompensa`,
    params
  );
  res.json(rows.map(aRecompensa));
});

// GET /recompensas/{idRecompensa}
exports.obtener = asyncHandler(async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM recompensas WHERE id_recompensa = $1', [
    req.params.idRecompensa
  ]);
  if (!rows.length) throw new ErrorHttp(404, 'Recompensa no encontrada');
  res.json(aRecompensa(rows[0]));
});

// PUT /recompensas/{idRecompensa}
exports.editar = asyncHandler(async (req, res) => {
  validar(req.body);
  const { nombre, descripcion = null, costoPuntos, disponible } = req.body;
  const { rows } = await pool.query(
    `UPDATE recompensas
        SET nombre = $1, descripcion = $2, costo_puntos = $3,
            disponible = COALESCE($4, disponible)
      WHERE id_recompensa = $5 RETURNING *`,
    [nombre.trim(), descripcion, costoPuntos, typeof disponible === 'boolean' ? disponible : null,
      req.params.idRecompensa]
  );
  if (!rows.length) throw new ErrorHttp(404, 'Recompensa no encontrada');
  res.json(aRecompensa(rows[0]));
});

// PATCH /recompensas/{idRecompensa}  { disponible }
exports.cambiarDisponibilidad = asyncHandler(async (req, res) => {
  const { disponible } = req.body;
  if (typeof disponible !== 'boolean') throw new ErrorHttp(400, 'disponible debe ser true o false');
  const { rows } = await pool.query(
    'UPDATE recompensas SET disponible = $1 WHERE id_recompensa = $2 RETURNING *',
    [disponible, req.params.idRecompensa]
  );
  if (!rows.length) throw new ErrorHttp(404, 'Recompensa no encontrada');
  res.json(aRecompensa(rows[0]));
});

// DELETE /recompensas/{idRecompensa}
exports.eliminar = asyncHandler(async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM recompensas WHERE id_recompensa = $1', [
    req.params.idRecompensa
  ]);
  if (!rowCount) throw new ErrorHttp(404, 'Recompensa no encontrada');
  res.status(204).send();
});

exports.aRecompensa = aRecompensa;
