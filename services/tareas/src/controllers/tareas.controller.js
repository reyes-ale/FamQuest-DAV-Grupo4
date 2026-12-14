
const pool = require('../db');

// Convierte los nombres de las columnas a los nombres de la API.
function formatearTarea(tarea) {
    return {
        idTarea: tarea.id_tarea,
        idHijo: tarea.id_hijo,
        idPadre: tarea.id_padre,
        titulo: tarea.titulo,
        descripcion: tarea.descripcion,
        fechaLimite: tarea.fecha_limite,
        puntos: tarea.puntos,
        tipo: tarea.tipo,
        estado: tarea.estado,
        evidencia: tarea.evidencia,
        comentario: tarea.comentario
    };
}

// Validaciones básicas para crear o editar tareas.
function validarTarea(datos, requierePadre = false) {
    const { titulo, puntos, tipo, idPadre } = datos;

    if (!titulo || typeof titulo !== 'string' || !titulo.trim()) {
        return 'El título es obligatorio';
    }

    if (titulo.length > 150) {
        return 'El título no puede superar 150 caracteres';
    }

    if (!Number.isInteger(Number(puntos)) || Number(puntos) < 0) {
        return 'Los puntos deben ser un número entero igual o mayor a cero';
    }

    if (!['HOGAR', 'EDUCATIVA'].includes(tipo)) {
        return 'El tipo debe ser HOGAR o EDUCATIVA';
    }

    if (
        requierePadre &&
        (!Number.isInteger(Number(idPadre)) || Number(idPadre) <= 0)
    ) {
        return 'idPadre es obligatorio y debe ser un número entero positivo';
    }

    return null;
}

// POST /hijos/:idHijo/tareas
const crearTarea = async (req, res, next) => {
    try {
        const idHijo = Number(req.params.idHijo);
        const datos = req.body;

        if (!Number.isInteger(idHijo) || idHijo <= 0) {
            return res.status(400).json({ mensaje: 'idHijo inválido' });
        }

        const errorValidacion = validarTarea(datos, true);

        if (errorValidacion) {
            return res.status(400).json({ mensaje: errorValidacion });
        }

        const resultado = await pool.query(
            `INSERT INTO tareas
            (id_hijo, id_padre, titulo, descripcion, fecha_limite, puntos, tipo, estado)
            VALUES ($1, $2, $3, $4, $5, $6, $7, 'PENDIENTE')
            RETURNING *`,
            [
                idHijo,
                Number(datos.idPadre),
                datos.titulo.trim(),
                datos.descripcion || null,
                datos.fechaLimite || null,
                Number(datos.puntos),
                datos.tipo
            ]
        );

        return res.status(201).json(formatearTarea(resultado.rows[0]));
    } catch (error) {
        next(error);
    }
};

// GET /hijos/:idHijo/tareas
const listarTareas = async (req, res, next) => {
    try {
        const idHijo = Number(req.params.idHijo);
        const { estado } = req.query;

        if (!Number.isInteger(idHijo) || idHijo <= 0) {
            return res.status(400).json({ mensaje: 'idHijo inválido' });
        }

        const estadosValidos = [
            'PENDIENTE',
            'EN_REVISION',
            'APROBADA',
            'RECHAZADA',
            'VENCIDA'
        ];

        if (estado && !estadosValidos.includes(estado)) {
            return res.status(400).json({ mensaje: 'Estado inválido' });
        }

        const resultado = await pool.query(
            `SELECT * FROM tareas
             WHERE id_hijo = $1
             AND ($2::VARCHAR IS NULL OR estado = $2)
             ORDER BY id_tarea DESC`,
            [idHijo, estado || null]
        );

        return res.status(200).json(
            resultado.rows.map(formatearTarea)
        );
    } catch (error) {
        next(error);
    }
};

// GET /tareas/:idTarea
const obtenerTarea = async (req, res, next) => {
    try {
        const idTarea = Number(req.params.idTarea);

        if (!Number.isInteger(idTarea) || idTarea <= 0) {
            return res.status(400).json({ mensaje: 'idTarea inválido' });
        }

        const resultado = await pool.query(
            'SELECT * FROM tareas WHERE id_tarea = $1',
            [idTarea]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensaje: 'Tarea no encontrada' });
        }

        return res.status(200).json(formatearTarea(resultado.rows[0]));
    } catch (error) {
        next(error);
    }
};

// PUT /tareas/:idTarea
const actualizarTarea = async (req, res, next) => {
    try {
        const idTarea = Number(req.params.idTarea);
        const datos = req.body;

        if (!Number.isInteger(idTarea) || idTarea <= 0) {
            return res.status(400).json({ mensaje: 'idTarea inválido' });
        }

        const errorValidacion = validarTarea(datos);

        if (errorValidacion) {
            return res.status(400).json({ mensaje: errorValidacion });
        }

        const resultado = await pool.query(
            `UPDATE tareas
             SET titulo = $1,
                 descripcion = $2,
                 fecha_limite = $3,
                 puntos = $4,
                 tipo = $5
             WHERE id_tarea = $6
             RETURNING *`,
            [
                datos.titulo.trim(),
                datos.descripcion || null,
                datos.fechaLimite || null,
                Number(datos.puntos),
                datos.tipo,
                idTarea
            ]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensaje: 'Tarea no encontrada' });
        }

        return res.status(200).json(formatearTarea(resultado.rows[0]));
    } catch (error) {
        next(error);
    }
};

// DELETE /tareas/:idTarea
const eliminarTarea = async (req, res, next) => {
    try {
        const idTarea = Number(req.params.idTarea);

        if (!Number.isInteger(idTarea) || idTarea <= 0) {
            return res.status(400).json({ mensaje: 'idTarea inválido' });
        }

        const resultado = await pool.query(
            'DELETE FROM tareas WHERE id_tarea = $1 RETURNING id_tarea',
            [idTarea]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensaje: 'Tarea no encontrada' });
        }

        return res.status(204).send();
    } catch (error) {
        next(error);
    }
};

// PATCH /tareas/:idTarea
const cambiarEstadoTarea = async (req, res, next) => {
    const idTarea = Number(req.params.idTarea);
    const { estado, evidencia, comentario } = req.body;

    if (!Number.isInteger(idTarea) || idTarea <= 0) {
        return res.status(400).json({ mensaje: 'idTarea inválido' });
    }

    const estadosValidos = ['EN_REVISION', 'APROBADA', 'RECHAZADA'];

    if (!estadosValidos.includes(estado)) {
        return res.status(400).json({ mensaje: 'Estado inválido' });
    }

    if (
        estado === 'EN_REVISION' &&
        (typeof evidencia !== 'string' || !evidencia.trim())
    ) {
        return res.status(400).json({
            mensaje: 'La evidencia es obligatoria para enviar a revisión'
        });
    }

    if (
        estado === 'RECHAZADA' &&
        (typeof comentario !== 'string' || !comentario.trim())
    ) {
        return res.status(400).json({
            mensaje: 'El comentario es obligatorio para rechazar la tarea'
        });
    }

    let client;

    try {
        client = await pool.connect();
        await client.query('BEGIN');

        // Buscar y bloquear la tarea mientras se procesa.
        const resultado = await client.query(
            'SELECT * FROM tareas WHERE id_tarea = $1 FOR UPDATE',
            [idTarea]
        );

        if (resultado.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ mensaje: 'Tarea no encontrada' });
        }

        const tarea = resultado.rows[0];

        // cambio de estado PERMITIDO
       if (
                estado === 'EN_REVISION' &&
                !['PENDIENTE', 'RECHAZADA'].includes(tarea.estado)
            ) {
            await client.query('ROLLBACK');
            return res.status(400).json({
                mensaje: 'Solo se pueden enviar a revisión tareas pendientes o rechazadas'
            });
        }

        if (
            ['APROBADA', 'RECHAZADA'].includes(estado) &&
            tarea.estado !== 'EN_REVISION'
        ) {
            await client.query('ROLLBACK');
            return res.status(400).json({
                mensaje: 'La tarea debe estar en revisión para aprobarla o rechazarla'
            });
        }

        // Si se aprueba, acreditar los puntos en el servicio Usuarios.
        if (estado === 'APROBADA') {
            const usuariosUrl =
                process.env.USUARIOS_URL ||
                'http://localhost:3001/famquest/v1';

            const respuesta = await fetch(
                `${usuariosUrl}/hijos/${tarea.id_hijo}/puntos`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        delta: Number(tarea.puntos)
                    })
                }
            );

            if (!respuesta.ok) {
                const detalle = await respuesta.text();
                throw new Error(
                    `No se pudieron acreditar los puntos en Usuarios: ${detalle}`
                );
            }
        }

        // Actualizar usando consultas separadas para evitar
        // conflictos de tipos en los parámetros de PostgreSQL.
        let actualizacion;

        if (estado === 'EN_REVISION') {
            actualizacion = await client.query(
                `UPDATE tareas
                SET estado = $1,
                    evidencia = $2,
                    comentario = NULL
                WHERE id_tarea = $3
                RETURNING *`,
                [estado, evidencia.trim(), idTarea]
            );
        } else if (estado === 'RECHAZADA') {
            actualizacion = await client.query(
                `UPDATE tareas
                 SET estado = $1,
                     comentario = $2
                 WHERE id_tarea = $3
                 RETURNING *`,
                [estado, comentario.trim(), idTarea]
            );
        } else {
            actualizacion = await client.query(
                `UPDATE tareas
                 SET estado = $1,
                     comentario = NULL
                 WHERE id_tarea = $2
                 RETURNING *`,
                [estado, idTarea]
            );
        }

        await client.query('COMMIT');

        return res.status(200).json(
            formatearTarea(actualizacion.rows[0])
        );
    } catch (error) {
        if (client) {
            await client.query('ROLLBACK').catch(() => {});
        }
        next(error);
    } finally {
        if (client) {
            client.release();
        }
    }
};

module.exports = {
    crearTarea,
    listarTareas,
    obtenerTarea,
    actualizarTarea,
    eliminarTarea,
    cambiarEstadoTarea
};
