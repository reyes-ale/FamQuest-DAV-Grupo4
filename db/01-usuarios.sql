\connect usuarios_db
-- tabla Usuarios

CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(150) NOT NULL UNIQUE,
    contrasena VARCHAR(255) NOT NULL,
    rol VARCHAR(10) NOT NULL
        CHECK (rol IN ('PADRE', 'HIJO')),
    fecha_registro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- tabla padres
CREATE TABLE IF NOT EXISTS padres (
    id_usuario INTEGER PRIMARY KEY,
    telefono VARCHAR(20),

    CONSTRAINT fk_padres_usuario
        FOREIGN KEY (id_usuario)
        REFERENCES usuarios(id_usuario)
        ON DELETE CASCADE
);


-- tabla familias
CREATE TABLE IF NOT EXISTS familias (
    id_familia SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    codigo_invitacion VARCHAR(20) NOT NULL UNIQUE
);



-- tabla hijos
CREATE TABLE IF NOT EXISTS hijos (
    id_usuario INTEGER PRIMARY KEY,
    id_familia INTEGER,
    fecha_nacimiento DATE NOT NULL,
    puntos_actuales INTEGER NOT NULL DEFAULT 0
        CHECK (puntos_actuales >= 0),
    experiencia INTEGER NOT NULL DEFAULT 0
        CHECK (experiencia >= 0),

    CONSTRAINT fk_hijos_usuario
        FOREIGN KEY (id_usuario)
        REFERENCES usuarios(id_usuario)
        ON DELETE CASCADE,

    CONSTRAINT fk_hijos_familia
        FOREIGN KEY (id_familia)
        REFERENCES familias(id_familia)
        ON DELETE SET NULL
);


-- relacion familia - miembros
CREATE TABLE IF NOT EXISTS familia_miembros (
    id_familia INTEGER NOT NULL,
    id_usuario INTEGER NOT NULL,

    PRIMARY KEY (id_familia, id_usuario),

    CONSTRAINT fk_miembros_familia
        FOREIGN KEY (id_familia)
        REFERENCES familias(id_familia)
        ON DELETE CASCADE,

    CONSTRAINT fk_miembros_usuario
        FOREIGN KEY (id_usuario)
        REFERENCES usuarios(id_usuario)
        ON DELETE CASCADE
);



-- tabla avatares
CREATE TABLE IF NOT EXISTS avatares (
    id_avatar SERIAL PRIMARY KEY,
    id_hijo INTEGER NOT NULL UNIQUE,
    imagen_base VARCHAR(255),
    color VARCHAR(50),
    accesorios TEXT,

    CONSTRAINT fk_avatares_hijo
        FOREIGN KEY (id_hijo)
        REFERENCES hijos(id_usuario)
        ON DELETE CASCADE
);



