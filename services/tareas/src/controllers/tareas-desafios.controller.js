
const pool = require('../db');

// Dar formato al desafío para responder según la API
const formatearDesafio = (fila) => ({
    idDesafio: fila.id_desafio,
    idTarea: fila.id_tarea,
    idHijo: fila.id_hijo,
    idPadre: fila.id_padre,
    titulo: fila.titulo,
    descripcion: fila.descripcion,
    fechaLimite: fila.fecha_limite,
    puntos: fila.puntos,
    tipo: fila.tipo,
    estado: fila.estado,
    evidencia: fila.evidencia,
    periodicidad: fila.periodicidad,
    puntosBonus: fila.puntos_bonus,
    fechaInicio: fila.fecha_inicio,
    fechaFin: fila.fecha_fin
});

// Crear un desafío
const crearDesafio = async (req, res, next) => {
    const client = await pool.connect();

    try {
        const { idHijo } = req.params;
        const {
            idPadre,
            titulo,
            descripcion,
            fechaLimite,
            puntos,
            tipo,
            periodicidad,
            puntosBonus,
            fechaInicio,
            fechaFin
        } = req.body;

        if (
            !idPadre || !titulo || !tipo || !periodicidad ||
            !fechaInicio || !fechaFin ||
            puntos === undefined
        ) {
            return res.status(400).json({
                mensaje: 'Faltan datos obligatorios para crear el desafío'
            });
        }

        if (!['HOGAR', 'EDUCATIVA'].includes(tipo)) {
            return res.status(400).json({
                mensaje: 'El tipo debe ser HOGAR o EDUCATIVA'
            });
        }

        if (Number(puntos) < 0 || Number(puntosBonus || 0) < 0) {
            return res.status(400).json({
                mensaje: 'Los puntos no pueden ser negativos'
            });
        }

        if (new Date(fechaFin) < new Date(fechaInicio)) {
            return res.status(400).json({
                mensaje: 'La fecha final no puede ser anterior a la inicial'
            });
        }

        await client.query('BEGIN');

        const tarea = await client.query(
            `INSERT INTO tareas
            (id_hijo, id_padre, titulo, descripcion, fecha_limite, puntos, tipo)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *`,
            [
                idHijo,
                idPadre,
                titulo,
                descripcion || null,
                fechaLimite || null,
                Number(puntos),
                tipo
            ]
        );

        const nuevaTarea = tarea.rows[0];

        const desafio = await client.query(
            `INSERT INTO desafios
            (id_tarea, periodicidad, puntos_bonus, fecha_inicio, fecha_fin)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [
                nuevaTarea.id_tarea,
                periodicidad,
                Number(puntosBonus || 0),
                fechaInicio,
                fechaFin
            ]
        );

        await client.query('COMMIT');

        res.status(201).json(
            formatearDesafio({
                ...nuevaTarea,
                ...desafio.rows[0]
            })
        );
    } catch (error) {
        await client.query('ROLLBACK');
        next(error);
    } finally {
        client.release();
    }
};

// Listar desafíos de un hijo
const listarDesafios = async (req, res, next) => {
    try {
        const { idHijo } = req.params;

        const resultado = await pool.query(
            `SELECT t.*, d.id_desafio, d.periodicidad,
                    d.puntos_bonus, d.fecha_inicio, d.fecha_fin
             FROM desafios d
             INNER JOIN tareas t ON t.id_tarea = d.id_tarea
             WHERE t.id_hijo = $1
             ORDER BY d.id_desafio DESC`,
            [idHijo]
        );

        res.json(resultado.rows.map(formatearDesafio));
    } catch (error) {
        next(error);
    }
};

// Consultar un desafío específico
const obtenerDesafio = async (req, res, next) => {
    try {
        const { idDesafio } = req.params;

        const resultado = await pool.query(
            `SELECT t.*, d.id_desafio, d.periodicidad,
                    d.puntos_bonus, d.fecha_inicio, d.fecha_fin
             FROM desafios d
             INNER JOIN tareas t ON t.id_tarea = d.id_tarea
             WHERE d.id_desafio = $1`,
            [idDesafio]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Desafío no encontrado'
            });
        }

        res.json(formatearDesafio(resultado.rows[0]));
    } catch (error) {
        next(error);
    }
};

module.exports = {
    crearDesafio,
    listarDesafios,
    obtenerDesafio
};
