-- Base de datos del servicio Recompensas
\connect recompensas_db

-- tabla recompensas (id_padre es un número normal: no hay FK entre servicios)
CREATE TABLE IF NOT EXISTS recompensas (
    id_recompensa SERIAL PRIMARY KEY,
    id_padre INTEGER NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    costo_puntos INTEGER NOT NULL CHECK (costo_puntos > 0),
    disponible BOOLEAN NOT NULL DEFAULT TRUE
);

-- tabla canjes
CREATE TABLE IF NOT EXISTS canjes (
    id_canje SERIAL PRIMARY KEY,
    id_hijo INTEGER NOT NULL,
    id_recompensa INTEGER NOT NULL,
    fecha_canje TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    puntos_gastados INTEGER NOT NULL CHECK (puntos_gastados > 0),
    estado VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE_ENTREGA'
        CHECK (estado IN ('PENDIENTE_ENTREGA', 'ENTREGADO')),

    CONSTRAINT fk_canjes_recompensa
        FOREIGN KEY (id_recompensa)
        REFERENCES recompensas(id_recompensa)
        ON DELETE CASCADE
);

-- tabla minijuegos
CREATE TABLE IF NOT EXISTS minijuegos (
    id_minijuego SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    categoria VARCHAR(50) NOT NULL,
    edad_minima INTEGER NOT NULL CHECK (edad_minima >= 0),
    edad_maxima INTEGER NOT NULL,
    puntos_bonus INTEGER NOT NULL DEFAULT 0 CHECK (puntos_bonus >= 0),
    CHECK (edad_maxima >= edad_minima)
);

-- tabla partidas
CREATE TABLE IF NOT EXISTS partidas (
    id_partida SERIAL PRIMARY KEY,
    id_minijuego INTEGER NOT NULL,
    id_hijo INTEGER NOT NULL,
    fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    puntaje INTEGER NOT NULL CHECK (puntaje >= 0),
    bonificacion INTEGER NOT NULL DEFAULT 0 CHECK (bonificacion >= 0),

    CONSTRAINT fk_partidas_minijuego
        FOREIGN KEY (id_minijuego)
        REFERENCES minijuegos(id_minijuego)
        ON DELETE CASCADE
);

-- minijuegos de ejemplo
INSERT INTO minijuegos (nombre, categoria, edad_minima, edad_maxima, puntos_bonus)
SELECT * FROM (VALUES
    ('Memoria de animales', 'MEMORIA',     3,  6, 10),
    ('Colores y formas',    'LOGICA',      3,  6, 10),
    ('Sumas rápidas',       'MATEMATICAS', 6, 10, 20),
    ('Ordena las palabras', 'LENGUAJE',    6, 12, 20),
    ('Tablas de multiplicar','MATEMATICAS', 8, 14, 30),
    ('Países y capitales',  'GEOGRAFIA',   9, 14, 30)
) AS v(nombre, categoria, edad_minima, edad_maxima, puntos_bonus)
WHERE NOT EXISTS (SELECT 1 FROM minijuegos);

-- recompensas de ejemplo (id_padre = 1 de prueba)
INSERT INTO recompensas (id_padre, nombre, descripcion, costo_puntos, disponible)
SELECT * FROM (VALUES
    (1, '30 min de videojuegos', 'Media hora extra de videojuegos', 50, TRUE),
    (1, 'Helado',                'Un helado a elección',            80, TRUE),
    (1, 'Noche de película',     'Elegir la película familiar',    120, TRUE)
) AS v(id_padre, nombre, descripcion, costo_puntos, disponible)
WHERE NOT EXISTS (SELECT 1 FROM recompensas);
