
# FamQuest — Grupo 4

Sistema de gestión de tareas y recompensas familiares que permite a los padres asignar actividades a sus hijos, supervisar su cumplimiento y fomentar hábitos positivos mediante un sistema de puntos y recompensas.

## Tecnologías

| Componente | Tecnología |
|---|---|
| Aplicación móvil | React Native + Expo |
| Backend | Node.js + Express |
| Base de datos | PostgreSQL |
| Documentación API | Swagger |
| Contenedores | Docker + Docker Compose |
| Control de versiones | Git + GitHub |

## Arquitectura

El proyecto utiliza una arquitectura basada en tres servicios independientes:

| Servicio | Puerto | Base de datos |
|---|---:|---|
| Usuarios | 3001 | usuarios_db |
| Tareas | 3002 | tareas_db |
| Recompensas | 3003 | recompensas_db |

Cada servicio administra sus propias operaciones y tablas. La aplicación móvil consume las tres API REST.

## Estructura del proyecto

```text
FamQuest-DAV-Grupo4/
├── docs/                   # Diagramas y documentación Swagger
├── db/                     # Scripts SQL de inicialización
├── services/
│   ├── usuarios/           # Servicio de usuarios
│   ├── tareas/             # Servicio de tareas
│   └── recompensas/        # Servicio de recompensas
├── frontend/               # Aplicación móvil
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Puertos

| Servicio | Puerto |
|---|---:|
| PostgreSQL | 5432 |
| API Usuarios | 3001 |
| API Tareas | 3002 |
| API Recompensas | 3003 |

## Documentación de API

La especificación de las rutas y respuestas de los servicios se encuentra en:

`docs/FamQuestAPI.yaml`

Cada servicio expondrá su documentación Swagger UI en `/docs`.

## Ejecución

El entorno se administrará mediante Docker Compose.

Una vez completada la implementación de los tres servicios:

```bash
docker compose up --build
```

Para detener los contenedores:

```bash
docker compose down
```

