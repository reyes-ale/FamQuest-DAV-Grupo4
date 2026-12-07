-- FAMQUEST - BASE DE DATOS DEL SERVICIO TAREAS
\connect tareas_db

-- 1. TABLA DE TAREAS
CREATE TABLE IF NOT EXISTS tareas (
    id_tarea SERIAL PRIMARY KEY,
    id_hijo INTEGER NOT NULL,
    id_padre INTEGER NOT NULL,
    titulo VARCHAR(150) NOT NULL,
    descripcion TEXT,
    fecha_limite DATE,
    puntos INTEGER NOT NULL DEFAULT 0 CHECK (puntos >= 0),

    tipo VARCHAR(20) NOT NULL
        CHECK (tipo IN ('HOGAR', 'EDUCATIVA')),

    estado VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE'
        CHECK (estado IN (
            'PENDIENTE',
            'EN_REVISION',
            'APROBADA',
            'RECHAZADA',
            'VENCIDA'
        )),

    evidencia TEXT,
    comentario TEXT
);

-- 2. TABLA DE DESAFIOS
CREATE TABLE IF NOT EXISTS desafios (
    id_desafio SERIAL PRIMARY KEY,
    id_tarea INTEGER NOT NULL
        REFERENCES tareas(id_tarea) ON DELETE CASCADE,

    periodicidad VARCHAR(30) NOT NULL,
    puntos_bonus INTEGER NOT NULL DEFAULT 0
        CHECK (puntos_bonus >= 0),

    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,

    CHECK (fecha_fin >= fecha_inicio)
);

-- 3. TABLA DE NIVELES
CREATE TABLE IF NOT EXISTS niveles (
    numero INTEGER PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    puntos_requeridos INTEGER NOT NULL UNIQUE
        CHECK (puntos_requeridos >= 0)
);

-- 4. TABLA DE INSIGNIAS
CREATE TABLE IF NOT EXISTS insignias (
    id_insignia SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    icono VARCHAR(255),
    criterio TEXT
);

-- 5. TABLA DE INSIGNIAS OBTENIDAS
CREATE TABLE IF NOT EXISTS insignias_obtenidas (
    id_hijo INTEGER NOT NULL,
    id_insignia INTEGER NOT NULL
        REFERENCES insignias(id_insignia) ON DELETE CASCADE,

    fecha_obtencion DATE NOT NULL DEFAULT CURRENT_DATE,

    PRIMARY KEY (id_hijo, id_insignia)
);

-- ==========================================
-- NIVELES DE EJEMPLO
-- ==========================================

INSERT INTO niveles (numero, nombre, puntos_requeridos)
VALUES
    (1, 'Principiante', 0),
    (2, 'Explorador', 100),
    (3, 'Aventurero', 250),
    (4, 'Experto', 500),
    (5, 'Maestro', 1000)
ON CONFLICT (numero) DO NOTHING;
