# Plataforma de Gestión de Eventos Académicos

Aplicación web fullstack para administración de eventos académicos, seminarios, talleres y conferencias.

## Tecnologías

| Capa       | Tecnología                          |
|------------|-------------------------------------|
| Frontend   | React 19 + Tailwind CSS v4 + Vite   |
| Backend    | NestJS + TypeORM                    |
| Base datos | PostgreSQL                          |
| Auth       | JWT (JSON Web Tokens)               |

---

## Instalación y ejecución

### Backend

```bash
cd backend-eventos
npm install
npm run start:dev
```

> Asegúrate de tener PostgreSQL corriendo y la base de datos `eventos_db` creada.  
> Configura las variables de entorno en el archivo `.env` (ver sección Variables de entorno).

### Frontend

```bash
cd frontend-eventos
npm install
npm run dev
```

Accede en: http://localhost:5173

Documentación Swagger interactiva: http://localhost:3000/api/docs

---

## Variables de entorno

Crea el archivo `backend-eventos/.env` con el siguiente contenido:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=1234
DB_NAME=eventos_db

JWT_SECRET=super_secret_key
JWT_EXPIRES=1d

ADMIN_SECRET=unicauca2026
```

> `ADMIN_SECRET` es el código que debe enviarse en el campo `adminCode` al registrarse para obtener rol de administrador.

---

## API REST — Endpoints

### Auth

| Método | Ruta           | Descripción            | Auth |
|--------|----------------|------------------------|------|
| POST   | /auth/register | Registrar usuario      | No   |
| POST   | /auth/login    | Iniciar sesión (→ JWT) | No   |

**Body register:**
```json
{ "name": "Juan", "email": "juan@ej.com", "password": "123456" }
```

Para registrarse como administrador, incluir el campo adicional:
```json
{ "name": "Admin", "email": "admin@ej.com", "password": "123456", "adminCode": "unicauca2026" }
```

**Body login:**
```json
{ "email": "juan@ej.com", "password": "123456" }
```

**Respuesta login:**
```json
{ "access_token": "eyJhbGciOiJIUzI1NiIs...", "name": "Juan", "role": "participant" }
```

---

### Events

| Método | Ruta        | Descripción              | Auth        |
|--------|-------------|--------------------------|-------------|
| GET    | /events     | Listar todos los eventos | No          |
| POST   | /events     | Crear evento             | JWT + admin |
| PUT    | /events/:id | Editar evento            | JWT + admin |
| DELETE | /events/:id | Eliminar evento          | JWT + admin |

**Body crear/editar evento:**
```json
{
  "title": "Seminario de IA",
  "description": "Introducción a modelos de lenguaje",
  "date": "2026-08-15",
  "time": "10:00",
  "location": "Auditorio Principal",
  "speaker": "Dr. Carlos Rengifo",
  "category": "Seminario",
  "capacity": 50
}
```

---

### Registrations (Inscripciones)

| Método | Ruta                           | Descripción                           | Auth        |
|--------|--------------------------------|---------------------------------------|-------------|
| POST   | /registrations                 | Inscribirse a un evento               | JWT         |
| GET    | /registrations/me              | Ver mis inscripciones                 | JWT         |
| DELETE | /registrations/:id             | Cancelar inscripción                  | JWT         |
| GET    | /registrations                 | Ver todas las inscripciones           | JWT + admin |
| GET    | /registrations/event/:eventId  | Ver inscritos de un evento específico | JWT + admin |
| GET    | /registrations/stats           | Estadísticas globales de inscripciones| JWT + admin |
| PATCH  | /registrations/:id/attendance  | Marcar o desmarcar asistencia         | JWT + admin |

**Body inscribirse:**
```json
{ "eventId": 1 }
```

**Body marcar asistencia:**
```json
{ "attended": true }
```

**Respuesta estadísticas (`/registrations/stats`):**
```json
{
  "totalRegistrations": 120,
  "totalAttended": 95,
  "byEvent": [
    { "eventId": 1, "count": "40", "attendedCount": "35" }
  ]
}
```

---

## Roles

| Rol         | Permisos                                                                          |
|-------------|-----------------------------------------------------------------------------------|
| participant | Ver eventos, inscribirse, cancelar inscripción, ver sus inscripciones             |
| admin       | Todo lo anterior + CRUD de eventos + ver todos los inscritos + marcar asistencia + estadísticas |

> Para crear un admin, enviar el campo `adminCode` con el valor configurado en `ADMIN_SECRET` al momento del registro.

---

## Seguridad

- Contraseñas hasheadas con **bcrypt** (salt rounds: 10)
- Autenticación con **JWT** (expira en 1 día)
- `ADMIN_SECRET` almacenado en variables de entorno, nunca en el código fuente
- Protección de rutas con **JwtAuthGuard** y **RolesGuard**
- Validación de datos con **class-validator** en el backend (`whitelist: true`, `forbidNonWhitelisted: true`)
- Validación en el frontend antes de enviar formularios
- CORS habilitado; configurar dominio específico en producción
- Inscripciones con **transacciones de base de datos** para garantizar consistencia de cupos

---

## Pruebas

```bash
cd backend-eventos
npm run test
```

Los tests unitarios cubren:
- `AuthService`: registro (rol participant/admin, email duplicado, hashing de contraseña), login (credenciales correctas/incorrectas, usuario inexistente)
- `EventsService`: CRUD completo y manejo de `NotFoundException`
- `RegistrationsService`: inscripción (sin cupos, duplicado, descuento de cupo), cancelación (devolución de cupo, `NotFoundException`)

---

## Estructura del proyecto

```
Proyecto-Eventos/
├── backend-eventos/
│   └── src/
│       ├── auth/          # Login, registro, JWT, guards, roles
│       ├── events/        # CRUD de eventos
│       ├── registrations/ # Inscripciones, asistencia y estadísticas
│       └── users/         # Entidad usuario
└── frontend-eventos/
    └── src/
        ├── api/           # axios + manejo de token JWT
        ├── components/    # Navbar, PrivateRoute
        ├── context/       # ToastContext (notificaciones)
        └── pages/         # Landing, Login, Register, Events, MyEvents, AdminPanel, AttendancePanel
```