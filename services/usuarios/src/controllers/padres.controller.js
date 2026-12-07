const pool = require('../db');
const bcrypt = require('bcrypt');

// Registrar un padre
const registrarPadre = async (req, res) => {
    const { nombre, correo, contrasena, telefono } = req.body;

    if (!nombre || !correo || !contrasena) {
        return res.status(400).json({
            mensaje: 'Nombre, correo y contraseña son obligatorios'
        });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const existe = await client.query(
            'SELECT id_usuario FROM usuarios WHERE correo = $1',
            [correo]
        );

        if (existe.rows.length > 0) {
            await client.query('ROLLBACK');
            return res.status(400).json({
                mensaje: 'El correo ya está registrado'
            });
        }

        const hash = await bcrypt.hash(contrasena, 10);

        const usuario = await client.query(
            `INSERT INTO usuarios (nombre, correo, contrasena, rol)
             VALUES ($1, $2, $3, 'PADRE')
             RETURNING id_usuario, nombre, correo, rol, fecha_registro`,
            [nombre, correo, hash]
        );

        const padre = await client.query(
            `INSERT INTO padres (id_usuario, telefono)
             VALUES ($1, $2)
             RETURNING id_usuario, telefono`,
            [usuario.rows[0].id_usuario, telefono || null]
        );

        await client.query('COMMIT');

        return res.status(201).json({
            ...usuario.rows[0],
            telefono: padre.rows[0].telefono
        });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error al registrar padre:', error);

        return res.status(500).json({
            mensaje: 'Error al registrar el padre'
        });
    } finally {
        client.release();
    }
};

module.exports = { registrarPadre };
