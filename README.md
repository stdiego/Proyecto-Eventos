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
> Ajusta usuario/contraseña en `src/app.module.ts`.

### Frontend

```bash
cd frontend-eventos
npm install
npm run dev
```

Accede en: http://localhost:5173

Documentación Swagger: http://localhost:3000/api/docs

---

## API REST — Endpoints

### Auth

| Método | Ruta             | Descripción              | Auth |
|--------|------------------|--------------------------|------|
| POST   | /auth/register   | Registrar usuario        | No   |
| POST   | /auth/login      | Iniciar sesión (→ JWT)   | No   |

**Body register:**
```json
{ "name": "Juan", "email": "juan@ej.com", "password": "123456" }
```

**Body login:**
```json
{ "email": "juan@ej.com", "password": "123456" }
```

**Respuesta login:**
```json
{ "access_token": "eyJhbGciOiJIUzI1NiIs..." }
```

---

### Events

| Método | Ruta          | Descripción              | Auth          |
|--------|---------------|--------------------------|---------------|
| GET    | /events       | Listar todos los eventos | JWT           |
| POST   | /events       | Crear evento             | JWT + admin   |
| PUT    | /events/:id   | Editar evento            | JWT + admin   |
| DELETE | /events/:id   | Eliminar evento          | JWT + admin   |

**Body crear/editar evento:**
```json
{
  "title": "Seminario de IA",
  "description": "Introducción a modelos de lenguaje",
  "date": "2026-08-15",
  "capacity": 50
}
```

---

### Registrations (Inscripciones)

| Método | Ruta                  | Descripción                      | Auth          |
|--------|-----------------------|----------------------------------|---------------|
| POST   | /registrations        | Inscribirse a un evento          | JWT           |
| GET    | /registrations/me     | Ver mis inscripciones            | JWT           |
| DELETE | /registrations/:id    | Cancelar inscripción             | JWT           |
| GET    | /registrations        | Ver todas las inscripciones      | JWT + admin   |
| GET    | /registrations/stats  | Estadísticas de inscripciones    | JWT + admin   |

**Body inscribirse:**
```json
{ "eventId": 1 }
```

---

## Roles

| Rol          | Permisos                                         |
|--------------|--------------------------------------------------|
| participant  | Ver eventos, inscribirse, cancelar inscripción   |
| admin        | Todo lo anterior + CRUD de eventos + estadísticas|

> Por defecto todos los usuarios se registran como `participant`. Para crear un admin, cambiar manualmente el campo `role` en la base de datos a `'admin'`.

---

## Seguridad

- Contraseñas hasheadas con **bcrypt**
- Autenticación con **JWT** (expira en 1 día)
- Protección de rutas con **JwtAuthGuard** y **RolesGuard**
- Validación de datos con **class-validator** en el backend
- Validación en el frontend antes de enviar formularios
- CORS habilitado para desarrollo local

---

## Estructura del proyecto

```
Proyecto-Eventos/
├── backend-eventos/
│   └── src/
│       ├── auth/          # Login, registro, JWT, guards, roles
│       ├── events/        # CRUD de eventos
│       ├── registrations/ # Inscripciones y estadísticas
│       └── users/         # Entidad usuario
└── frontend-eventos/
    └── src/
        ├── api/           # axios + manejo de token
        ├── components/    # Navbar, PrivateRoute
        └── pages/         # Login, Register, Events, MyEvents, AdminPanel
```
