const pool = require('../db');
const crypto = require('crypto');

// Crear una familia
// Si se envía idPadre, el padre queda agregado como miembro en la misma operación
const crearFamilia = async (req, res) => {
    const { nombre, idPadre } = req.body;

    if (!nombre || !nombre.trim()) {
        return res.status(400).json({
            mensaje: 'El nombre de la familia es obligatorio'
        });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        if (idPadre) {
            const padre = await client.query(
                'SELECT id_usuario FROM padres WHERE id_usuario = $1',
                [idPadre]
            );

            if (padre.rows.length === 0) {
                await client.query('ROLLBACK');
                return res.status(404).json({ mensaje: 'Padre no encontrado' });
            }
        }

        const codigoInvitacion = crypto.randomBytes(5).toString('hex').toUpperCase();

        const resultado = await client.query(
            `INSERT INTO familias (nombre, codigo_invitacion)
             VALUES ($1, $2)
             RETURNING id_familia, nombre, codigo_invitacion`,
            [nombre.trim(), codigoInvitacion]
        );

        if (idPadre) {
            await client.query(
                `INSERT INTO familia_miembros (id_familia, id_usuario)
                 VALUES ($1, $2)`,
                [resultado.rows[0].id_familia, idPadre]
            );
        }

        await client.query('COMMIT');

        return res.status(201).json({
            idFamilia: resultado.rows[0].id_familia,
            nombre: resultado.rows[0].nombre,
            codigoInvitacion: resultado.rows[0].codigo_invitacion
        });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error al crear familia:', error);
        return res.status(500).json({
            mensaje: 'Error al crear la familia'
        });
    } finally {
        client.release();
    }
};

// Consultar una familia
const obtenerFamilia = async (req, res) => {
    try {
        const { idFamilia } = req.params;

        const resultado = await pool.query(
            `SELECT id_familia, nombre, codigo_invitacion
             FROM familias
             WHERE id_familia = $1`,
            [idFamilia]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Familia no encontrada'
            });
        }

        const familia = resultado.rows[0];

        return res.status(200).json({
            idFamilia: familia.id_familia,
            nombre: familia.nombre,
            codigoInvitacion: familia.codigo_invitacion
        });

    } catch (error) {
        console.error('Error al consultar familia:', error);
        return res.status(500).json({
            mensaje: 'Error al consultar la familia'
        });
    }
};

// Agregar un miembro a una familia
const agregarMiembro = async (req, res) => {
    try {
        const { idFamilia } = req.params;
        const { idUsuario } = req.body;

        if (!idUsuario) {
            return res.status(400).json({
                mensaje: 'El id del usuario es obligatorio'
            });
        }

        const resultado = await pool.query(
            `INSERT INTO familia_miembros (id_familia, id_usuario)
             SELECT $1, $2
             WHERE EXISTS (
                 SELECT 1 FROM familias WHERE id_familia = $1
             )
             AND EXISTS (
                 SELECT 1 FROM usuarios WHERE id_usuario = $2
             )
             ON CONFLICT (id_familia, id_usuario) DO NOTHING
             RETURNING id_familia, id_usuario`,
            [idFamilia, idUsuario]
        );

        if (resultado.rows.length === 0) {
            const familia = await pool.query(
                'SELECT 1 FROM familias WHERE id_familia = $1',
                [idFamilia]
            );
            const usuario = await pool.query(
                'SELECT 1 FROM usuarios WHERE id_usuario = $1',
                [idUsuario]
            );

            if (!familia.rows.length || !usuario.rows.length) {
                return res.status(404).json({
                    mensaje: 'Familia o usuario no encontrado'
                });
            }

            return res.status(409).json({
                mensaje: 'El usuario ya pertenece a esta familia'
            });
        }

        return res.status(201).json({
            mensaje: 'Miembro agregado correctamente',
            idFamilia: resultado.rows[0].id_familia,
            idUsuario: resultado.rows[0].id_usuario
        });

    } catch (error) {
        console.error('Error al agregar miembro:', error);
        return res.status(500).json({
            mensaje: 'Error al agregar el miembro'
        });
    }
};

// Eliminar un miembro de una familia
const eliminarMiembro = async (req, res) => {
    try {
        const { idFamilia, idUsuario } = req.params;

        const resultado = await pool.query(
            `DELETE FROM familia_miembros
             WHERE id_familia = $1 AND id_usuario = $2
             RETURNING id_familia`,
            [idFamilia, idUsuario]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Familia o usuario no encontrado como miembro'
            });
        }

        return res.status(204).send();

    } catch (error) {
        console.error('Error al eliminar miembro:', error);
        return res.status(500).json({
            mensaje: 'Error al eliminar el miembro'
        });
    }
};

module.exports = {
    crearFamilia,
    obtenerFamilia,
    agregarMiembro,
    eliminarMiembro
};
