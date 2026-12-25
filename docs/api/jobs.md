# Ofertas de la empresa

Rutas bajo `/api/v1/employer/jobs`. Los esquemas están en `@swipzen/shared/employer`.

Todas exigen `Authorization: Bearer <accessToken>` de una cuenta EMPLOYER. Una empresa solo llega a sus propias ofertas: una ajena, una borrada, una que no existe y un id mal formado dan el mismo 404.

## Contenido de una oferta

`JobOfferInput` es el body para crear y para editar:

| Campo | Obligatorio | Regla |
|---|---|---|
| `title`, `location` | Sí | Hasta 120 caracteres |
| `companyName` | No | Hasta 120 caracteres. Si falta, toma el nombre del perfil de la empresa |
| `modality` | Sí | `ONSITE`, `HYBRID` o `REMOTE` |
| `contractType` | Sí | Hasta 60 caracteres |
| `category` | Sí | Una de `JOB_CATEGORIES`, en `@swipzen/shared/common` (D-025) |
| `salaryMin`, `salaryMax` | No | Enteros de 1 a 1.000.000.000. Puede venir uno solo; si vienen los dos, el mínimo no supera al máximo |
| `salaryCurrency` | Si hay sueldo | Código de tres letras, por ejemplo `CLP` |
| `summary` | Sí | Hasta 300 caracteres |
| `sectionExperience`, `sectionProfile`, `sectionResponsibilities` | Sí | Experiencia, Perfil y Funciones, hasta 3000 caracteres cada una |
| `sectionBenefits` | No | Qué ofrecemos, hasta 3000 caracteres |

- Un campo opcional que no llega o que llega vacío queda en null, salvo `companyName`.
- Cualquier otro campo se ignora. El estado solo cambia con el `PATCH`, y el dueño, las fechas y la imagen no se editan aquí.

Las respuestas traen `JobOfferForEmployer`: ese mismo contenido más `id`, `imageFileId`, `status` y `publishedAt`.

## Estados

Una oferta nace en `DRAFT`. Estos son los cambios que permite D-010:

| Desde | Hacia |
|---|---|
| `DRAFT` | `ACTIVE`, `CLOSED` |
| `ACTIVE` | `PAUSED`, `CLOSED` |
| `PAUSED` | `ACTIVE`, `CLOSED` |
| `CLOSED` | Ninguno: es final |

- Cualquier otro cambio da 409 INVALID_JOB_STATUS, también pedir el estado que ya tiene.
- `publishedAt` se fija la primera vez que pasa a `ACTIVE` y no cambia más. Un borrador que se cierra sin publicarse lo deja en null.
- `canChangeJobStatus(from, to)` y `JOB_STATUS_TRANSITIONS` son esta misma tabla en código, para que la web muestre solo las acciones posibles.

## Endpoints

### POST /employer/jobs
- Rol: EMPLOYER
- Body: `JobOfferInput`
- 201: `JobOfferForEmployer`, siempre en `DRAFT`
- Errores: 400 VALIDATION_ERROR · 401 UNAUTHENTICATED · 403 FORBIDDEN · 404 NOT_FOUND (la empresa aún no llena su perfil, y el mensaje lo dice)
- Ejemplo:

```http
POST /api/v1/employer/jobs
Authorization: Bearer eyJhbGciOi...
Content-Type: application/json

{
  "title": "Analista de datos",
  "location": "Rancagua",
  "modality": "HYBRID",
  "contractType": "Indefinido",
  "category": "Tecnología y datos",
  "salaryMin": 1200000,
  "salaryMax": 1500000,
  "salaryCurrency": "CLP",
  "summary": "Vas a ordenar los datos de reservas y convertirlos en reportes.",
  "sectionExperience": "Un año con SQL.",
  "sectionProfile": "Explicas lo técnico en simple.",
  "sectionResponsibilities": "Preparar los reportes de cada semana."
}
```

```http
HTTP/1.1 201 Created

{
  "id": "2f1c6a4e-8f0b-4b6e-9a53-1d2f3c4b5a69",
  "title": "Analista de datos",
  "companyName": "Nube Canela Software",
  "imageFileId": null,
  "location": "Rancagua",
  "modality": "HYBRID",
  "contractType": "Indefinido",
  "category": "Tecnología y datos",
  "salaryMin": 1200000,
  "salaryMax": 1500000,
  "salaryCurrency": "CLP",
  "summary": "Vas a ordenar los datos de reservas y convertirlos en reportes.",
  "sectionExperience": "Un año con SQL.",
  "sectionProfile": "Explicas lo técnico en simple.",
  "sectionResponsibilities": "Preparar los reportes de cada semana.",
  "sectionBenefits": null,
  "status": "DRAFT",
  "publishedAt": null
}
```

### GET /employer/jobs/:id
- Rol: EMPLOYER, dueño de la oferta
- 200: `JobOfferForEmployer`, en cualquier estado
- Errores: 401 UNAUTHENTICATED · 403 FORBIDDEN · 404 NOT_FOUND
- Ejemplo:

```http
GET /api/v1/employer/jobs/2f1c6a4e-8f0b-4b6e-9a53-1d2f3c4b5a69
Authorization: Bearer eyJhbGciOi...
```

```http
HTTP/1.1 200 OK

{ "id": "2f1c6a4e-8f0b-4b6e-9a53-1d2f3c4b5a69", "title": "Analista de datos", "status": "DRAFT", "publishedAt": null, ... }
```

### PUT /employer/jobs/:id
- Rol: EMPLOYER, dueño de la oferta
- Body: `JobOfferInput`
- 200: `JobOfferForEmployer`
- Errores: 400 VALIDATION_ERROR · 401 UNAUTHENTICATED · 403 FORBIDDEN · 404 NOT_FOUND
- Reemplaza el contenido completo: lo opcional que no llega queda en null, salvo `companyName`, que vuelve al nombre del perfil.
- Se puede editar en cualquier estado, y no cambia el estado, `publishedAt` ni la imagen.
- Ejemplo, que quita el sueldo:

```http
PUT /api/v1/employer/jobs/2f1c6a4e-8f0b-4b6e-9a53-1d2f3c4b5a69
Authorization: Bearer eyJhbGciOi...
Content-Type: application/json

{
  "title": "Analista de datos junior",
  "location": "Rancagua",
  "modality": "REMOTE",
  "contractType": "Indefinido",
  "category": "Tecnología y datos",
  "summary": "Vas a ordenar los datos de reservas.",
  "sectionExperience": "No pedimos experiencia previa.",
  "sectionProfile": "Explicas lo técnico en simple.",
  "sectionResponsibilities": "Preparar los reportes de cada semana.",
  "sectionBenefits": "Horario flexible."
}
```

```http
HTTP/1.1 200 OK

{ "id": "2f1c6a4e-8f0b-4b6e-9a53-1d2f3c4b5a69", "title": "Analista de datos junior", "salaryMin": null, "salaryMax": null, "salaryCurrency": null, "status": "DRAFT", ... }
```

### PATCH /employer/jobs/:id/status
- Rol: EMPLOYER, dueño de la oferta
- Body: `JobStatusInput`
- 200: `JobOfferForEmployer`
- Errores: 400 VALIDATION_ERROR · 401 UNAUTHENTICATED · 403 FORBIDDEN · 404 NOT_FOUND · 409 INVALID_JOB_STATUS (el cambio no está en la tabla, u otra petición la cambió primero)
- Ejemplo:

```http
PATCH /api/v1/employer/jobs/2f1c6a4e-8f0b-4b6e-9a53-1d2f3c4b5a69/status
Authorization: Bearer eyJhbGciOi...
Content-Type: application/json

{ "status": "ACTIVE" }
```

```http
HTTP/1.1 200 OK

{ "id": "2f1c6a4e-8f0b-4b6e-9a53-1d2f3c4b5a69", "title": "Analista de datos", "status": "ACTIVE", "publishedAt": "2026-12-24T15:04:05.000Z", ... }
```

### DELETE /employer/jobs/:id
- Rol: EMPLOYER, dueño de la oferta
- 204. Después, su id da 404 en todas estas rutas
- Errores: 401 UNAUTHENTICATED · 403 FORBIDDEN · 404 NOT_FOUND
- Sin postulaciones, la elimina con sus preguntas y sus swipes.
- Con postulaciones, aunque estén rechazadas o retiradas, la deja en `CLOSED` y marcada con `deleted_at`: sale del mazo y las postulaciones se conservan. Si alguien está postulando en ese momento, espera a que termine y conserva esa postulación.
- Ejemplo:

```http
DELETE /api/v1/employer/jobs/2f1c6a4e-8f0b-4b6e-9a53-1d2f3c4b5a69
Authorization: Bearer eyJhbGciOi...
```

```http
HTTP/1.1 204 No Content
```
