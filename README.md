# PL/pgSQL Academy

Plataforma web 100% interactiva y especializada en **PostgreSQL y PL/pgSQL** para aprendizaje autónomo de bloques anónimos, funciones y triggers con ejecución real en sandbox aislado, evaluación automática y panel docente.

## Arquitectura

- **Frontend:** React 19 + TypeScript + Vite + Tailwind CSS + Monaco Editor (servido por Nginx con reverse proxy `/api -> backend:8080`).
- **Backend:** Java 21 + Spring Boot 3.5 + Spring Security (JWT) + JPA + Flyway.
- **Base de datos App (`postgres-app`):** PostgreSQL 16 para usuarios (`STUDENT` / `TEACHER`), currículo, progreso por etapas y entregas.
- **Motor Sandbox (`postgres-sandbox`):** Contenedor PostgreSQL 16 dedicado y aislado en red interna Docker (`internal: true`), límites de CPU/RAM/PIDs, rol sin privilegios (`sandbox_runner`), esquemas efímeros (`run_<uuid>`) destruidos al terminar cada ejecución, `statement_timeout = 3000ms` y captura real de `RAISE NOTICE`.

## Contenido MVP incluido (3 módulos · 9 lecciones · 45 etapas)

Cada lección implementa las **5 etapas obligatorias**:
1. **Aprende:** explicación, sintaxis, puntos clave y micro-quiz de comprensión.
2. **Observa:** recorrido interactivo línea por línea con estado en PostgreSQL y ejecución en vivo.
3. **Completa:** ejercicios *fill-in-the-blank* validados y ejecutados en PostgreSQL.
4. **Programa:** práctica guiada en Monaco Editor conectado al sandbox real.
5. **Demuestra:** reto evaluado automáticamente con pruebas visibles y ocultas (catálogo `pg_proc`/`pg_trigger`, valores escalares, filas, `RAISE NOTICE` y excepciones `SQLSTATE`).

### Módulos
- **MOD-01 — Fundamentos de PL/pgSQL:** bloques anónimos (`DO $$`), `DECLARE`, `%TYPE`, `SELECT INTO`, `FOUND`, `IF/ELSIF` y bucles `FOR`.
- **MOD-02 — Funciones en PostgreSQL:** `CREATE OR REPLACE FUNCTION`, `RETURN`, casos límite (`calcular_iva`), funciones con consultas SQL y `COALESCE`, y funciones tabulares (`RETURNS TABLE` / `RETURN QUERY`).
- **MOD-03 — Triggers y Auditoría Automática:** `RETURNS TRIGGER`, `BEFORE INSERT/UPDATE` con `NEW`, auditoría `AFTER` con `TG_OP`/`OLD`/`NEW` y control transaccional de stock con `RAISE EXCEPTION`.

### Refuerzo adaptativo exclusivo para PostgreSQL
Basado en reglas locales sobre `SQLSTATE` y patrones de PL/pgSQL (`2F005` falta `RETURN`, `42601` sintaxis / `SELECT` sin `INTO`, `42702` ambigüedad, `42703` variable no declarada, `42804` tipos, `57014` timeout/bucle infinito, uso incorrecto de `NEW`/`OLD`). Al detectar fallos repetidos en la misma categoría, escala automáticamente el refuerzo con explicación focalizada y plantilla de sintaxis.

---

## Cuentas iniciales (creadas automáticamente)

| Rol | Correo | Contraseña por defecto |
| :--- | :--- | :--- |
| **Docente** | `docente@yavirac.edu.ec` | `Docente2026!` |
| **Estudiante Demo** | `estudiante@yavirac.edu.ec` | `Estudiante2026!` |

> **Importante:** cambia `DEFAULT_TEACHER_PASSWORD`, las contraseñas de base de datos y `JWT_SECRET` en `.env` antes de publicar en producción.

---

## Ejecución local rápida (Docker Compose)

1. Copia el archivo de variables de entorno:
   ```bash
   cp .env.example .env
   ```
2. Inicia Docker Desktop y levanta toda la plataforma:
   ```bash
   docker compose up --build -d
   ```
3. Abre en el navegador: **http://localhost**
4. Verifica salud de ambas bases de datos:
   ```bash
   curl http://localhost/api/health
   ```

### Modo desarrollo (backend + frontend con recarga en vivo)
```bash
# 1. Solo levanta postgres-app (5432) y postgres-sandbox (5433)
docker compose -f docker-compose.dev.yml up -d

# 2. Backend (Windows)
cd backend
.\mvnw.cmd spring-boot:run

# 3. Frontend (otra terminal)
cd frontend
npm install
npm run dev
```

---

## Despliegue en VPS de Contabo (Ubuntu / Debian)

1. **Instala Docker y Docker Compose Plugin** en tu VPS Contabo:
   ```bash
   sudo apt update && sudo apt install -y ca-certificates curl gnupg
   curl -fsSL https://get.docker.com | sh
   sudo usermod -aG docker $USER
   ```
2. **Clona o sube este repositorio** al VPS (ej. `/opt/plpgsql-academy`).
3. **Configura `.env` para producción:**
   ```bash
   cp .env.example .env
   nano .env
   ```
   Asegúrate de actualizar:
   - `APP_DB_PASSWORD`, `SANDBOX_ADMIN_PASSWORD`, `SANDBOX_RUNNER_PASSWORD`
   - `JWT_SECRET` (mínimo 64 caracteres aleatorios: `openssl rand -hex 32`)
   - `CORS_ALLOWED_ORIGINS=https://tu-dominio.com,http://TU_IP_CONTABO`
   - `DEFAULT_TEACHER_EMAIL` y `DEFAULT_TEACHER_PASSWORD`
4. **Despliega los contenedores:**
   ```bash
   docker compose up -d --build
   docker compose ps
   ```
5. **Firewall (UFW) recomendado en Contabo:**
   ```bash
   sudo ufw allow OpenSSH
   sudo ufw allow 80/tcp
   sudo ufw allow 443/tcp
   sudo ufw enable
   ```
   *(Los puertos de `postgres-app` y `postgres-sandbox` NO se exponen al host en `docker-compose.yml`; solo viven en redes privadas Docker.)*
6. **HTTPS con dominio propio (opcional recomendado con Caddy o Certbot):**
   - Si usas un proxy TLS externo (Caddy/Nginx en el host), cambia `APP_HTTP_PORT=8088` en `.env` y haz proxy desde `https://tu-dominio.com` hacia `http://127.0.0.1:8088`.
