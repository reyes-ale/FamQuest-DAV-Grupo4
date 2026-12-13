
const pool = require('../db');

// Consultar el progreso completo de un hijo
const consultarProgreso = async (req, res, next) => {
    try {
        const idHijo = Number(req.params.idHijo);

        if (!Number.isInteger(idHijo) || idHijo <= 0) {
            return res.status(400).json({
                mensaje: 'El ID del hijo debe ser un número entero positivo'
            });
        }

        // Consultar el perfil del hijo en el microservicio Usuarios
        const usuariosUrl = process.env.USUARIOS_URL;

        if (!usuariosUrl) {
            throw new Error('La variable USUARIOS_URL no está configurada');
        }

        const respuestaHijo = await fetch(
            `${usuariosUrl}/hijos/${idHijo}`
        );

        if (respuestaHijo.status === 404) {
            return res.status(404).json({
                mensaje: 'Hijo no encontrado'
            });
        }

        if (!respuestaHijo.ok) {
            throw new Error('No fue posible consultar el perfil del hijo');
        }

        const hijo = await respuestaHijo.json();

        // Consultar las tareas del hijo
        const resultadoTareas = await pool.query(`
            SELECT
                id_tarea AS "idTarea",
                id_hijo AS "idHijo",
                id_padre AS "idPadre",
                titulo,
                descripcion,
                fecha_limite AS "fechaLimite",
                puntos,
                tipo,
                estado,
                evidencia
            FROM tareas
            WHERE id_hijo = $1
            ORDER BY id_tarea DESC
        `, [idHijo]);

        // Consultar el nivel correspondiente a sus puntos
        const puntosActuales = Number(hijo.puntosActuales) || 0;

        const resultadoNivel = await pool.query(`
            SELECT
                numero,
                nombre,
                puntos_requeridos AS "puntosRequeridos"
            FROM niveles
            WHERE puntos_requeridos <= $1
            ORDER BY puntos_requeridos DESC
            LIMIT 1
        `, [puntosActuales]);

        // Consultar las insignias obtenidas
        const resultadoInsignias = await pool.query(`
            SELECT
                i.id_insignia AS "idInsignia",
                i.nombre,
                i.descripcion,
                i.icono,
                i.criterio,
                io.fecha_obtencion AS "fechaObtencion"
            FROM insignias_obtenidas io
            INNER JOIN insignias i
                ON i.id_insignia = io.id_insignia
            WHERE io.id_hijo = $1
            ORDER BY io.fecha_obtencion DESC
        `, [idHijo]);

        // Organizar las insignias según el esquema Swagger
        const insignias = resultadoInsignias.rows.map(fila => ({
            insignia: {
                idInsignia: fila.idInsignia,
                nombre: fila.nombre,
                descripcion: fila.descripcion,
                icono: fila.icono,
                criterio: fila.criterio
            },
            fechaObtencion: fila.fechaObtencion
        }));

        res.json({
            hijo,
            nivel: resultadoNivel.rows[0] || null,
            tareas: resultadoTareas.rows,
            insignias
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    consultarProgreso
};
