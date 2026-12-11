const pool = require('../db');
const bcrypt = require('bcrypt');

// Registrar un hijo dentro de una familia
const crearHijo = async (req, res) => {
    const { idFamilia } = req.params;
    const { nombre, correo, contrasena, fechaNacimiento } = req.body;

    if (!nombre || !correo || !contrasena || !fechaNacimiento) {
        return res.status(400).json({
            mensaje: 'Nombre, correo, contraseña y fecha de nacimiento son obligatorios'
        });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const familia = await client.query(
            'SELECT id_familia FROM familias WHERE id_familia = $1',
            [idFamilia]
        );

        if (familia.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ mensaje: 'Familia no encontrada' });
        }

        const existe = await client.query(
            'SELECT id_usuario FROM usuarios WHERE correo = $1',
            [correo]
        );

        if (existe.rows.length > 0) {
            await client.query('ROLLBACK');
            return res.status(400).json({ mensaje: 'El correo ya está registrado' });
        }

        const hash = await bcrypt.hash(contrasena, 10);

        const usuario = await client.query(
            `INSERT INTO usuarios (nombre, correo, contrasena, rol)
             VALUES ($1, $2, $3, 'HIJO')
             RETURNING id_usuario, nombre, correo, rol, fecha_registro`,
            [nombre, correo, hash]
        );

        const idHijo = usuario.rows[0].id_usuario;

        const hijo = await client.query(
            `INSERT INTO hijos (id_usuario, id_familia, fecha_nacimiento)
             VALUES ($1, $2, $3)
             RETURNING fecha_nacimiento, puntos_actuales, experiencia`,
            [idHijo, idFamilia, fechaNacimiento]
        );

        await client.query(
            `INSERT INTO familia_miembros (id_familia, id_usuario)
             VALUES ($1, $2)`,
            [idFamilia, idHijo]
        );

        await client.query(
            `INSERT INTO avatares (id_hijo, accesorios)
             VALUES ($1, '[]')`,
            [idHijo]
        );

        await client.query('COMMIT');

        return res.status(201).json({
            idUsuario: idHijo,
            nombre: usuario.rows[0].nombre,
            correo: usuario.rows[0].correo,
            rol: usuario.rows[0].rol,
            fechaRegistro: usuario.rows[0].fecha_registro,
            idFamilia: Number(idFamilia),
            fechaNacimiento: hijo.rows[0].fecha_nacimiento,
            puntosActuales: hijo.rows[0].puntos_actuales,
            experiencia: hijo.rows[0].experiencia
        });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error al registrar hijo:', error);

        return res.status(500).json({
            mensaje: 'Error al registrar el hijo'
        });
    } finally {
        client.release();
    }
};

// Listar los hijos de una familia
const listarHijos = async (req, res) => {
    try {
        const { idFamilia } = req.params;

        const resultado = await pool.query(
            `SELECT u.id_usuario, u.nombre, u.correo, u.rol,
                    u.fecha_registro, h.fecha_nacimiento,
                    h.puntos_actuales, h.experiencia
             FROM hijos h
             INNER JOIN usuarios u ON h.id_usuario = u.id_usuario
             WHERE h.id_familia = $1
             ORDER BY u.id_usuario`,
            [idFamilia]
        );

        return res.status(200).json(resultado.rows.map(hijo => ({
            idUsuario: hijo.id_usuario,
            nombre: hijo.nombre,
            correo: hijo.correo,
            rol: hijo.rol,
            fechaRegistro: hijo.fecha_registro,
            fechaNacimiento: hijo.fecha_nacimiento,
            puntosActuales: hijo.puntos_actuales,
            experiencia: hijo.experiencia
        })));

    } catch (error) {
        console.error('Error al listar hijos:', error);
        return res.status(500).json({ mensaje: 'Error al listar los hijos' });
    }
};

// Consultar un hijo
const obtenerHijo = async (req, res) => {
    try {
        const { idHijo } = req.params;

        const resultado = await pool.query(
            `SELECT u.id_usuario, u.nombre, u.correo, u.rol,
                    u.fecha_registro, h.id_familia, h.fecha_nacimiento,
                    h.puntos_actuales, h.experiencia
             FROM hijos h
             INNER JOIN usuarios u ON h.id_usuario = u.id_usuario
             WHERE h.id_usuario = $1`,
            [idHijo]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensaje: 'Hijo no encontrado' });
        }

        const hijo = resultado.rows[0];

        return res.status(200).json({
            idUsuario: hijo.id_usuario,
            nombre: hijo.nombre,
            correo: hijo.correo,
            rol: hijo.rol,
            fechaRegistro: hijo.fecha_registro,
            idFamilia: hijo.id_familia,
            fechaNacimiento: hijo.fecha_nacimiento,
            puntosActuales: hijo.puntos_actuales,
            experiencia: hijo.experiencia
        });

    } catch (error) {
        console.error('Error al consultar hijo:', error);
        return res.status(500).json({ mensaje: 'Error al consultar el hijo' });
    }
};

// Actualizar un hijo
const actualizarHijo = async (req, res) => {
    const { idHijo } = req.params;
    const { nombre, correo, contrasena, fechaNacimiento } = req.body;

    if (!nombre || !correo || !fechaNacimiento) {
        return res.status(400).json({
            mensaje: 'Nombre, correo y fecha de nacimiento son obligatorios'
        });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const existe = await client.query(
            'SELECT id_usuario FROM hijos WHERE id_usuario = $1',
            [idHijo]
        );

        if (existe.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ mensaje: 'Hijo no encontrado' });
        }

        const parametros = [nombre, correo, idHijo];
        let consulta = `
            UPDATE usuarios
            SET nombre = $1, correo = $2
        `;

        if (contrasena) {
            const hash = await bcrypt.hash(contrasena, 10);
            parametros.splice(2, 0, hash);
            consulta += ', contrasena = $3 WHERE id_usuario = $4';
        } else {
            consulta += ' WHERE id_usuario = $3';
        }

        consulta += ' RETURNING id_usuario, nombre, correo, rol, fecha_registro';

        const usuario = await client.query(consulta, parametros);

        const hijo = await client.query(
            `UPDATE hijos
             SET fecha_nacimiento = $1
             WHERE id_usuario = $2
             RETURNING fecha_nacimiento, id_familia, puntos_actuales, experiencia`,
            [fechaNacimiento, idHijo]
        );

        await client.query('COMMIT');

        return res.status(200).json({
            idUsuario: usuario.rows[0].id_usuario,
            nombre: usuario.rows[0].nombre,
            correo: usuario.rows[0].correo,
            rol: usuario.rows[0].rol,
            fechaRegistro: usuario.rows[0].fecha_registro,
            idFamilia: hijo.rows[0].id_familia,
            fechaNacimiento: hijo.rows[0].fecha_nacimiento,
            puntosActuales: hijo.rows[0].puntos_actuales,
            experiencia: hijo.rows[0].experiencia
        });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error al actualizar hijo:', error);
        return res.status(error.code === '23505' ? 400 : 500).json({
            mensaje: error.code === '23505'
                ? 'El correo ya está registrado'
                : 'Error al actualizar el hijo'
        });
    } finally {
        client.release();
    }
};

// Eliminar un hijo
const eliminarHijo = async (req, res) => {
    try {
        const { idHijo } = req.params;

        const resultado = await pool.query(
            `DELETE FROM usuarios
             WHERE id_usuario = $1 AND rol = 'HIJO'
             RETURNING id_usuario`,
            [idHijo]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensaje: 'Hijo no encontrado' });
        }

        return res.status(204).send();

    } catch (error) {
        console.error('Error al eliminar hijo:', error);
        return res.status(500).json({ mensaje: 'Error al eliminar el hijo' });
    }
};

// Sumar o restar puntos a un hijo (lo usan los servicios de Tareas y Recompensas)
// Body: { delta, experiencia }  -> delta negativo para restar puntos
const modificarPuntos = async (req, res) => {
    const { idHijo } = req.params;
    const delta = Number(req.body.delta);
    const experiencia = Number(req.body.experiencia || 0);

    if (!Number.isInteger(delta) || !Number.isInteger(experiencia) || experiencia < 0) {
        return res.status(400).json({
            mensaje: 'delta debe ser un número entero y experiencia un entero positivo'
        });
    }

    try {
        const existe = await pool.query(
            'SELECT puntos_actuales FROM hijos WHERE id_usuario = $1',
            [idHijo]
        );

        if (existe.rows.length === 0) {
            return res.status(404).json({ mensaje: 'Hijo no encontrado' });
        }

        // Solo actualiza si los puntos no quedan negativos
        const resultado = await pool.query(
            `UPDATE hijos
             SET puntos_actuales = puntos_actuales + $1,
                 experiencia = experiencia + $2
             WHERE id_usuario = $3 AND puntos_actuales + $1 >= 0
             RETURNING id_usuario, id_familia, puntos_actuales, experiencia`,
            [delta, experiencia, idHijo]
        );

        if (resultado.rows.length === 0) {
            return res.status(409).json({
                mensaje: 'El hijo no tiene suficientes puntos'
            });
        }

        const hijo = resultado.rows[0];

        return res.status(200).json({
            idUsuario: hijo.id_usuario,
            idFamilia: hijo.id_familia,
            puntosActuales: hijo.puntos_actuales,
            experiencia: hijo.experiencia
        });

    } catch (error) {
        console.error('Error al modificar puntos:', error);
        return res.status(500).json({ mensaje: 'Error al modificar los puntos' });
    }
};

module.exports = {
    crearHijo,
    listarHijos,
    obtenerHijo,
    actualizarHijo,
    eliminarHijo,
    modificarPuntos
};
