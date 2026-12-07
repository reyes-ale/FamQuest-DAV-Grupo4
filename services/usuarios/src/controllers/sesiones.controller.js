const pool = require('../db');
const bcrypt = require('bcrypt');

const iniciarSesion = async (req, res) => {
    try {
        const { correo, contrasena } = req.body;

        if (!correo || !contrasena) {
            return res.status(400).json({
                mensaje: 'Correo y contraseña son obligatorios'
            });
        }

        const resultado = await pool.query(
            `SELECT id_usuario, nombre, correo, contrasena, rol,
                    fecha_registro
             FROM usuarios
             WHERE correo = $1`,
            [correo]
        );

        if (resultado.rows.length === 0) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos'
            });
        }

        const usuario = resultado.rows[0];

        const contraseñaValida = await bcrypt.compare(
            contrasena,
            usuario.contrasena
        );

        if (!contraseñaValida) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos'
            });
        }

        return res.status(200).json({
            idUsuario: usuario.id_usuario,
            nombre: usuario.nombre,
            correo: usuario.correo,
            rol: usuario.rol,
            fechaRegistro: usuario.fecha_registro
        });

    } catch (error) {
        console.error('Error al iniciar sesión:', error);

        return res.status(500).json({
            mensaje: 'Error interno al iniciar sesión'
        });
    }
};

module.exports = { iniciarSesion };
