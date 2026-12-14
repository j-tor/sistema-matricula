# Manual técnico — Sistema de Matrícula Estudiantil

Cómo instalar, configurar y mantener el sistema. Para usarlo, ver el [manual de usuario](manual-usuario.md).

## 1. Arquitectura

Monorepo con pnpm workspaces.

| Parte | Tecnología | Puerto |
|-------|------------|--------|
| Frontend | React 18, Vite 6, Material UI (en Docker lo sirve nginx) | 5174 |
| Backend | NestJS 11, TypeScript, Prisma 6 | 3005 |
| Base de datos | PostgreSQL 16 | 5434 en la computadora, 5432 dentro de Docker |

El navegador pide todo a una sola dirección; las rutas `/api` y `/health` se reenvían al backend.

```
backend/   API, esquema Prisma, migraciones, datos iniciales y pruebas
frontend/  aplicación web
docs/      manuales, guías y reportes de prueba
```

## 2. Instalación con Docker (recomendada)

**Requisitos:** Docker Desktop y Git.

```powershell
git clone https://github.com/j-tor/sistema-matricula.git
cd sistema-matricula
Copy-Item backend/.env.example backend/.env
```

1. En `backend/.env`, complete `SEED_USER_1_*`, `SEED_USER_2_*` y `SEED_USER_3_*` (nombre, usuario y contraseña).
2. Levante el sistema y cargue los datos iniciales:

```powershell
docker compose up -d --build
pnpm docker:seed
```

Sin pnpm instalado, el segundo comando es `docker compose exec backend pnpm db:seed`.

3. Abra `http://localhost:5174`. Para comprobar la base: `http://localhost:3005/health` debe responder `{"status":"ok","db":"connected"}`.

Las migraciones se aplican solas al arrancar el backend.

**Internet:** el sistema consulta por internet la hora oficial de Honduras para saber el año lectivo. La primera vez necesita conexión; después usa el último valor guardado y vuelve a consultar al arrancar y al cambiar de mes.

## 3. Instalación para desarrollo

**Requisitos:** Node.js 20 o superior, pnpm 9 o superior y Docker Desktop.

```powershell
pnpm install
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
docker compose up -d postgres
pnpm --filter backend db:migrate
pnpm --filter backend db:seed
pnpm dev
```

Para instalar en una computadora Windows **sin Docker**, con PostgreSQL local, existe un lanzador en `scripts/windows/` de la rama `feat/ejecutable-local`. Todavía no está integrado en `develop`.

## 4. Configuración

`backend/.env` (no se sube a GitHub):

| Variable | Para qué sirve |
|----------|----------------|
| `NODE_ENV` | `development` o `production` |
| `PORT` | Puerto de la API (3005) |
| `FRONTEND_URL` | Origen permitido por CORS |
| `DATABASE_URL` | `postgresql://USUARIO:CONTRASEÑA@HOST:PUERTO/BASE` |
| `SEED_USER_1_*` | Administrador inicial |
| `SEED_USER_2_*`, `SEED_USER_3_*` | Matriculadores iniciales (el 3 es opcional) |

Con Docker, `docker-compose.yml` define `DATABASE_URL`, `PORT`, `FRONTEND_URL` y `NODE_ENV`, y tienen prioridad.

`frontend/.env`, solo para desarrollo: `VITE_API_URL`.

## 5. Uso desde otras computadoras

Instale el sistema en **una** computadora (el servidor). Las demás, en la misma red, abren `http://IP-DEL-SERVIDOR:5174`. Todas comparten la misma base de datos.

- La IP se ve con `ipconfig`. Conviene fijarla en el router para que no cambie.
- Permita el puerto TCP 5174 en el firewall de Windows.

**Seguridad:** `docker-compose.yml` publica también los puertos 3005 y 5434, con la contraseña `postgres` para la base. Antes de usar datos reales, cambie esa contraseña (también en `DATABASE_URL`) y quite la publicación del puerto 5434. El sistema usa HTTP sin cifrar: úselo solo dentro de la red del instituto, nunca expuesto a internet.

Si la base ya existe, cambiar `POSTGRES_PASSWORD` no cambia la contraseña guardada; hágalo con `ALTER USER postgres PASSWORD '...';`.

## 6. Usuarios y contraseñas

- El rol `SUPERADMIN` es el único que puede listar usuarios y cambiar contraseñas (pantalla **Usuarios**).
- `db:seed` no cambia la contraseña de un usuario que ya existe.
- Las contraseñas se guardan cifradas con bcrypt. La sesión dura 8 horas.
- Tras 5 intentos fallidos, el usuario se bloquea 15 minutos. El contador está en memoria: reiniciar el backend lo borra.

**Si se pierde la contraseña del administrador**, genere un valor cifrado y guárdelo en la base:

```powershell
docker compose exec backend node -e "console.log(require('bcryptjs').hashSync(process.argv[1], 12))" "ContraseñaNueva"
docker compose exec postgres psql -U postgres -d sistema_matricula
```

```sql
UPDATE auth.usuario SET password_hash = 'PEGUE_AQUI_EL_VALOR' WHERE username = 'admin';
```

Pegue el valor dentro de `psql`, no en la línea de PowerShell, porque contiene signos `$`.

## 7. Respaldos

Respalde con frecuencia y guarde la copia **fuera** de la computadora servidor. El archivo contiene datos personales y de salud de menores: protéjalo.

**Respaldar:**

```powershell
docker exec sistema-matricula-db pg_dump -U postgres -Fc -f /tmp/respaldo.dump sistema_matricula
docker cp sistema-matricula-db:/tmp/respaldo.dump respaldo.dump
```

**Restaurar** (reemplaza los datos actuales):

```powershell
docker compose stop backend
docker cp respaldo.dump sistema-matricula-db:/tmp/respaldo.dump
docker exec sistema-matricula-db pg_restore -U postgres -d sistema_matricula --clean --if-exists /tmp/respaldo.dump
docker compose start backend
```

`docker compose down` conserva los datos. `docker compose down -v` **los borra**.

## 8. Actualizar el sistema

```powershell
git pull
docker compose up -d --build
```

Respalde antes de actualizar.

## 9. Base de datos

| Tabla | Contenido |
|-------|-----------|
| `auth.usuario`, `auth.sesion` | Usuarios y sesiones |
| `auth.auditoria_cambio` | Historial de cambios |
| `matricula.anio_lectivo` | Años lectivos |
| `matricula.reloj_anio_oficial` | Año oficial verificado |
| `matricula.curso`, `bachillerato`, `seccion` | Estructura académica |
| `matricula.alumno`, `responsable`, `alumno_responsable` | Personas y sus vínculos |
| `matricula.matricula`, `salud_matricula` | Matrícula por año y datos de salud |

Los cambios de estructura se hacen en `backend/prisma/schema.prisma` y con una migración (`pnpm --filter backend db:migrate:dev`).

Un disparador de la base rechaza secciones y matrículas de años futuros.

## 10. API

La documentación interactiva está en `http://localhost:3005/api/docs`. Todas las rutas piden sesión, salvo el inicio de sesión y `/health`.

| Ruta | Función |
|------|---------|
| `/api/autenticacion` | Iniciar, consultar y cerrar sesión |
| `/api/usuarios` | Usuarios y contraseñas (solo administrador) |
| `/api/anios-lectivos` | Años lectivos |
| `/api/cursos`, `/api/secciones`, `/api/bachilleratos` | Estructura académica |
| `/api/matriculas` | Alta, edición, ficha, anulación, retiro y cambio de sección |
| `/api/alumnos`, `/api/responsables` | Búsqueda, historial y vínculos |
| `/api/dashboard`, `/api/reportes` | Totales y reportes |

## 11. Pruebas y datos de demostración

```powershell
pnpm test                                        # compila y prueba el backend
docker compose exec backend pnpm db:seed:demo    # cursos y secciones de 2024 y 2025
```

No cargue datos de demostración en la instalación real.

## 12. Solución de problemas

| Problema | Qué revisar |
|----------|-------------|
| La página no abre | `docker compose ps`; que Docker Desktop esté iniciado |
| «No se pudo conectar con el servidor» | `docker compose logs backend` y `/health` |
| «No hay un año oficial verificado» | Conexión a internet; reinicie el backend |
| Puerto ocupado al arrancar | Otro programa usa 3005, 5174 o 5434 |
| No hay usuarios | Complete `SEED_USER_*` y ejecute `pnpm docker:seed` |
