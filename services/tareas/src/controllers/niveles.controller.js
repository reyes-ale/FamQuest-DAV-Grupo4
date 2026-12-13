
const pool = require('../db');

// Consultar todos los niveles disponibles
const listarNiveles = async (req, res, next) => {
    try {
        const resultado = await pool.query(`
            SELECT numero, nombre, puntos_requeridos
            FROM niveles
            ORDER BY numero ASC
        `);

        res.json(resultado.rows);
    } catch (error) {
        next(error);
    }
};

// Consultar todas las insignias disponibles
const listarInsignias = async (req, res, next) => {
    try {
        const resultado = await pool.query(`
            SELECT id_insignia, nombre, descripcion, icono, criterio
            FROM insignias
            ORDER BY id_insignia ASC
        `);

        res.json(resultado.rows);
    } catch (error) {
        next(error);
    }
};

// Consultar las insignias obtenidas por un hijo
const listarInsigniasHijo = async (req, res, next) => {
    try {
        const idHijo = Number(req.params.idHijo);

        if (!Number.isInteger(idHijo) || idHijo <= 0) {
            return res.status(400).json({
                mensaje: 'El ID del hijo debe ser un número entero positivo'
            });
        }

        const resultado = await pool.query(`
            SELECT
                i.id_insignia,
                i.nombre,
                i.descripcion,
                i.icono,
                i.criterio,
                io.fecha_obtencion
            FROM insignias_obtenidas io
            INNER JOIN insignias i
                ON i.id_insignia = io.id_insignia
            WHERE io.id_hijo = $1
            ORDER BY io.fecha_obtencion DESC
        `, [idHijo]);

        res.json(resultado.rows);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    listarNiveles,
    listarInsignias,
    listarInsigniasHijo
};
