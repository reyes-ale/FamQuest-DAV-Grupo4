const pool = require('../db');
const bcrypt = require('bcrypt');

const formatoPadre = (fila) => ({
    idUsuario: fila.id_usuario,
    nombre: fila.nombre,
    correo: fila.correo,
    rol: fila.rol,
    fechaRegistro: fila.fecha_registro,
    telefono: fila.telefono
});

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

        return res.status(201).json(formatoPadre({
            ...usuario.rows[0],
            telefono: padre.rows[0].telefono
        }));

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

// Ver el perfil de un padre
const obtenerPadre = async (req, res) => {
    try {
        const { idPadre } = req.params;

        const resultado = await pool.query(
            `SELECT u.id_usuario, u.nombre, u.correo, u.rol,
                    u.fecha_registro, p.telefono
             FROM padres p
             INNER JOIN usuarios u ON p.id_usuario = u.id_usuario
             WHERE p.id_usuario = $1`,
            [idPadre]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensaje: 'Padre no encontrado' });
        }

        return res.status(200).json(formatoPadre(resultado.rows[0]));

    } catch (error) {
        console.error('Error al consultar padre:', error);
        return res.status(500).json({ mensaje: 'Error al consultar el padre' });
    }
};

// Actualizar el perfil de un padre (la contraseña es opcional)
const actualizarPadre = async (req, res) => {
    const { idPadre } = req.params;
    const { nombre, correo, contrasena, telefono } = req.body;

    if (!nombre || !correo) {
        return res.status(400).json({
            mensaje: 'Nombre y correo son obligatorios'
        });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const existe = await client.query(
            'SELECT id_usuario FROM padres WHERE id_usuario = $1',
            [idPadre]
        );

        if (existe.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ mensaje: 'Padre no encontrado' });
        }

        let usuario;

        if (contrasena) {
            const hash = await bcrypt.hash(contrasena, 10);
            usuario = await client.query(
                `UPDATE usuarios SET nombre = $1, correo = $2, contrasena = $3
                 WHERE id_usuario = $4
                 RETURNING id_usuario, nombre, correo, rol, fecha_registro`,
                [nombre, correo, hash, idPadre]
            );
        } else {
            usuario = await client.query(
                `UPDATE usuarios SET nombre = $1, correo = $2
                 WHERE id_usuario = $3
                 RETURNING id_usuario, nombre, correo, rol, fecha_registro`,
                [nombre, correo, idPadre]
            );
        }

        const padre = await client.query(
            `UPDATE padres SET telefono = $1
             WHERE id_usuario = $2
             RETURNING telefono`,
            [telefono || null, idPadre]
        );

        await client.query('COMMIT');

        return res.status(200).json(formatoPadre({
            ...usuario.rows[0],
            telefono: padre.rows[0].telefono
        }));

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error al actualizar padre:', error);

        // 23505 = correo repetido (UNIQUE)
        return res.status(error.code === '23505' ? 400 : 500).json({
            mensaje: error.code === '23505'
                ? 'El correo ya está registrado'
                : 'Error al actualizar el padre'
        });
    } finally {
        client.release();
    }
};

module.exports = { registrarPadre, obtenerPadre, actualizarPadre };
