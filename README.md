# FamQuest — Grupo 4

Sistema de gestión de tareas y recompensas familiares que permite a los padres asignar actividades a sus hijos, supervisar su cumplimiento y fomentar hábitos positivos mediante un sistema de puntos y recompensas.

## Tecnologías

| Componente | Tecnología |
|---|---|
| Aplicación móvil | React Native + Expo |
| Backend | Node.js + Express (3 servicios) |
| Base de datos | PostgreSQL 16 (3 bases en una instancia) |
| Documentación API | Swagger UI (`/docs` en cada servicio) |
| Contenedores | Docker + Docker Compose |
| Orquestación | Kubernetes (Rancher Desktop) |
| Registro de imágenes | Docker Hub |
| Control de versiones | Git + GitHub |

## Arquitectura

Tres servicios independientes, cada uno con su propia base de datos dentro de la misma instancia de PostgreSQL:

| Servicio | Puerto | Base de datos | Depende de |
|---|---:|---|---|
| Usuarios | 3001 | `usuarios_db` | — |
| Tareas | 3002 | `tareas_db` | Usuarios (suma puntos al aprobar una tarea) |
| Recompensas | 3003 | `recompensas_db` | Usuarios (descuenta puntos en canjes y minijuegos) |
| PostgreSQL | 5432 | — | — |

La aplicación móvil consume las tres API REST. Diagrama de despliegue: [`docs/Diagrama de Despliegue.png`](docs/Diagrama%20de%20Despliegue.png) (editable en `docs/Diagrama de Despliegue.drawio`).

## Estructura del proyecto

```text
FamQuest-DAV-Grupo4/
├── docs/                   # Diagramas (PDF, drawio) y especificación OpenAPI (FamQuestAPI.yaml)
├── db/                     # Scripts SQL de inicialización (crean las 3 bases y sus tablas)
├── services/
│   ├── usuarios/           # Servicio de usuarios
│   ├── tareas/             # Servicio de tareas
│   └── recompensas/        # Servicio de recompensas
├── k8s/                    # Manifiestos de Kubernetes (Rancher Desktop)
├── scripts/                # Utilidades (regenerar el ConfigMap de scripts SQL)
├── frontend/               # Aplicación móvil (Expo)
├── docker-compose.yml
├── .env.example            # Variables para Docker Hub (DOCKERHUB_USER, TAG)
└── README.md
```

## Documentación de API

Especificación: `docs/FamQuestAPI.yaml`. Cada servicio publica Swagger UI en `/docs`:

- Usuarios: http://localhost:3001/docs
- Tareas: http://localhost:3002/docs
- Recompensas: http://localhost:3003/docs

## 1. Ejecución local con Docker Compose

Requisitos: Docker (o Rancher Desktop con motor dockerd) y Docker Compose.

```bash
docker compose up --build
```

La primera vez, PostgreSQL ejecuta `db/*.sql` y crea las tres bases. Esos scripts **solo se ejecutan con el volumen vacío**; si se cambian, hay que reiniciar desde cero:

```bash
docker compose down -v   # -v borra el volumen con los datos
docker compose up --build
```

Para detener los contenedores (conservando datos): `docker compose down`.

## 2. Publicar las imágenes en Docker Hub

1. Crear una cuenta en https://hub.docker.com (los repositorios se crean solos al hacer push; dejarlos **públicos** para que Kubernetes pueda descargarlos sin credenciales).
2. Copiar `.env.example` a `.env` y poner el usuario real:

   ```text
   DOCKERHUB_USER=mi_usuario
   TAG=1.0.0
   ```
3. Construir, iniciar sesión y publicar:

   ```bash
   docker compose build
   docker login
   docker compose push usuarios tareas recompensas
   ```

Quedan publicadas `mi_usuario/famquest-usuarios`, `mi_usuario/famquest-tareas` y `mi_usuario/famquest-recompensas`, con la etiqueta de `TAG`.

> Cada vez que cambie el código de un servicio: subir `TAG` (por ejemplo `1.0.1`), repetir el paso 3 y actualizar la etiqueta en el manifiesto correspondiente de `k8s/` (ver sección 4).

## 3. Despliegue en Kubernetes (Rancher Desktop)

Requisitos: Rancher Desktop con **Kubernetes habilitado** (`kubectl` apuntando al contexto `rancher-desktop`) y las imágenes ya publicadas en Docker Hub.

**Paso 0 — Liberar los puertos.** Si Docker Compose está corriendo, detenerlo (`docker compose down`): los Services de Kubernetes usan los mismos puertos 3001, 3002 y 3003.

**Paso 1 — Poner tu usuario de Docker Hub en los manifiestos.** En `k8s/05-usuarios.yaml`, `k8s/06-tareas.yaml` y `k8s/07-recompensas.yaml` reemplazar el texto `ingridcarolina2003` por el usuario real (en VS Code: `Ctrl+Shift+H`, reemplazar en la carpeta `k8s`).

**Paso 2 — Aplicar los manifiestos** (se aplican en orden numérico):

```bash
kubectl config use-context rancher-desktop
kubectl apply -f k8s/
```

**Paso 3 — Verificar:**

```bash
kubectl get pods -n famquest        # los 4 Pods deben quedar en Running / 1/1
kubectl get svc -n famquest         # usuarios, tareas y recompensas con EXTERNAL-IP asignada (no <pending>)
curl.exe http://localhost:3001/famquest/v1/health
curl.exe http://localhost:3001/famquest/v1/health/db
curl.exe http://localhost:3003/famquest/v1/salud
```

(En PowerShell usar `curl.exe`; `curl` a secas es un alias de otro comando.) Después abrir Swagger en `http://localhost:3001/docs`, `:3002/docs` y `:3003/docs`.

Contenido de `k8s/`:

| Archivo | Recurso |
|---|---|
| `00-namespace.yaml` | Namespace `famquest` |
| `01-secret.yaml` | Secret con usuario y contraseña de PostgreSQL |
| `02-configmap.yaml` | ConfigMap con `DB_HOST`, `DB_PORT` y `USUARIOS_URL` |
| `03-configmap-sql.yaml` | ConfigMap con los scripts de `db/` (se montan en `/docker-entrypoint-initdb.d`) |
| `04-postgres.yaml` | PVC de 1Gi + Deployment + Service interno `db` |
| `05-usuarios.yaml`, `06-tareas.yaml`, `07-recompensas.yaml` | Deployment + Service (LoadBalancer) de cada API |

### Si el Service no queda accesible en `localhost`

Usar `port-forward` (una terminal por servicio). Con `--address 0.0.0.0` también se alcanza desde el celular por la IP del equipo:

```bash
kubectl port-forward -n famquest --address 0.0.0.0 svc/usuarios 3001:3001
kubectl port-forward -n famquest --address 0.0.0.0 svc/tareas 3002:3002
kubectl port-forward -n famquest --address 0.0.0.0 svc/recompensas 3003:3003
```

### Conectar la app móvil

En `frontend/src/api/config.js`, `IP_COMPUTADORA` debe ser la IP de la computadora que corre Rancher (`ipconfig` en Windows). El celular y la computadora deben estar en la misma red, y el Firewall de Windows debe permitir los puertos 3001–3003.

## 4. Operación y mantenimiento

```bash
kubectl logs -n famquest deploy/usuarios --tail=100      # logs de un servicio
kubectl describe pod -n famquest -l app.kubernetes.io/name=tareas
kubectl rollout restart -n famquest deploy/tareas         # reiniciar un servicio
```

**Publicar una nueva versión de un servicio** (ejemplo: tareas 1.0.1): cambiar `TAG` en `.env`, ejecutar `docker compose build tareas` y `docker compose push tareas`, editar la etiqueta `:1.0.0` → `:1.0.1` en `k8s/06-tareas.yaml` y ejecutar `kubectl apply -f k8s/06-tareas.yaml`.

**Cambió un script de `db/`:**

```bash
python scripts/generar-configmap-sql.py     # regenera k8s/03-configmap-sql.yaml
kubectl delete deploy db -n famquest
kubectl delete pvc postgres-data -n famquest   # BORRA los datos: los scripts solo corren con volumen vacío
kubectl apply -f k8s/
```

**Respaldo de las bases:**

```bash
kubectl exec -n famquest deploy/db -- pg_dump -U famquest usuarios_db > respaldo_usuarios.sql
```

En PowerShell 5 la redirección `>` guarda en UTF-16: usar `| Out-File -Encoding utf8 respaldo_usuarios.sql` en su lugar.

**Eliminar todo el despliegue:** `kubectl delete namespace famquest` (incluye el volumen y los datos).

## Solución de problemas

| Síntoma | Causa probable | Qué hacer |
|---|---|---|
| Pod en `ImagePullBackOff` | Usuario o etiqueta incorrectos, o repositorio privado | Revisar `image:` en el manifiesto y que el repositorio sea público en Docker Hub |
| Pod en `CrashLoopBackOff` | Error en la app | `kubectl logs -n famquest deploy/<servicio> --previous` |
| `relation "..." does not exist` | Las bases no se inicializaron (volumen creado con scripts anteriores) | Ver "Cambió un script de `db/`" (borrar PVC y reaplicar) |
| `EXTERNAL-IP <pending>` | El clúster no asigna LoadBalancer | Usar `port-forward` |
| `address already in use` / puerto ocupado | Docker Compose sigue corriendo | `docker compose down` |
| La app móvil no conecta | IP incorrecta o firewall | Revisar `IP_COMPUTADORA` y los puertos 3001–3003 |
