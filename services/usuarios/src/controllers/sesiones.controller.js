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

        // Familia del usuario: el hijo la tiene en su tabla, el padre en familia_miembros
        let idFamilia = null;
        let idPadre = usuario.rol === 'PADRE' ? usuario.id_usuario : null;

        if (usuario.rol === 'HIJO') {
            const hijo = await pool.query(
                'SELECT id_familia FROM hijos WHERE id_usuario = $1',
                [usuario.id_usuario]
            );
            idFamilia = hijo.rows[0]?.id_familia ?? null;

            // Padre de la familia que da la recompensa
            if (idFamilia) {
                const padre = await pool.query(
                    `SELECT fm.id_usuario
                     FROM familia_miembros fm
                     INNER JOIN usuarios u ON fm.id_usuario = u.id_usuario
                     WHERE fm.id_familia = $1 AND u.rol = 'PADRE'
                     ORDER BY fm.id_usuario
                     LIMIT 1`,
                    [idFamilia]
                );
                idPadre = padre.rows[0]?.id_usuario ?? null;
            }
        } else {
            const familia = await pool.query(
                `SELECT id_familia FROM familia_miembros
                 WHERE id_usuario = $1
                 ORDER BY id_familia
                 LIMIT 1`,
                [usuario.id_usuario]
            );
            idFamilia = familia.rows[0]?.id_familia ?? null;
        }

        return res.status(200).json({
            idUsuario: usuario.id_usuario,
            nombre: usuario.nombre,
            correo: usuario.correo,
            rol: usuario.rol,
            fechaRegistro: usuario.fecha_registro,
            idFamilia,
            idPadre
        });

    } catch (error) {
        console.error('Error al iniciar sesión:', error);

        return res.status(500).json({
            mensaje: 'Error interno al iniciar sesión'
        });
    }
};

module.exports = { iniciarSesion };
