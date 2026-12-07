const pool = require('../db');

// Consultar el avatar de un hijo
const obtenerAvatar = async (req, res) => {
    try {
        const { idHijo } = req.params;

        const resultado = await pool.query(
            `SELECT a.id_avatar, a.id_hijo, a.imagen_base,
                    a.color, a.accesorios
             FROM avatares a
             INNER JOIN hijos h ON a.id_hijo = h.id_usuario
             WHERE a.id_hijo = $1`,
            [idHijo]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Avatar no encontrado para este hijo'
            });
        }

        const avatar = resultado.rows[0];

        return res.status(200).json({
            idAvatar: avatar.id_avatar,
            idHijo: avatar.id_hijo,
            imagenBase: avatar.imagen_base,
            color: avatar.color,
            accesorios: avatar.accesorios
                ? JSON.parse(avatar.accesorios)
                : []
        });

    } catch (error) {
        console.error('Error al consultar avatar:', error);
        return res.status(500).json({
            mensaje: 'Error al consultar el avatar'
        });
    }
};

// Personalizar el avatar de un hijo
const actualizarAvatar = async (req, res) => {
    try {
        const { idHijo } = req.params;
        const { imagenBase, color, accesorios } = req.body;

        if (
            imagenBase === undefined &&
            color === undefined &&
            accesorios === undefined
        ) {
            return res.status(400).json({
                mensaje: 'Debes proporcionar al menos un campo para actualizar'
            });
        }

        if (
            imagenBase !== undefined &&
            imagenBase !== null &&
            typeof imagenBase !== 'string'
        ) {
            return res.status(400).json({
                mensaje: 'La imagen base debe ser un texto'
            });
        }

        if (
            color !== undefined &&
            color !== null &&
            typeof color !== 'string'
        ) {
            return res.status(400).json({
                mensaje: 'El color debe ser un texto'
            });
        }

        if (
            accesorios !== undefined &&
            !Array.isArray(accesorios)
        ) {
            return res.status(400).json({
                mensaje: 'Los accesorios deben enviarse como una lista'
            });
        }

        const campos = [];
        const valores = [];
        let posicion = 1;

        if (imagenBase !== undefined) {
            campos.push(`imagen_base = $${posicion++}`);
            valores.push(imagenBase);
        }

        if (color !== undefined) {
            campos.push(`color = $${posicion++}`);
            valores.push(color);
        }

        if (accesorios !== undefined) {
            campos.push(`accesorios = $${posicion++}`);
            valores.push(JSON.stringify(accesorios));
        }

        valores.push(idHijo);

        const resultado = await pool.query(
            `UPDATE avatares
             SET ${campos.join(', ')}
             WHERE id_hijo = $${posicion}
             RETURNING id_avatar, id_hijo, imagen_base, color, accesorios`,
            valores
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Avatar no encontrado para este hijo'
            });
        }

        const avatar = resultado.rows[0];

        return res.status(200).json({
            idAvatar: avatar.id_avatar,
            idHijo: avatar.id_hijo,
            imagenBase: avatar.imagen_base,
            color: avatar.color,
            accesorios: avatar.accesorios
                ? JSON.parse(avatar.accesorios)
                : []
        });

    } catch (error) {
        console.error('Error al actualizar avatar:', error);
        return res.status(500).json({
            mensaje: 'Error al actualizar el avatar'
        });
    }
};

module.exports = {
    obtenerAvatar,
    actualizarAvatar
};
