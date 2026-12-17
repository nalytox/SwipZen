> Copia de la propuesta aprobada el 2026-12-16. Los ajustes posteriores están en `docs/coordinacion/DECISIONES.md` y prevalecen sobre este texto donde corresponda. El plan de trabajo por carril está en `docs/agentes/ORQUESTACION.md`.

# Propuesta técnica: plataforma de empleo con sistema de Match (estilo swipe)

## Contexto

Se quiere construir desde cero (la carpeta `Proyecto Trabajos` está vacía y aún no es repositorio git) una app de búsqueda de empleo con tarjetas y swipe. El candidato desliza ofertas y se postula; el empleador desliza postulantes. Un Match nace solo del interés mutuo. La desarrollarán dos personas en un repositorio de GitHub compartido, así que la arquitectura tiene que permitir trabajar en paralelo desde el primer día. Este documento responde a los 9 puntos pedidos en la sección 8 del documento de requisitos. **No se escribe código hasta que se apruebe.**

Decisiones ya tomadas con el usuario:
- **Stack:** TypeScript en todo. Frontend en **Vue 3 + Vite** y backend en **Node.js**.
- **Móvil:** web responsive y app nativa iOS/Android con **Capacitor** sobre la misma app Vue, con un solo código base.
- **Archivos:** en disco local durante el desarrollo, detrás de una interfaz `StorageProvider`. Después se pasa a S3/R2 sin tocar la lógica.
- **Equipo:** reparto **por funcionalidad**. Dev A se encarga del candidato y Dev B del empleador, y cada uno hace front y back.
- **Match en dos pasos:** cuando el empleador acepta, la postulación pasa a `aceptada`. El candidato confirma que sigue interesado y entonces se crea el `match`.

---

## 1–2. Análisis: ambigüedades y cómo se resuelven

| # | Ambigüedad / hueco | Resolución propuesta |
|---|---|---|
| 1 | Qué significa `aceptada` frente a `match` | El empleador acepta y la postulación queda `aceptada`. El candidato confirma y se crea el Match. Si el candidato declina, queda `retirada`. |
| 2 | Swipe a la derecha sin terminar el formulario | Se registra el swipe (`job_swipes.direction = RIGHT`). La oferta no vuelve al mazo y aparece en "Por completar", donde se puede retomar o descartar. El CV **no** se asocia. |
| 3 | Retiro de la postulación por el candidato | Se agrega el estado `retirada`, posible desde `pendiente` o `aceptada`. Una postulación retirada nunca genera Match. |
| 4 | "Preguntas obligatorias" | Cada pregunta tiene `is_required` (por defecto true). Responder "No" **no** bloquea la postulación en el MVP; el empleador ve las respuestas. El filtro automático (knockout) queda para después. |
| 5 | Editar preguntas con postulaciones ya recibidas | Las preguntas se bloquean cuando la oferta tiene ≥1 postulación. Además, cada respuesta guarda una copia del texto de su pregunta. |
| 6 | Eliminar una oferta con postulaciones | Si no tiene postulaciones se borra de verdad. Si tiene, se hace un borrado lógico (`deleted_at`) y la oferta pasa a `cerrada`. |
| 7 | Efecto de pausar o cerrar una oferta | Pausada o cerrada, la oferta sale del mazo y no admite postulaciones nuevas. Las ya recibidas siguen siendo revisables. |
| 8 | Postular sin CV o con el perfil incompleto | Para postular se exige un perfil mínimo y un CV vigente. El asistente lleva al candidato a subirlo si falta. |
| 9 | El candidato cambia su CV después de postular | Cada postulación apunta a la versión de CV (`resume_id`) vigente al confirmar. Lo que ve el empleador no cambia. |
| 10 | Visibilidad de los datos de contacto | Antes del Match, el empleador ve el perfil completo, el CV, las respuestas y la carta, pero **no** el email ni el teléfono. Se muestran después del Match. *(Se puede cambiar al aprobar.)* |
| 11 | Secciones de la oferta ("3 a 4") | Experiencia, Perfil y Funciones son obligatorias. "Qué ofrecemos" es opcional. |
| 12 | Nombre de empresa en la oferta | Se toma del perfil del empleador y se puede editar en cada oferta. |
| 13 | Recuperar la cuenta | Restablecer la contraseña con un token por email. En desarrollo los correos se capturan con Mailpit. |
| 14 | Carta de interés como "entidad" | Es una relación 1:1 con la postulación, así que se guarda como columna `cover_letter` de `applications` y no en una tabla aparte. |
| 15 | Orden y filtros del mazo | En el MVP: ofertas activas, de la más nueva a la más antigua, sin las ya deslizadas, con filtro básico por categoría y modalidad. Los filtros avanzados van en la Etapa 5. |

---

## 3. Tecnologías

| Capa | Elección | Por qué |
|---|---|---|
| Monorepo | **npm workspaces** (viene con Node 24) | Sin herramientas extra; tipos y esquemas compartidos entre front y back. |
| Contratos y validación | **Zod** en `packages/shared` | El mismo esquema valida en frontend y backend, así que no se desincronizan. |
| Backend | **Express 5 + TypeScript**, **Prisma ORM**, `argon2`, `jsonwebtoken`, `multer`, `helmet`, `cors`, `express-rate-limit`, `pino` | Simple y conocido. Prisma da migraciones versionadas y tipos generados. |
| Base de datos | **PostgreSQL 17** (en Docker) | Relacional, con índices únicos parciales y transacciones para las reglas de negocio. |
| Frontend | **Vue 3 + Vite + TS**, Vue Router, **Pinia**, **Tailwind CSS**, VeeValidate + Zod | Moderno y ligero; Tailwind facilita lo responsive. |
| Swipe | Composable propio `useSwipe` con Pointer Events y transformaciones CSS | Sin dependencias, funciona con mouse y táctil. Hay botones ✓/✗ y flechas del teclado para escritorio y accesibilidad. |
| Nativo | **Capacitor** (iOS/Android) | Envuelve la misma app Vue; plugins para cámara, archivos y almacenamiento seguro. |
| Archivos | `StorageProvider` con implementación `LocalStorageProvider` | Más adelante `S3StorageProvider` con la misma interfaz. |
| Correo (dev) | **Mailpit** (Docker) | Captura los correos de recuperación sin enviarlos de verdad. |
| Tests | **Vitest** + Supertest (API) y **Playwright** (E2E del flujo completo) | |
| CI | GitHub Actions: lint, typecheck y test en cada PR | |

**Autenticación:** access token JWT de 15 minutos guardado en memoria y refresh token rotativo, guardado hasheado en la base de datos.
- En web, el refresh token va en una cookie httpOnly.
- En Capacitor, va en el almacenamiento seguro del dispositivo y se envía en el body.
- `/auth/refresh` acepta ambos casos.

Los roles se aplican con el middleware `requireRole('CANDIDATE'|'EMPLOYER')` en el backend y con guards del router en el frontend.

---

## 4. Arquitectura general

```
[Vue 3 app] ── web (navegador) ─┐
     └── Capacitor (iOS/Android)┤  HTTPS JSON  /api/v1
                                 ▼
                     [API Express, módulos por dominio]
                      │            │              │
                 Prisma ORM   StorageProvider   Mailer
                      ▼            ▼              ▼
                PostgreSQL   disco local → S3   Mailpit → SMTP real
```

- El backend se organiza **por módulo de dominio**: `routes → controller → service`, con Prisma dentro de los services. Toda la lógica de negocio vive en los services y nunca en los controllers.
- Los errores siguen el formato `{ error: { code, message, details? } }`. Los códigos (`APPLICATION_DUPLICATE`, `INVALID_TRANSITION`, …) están definidos en `shared`.
- La configuración centralizada está en `config/env.ts`, validada con Zod al arrancar. Si falta una variable, la app no arranca.
- **Postulaciones y Matches separados.** El módulo `applications` maneja `pendiente`, `rechazada`, `aceptada` y `retirada`. El módulo `matches` es el **único** que crea Matches y pasa una postulación a `match`.
- **Privacidad de archivos.** Los CV nunca se sirven como estáticos. `GET /files/:id` comprueba el permiso: el dueño, o el empleador de una oferta con una postulación **confirmada** que referencia ese CV. Logos e imágenes de oferta son públicos.

### Máquina de estados de la postulación

```
            empleador ✓                candidato confirma
pendiente ───────────────► aceptada ─────────────────────► match   (crea fila en matches)
    │  empleador ✗              │ candidato declina
    ▼                           ▼
rechazada                   retirada ◄── candidato retira (desde pendiente)
```

Cada transición es un `UPDATE … WHERE id = ? AND status = <esperado>` dentro de una transacción. Si no se actualiza ninguna fila, devuelve `409 INVALID_TRANSITION`. Esto evita las condiciones de carrera y las evaluaciones dobles.

---

## 5. Estructura del repositorio

```
Proyecto Trabajos/
├─ apps/
│  ├─ api/
│  │  ├─ prisma/            schema.prisma, migrations/, seed.ts
│  │  ├─ src/
│  │  │  ├─ config/         env.ts
│  │  │  ├─ lib/            prisma.ts, logger.ts, errors.ts, mailer.ts
│  │  │  ├─ middleware/     auth.ts, validate.ts, upload.ts, errorHandler.ts
│  │  │  ├─ storage/        StorageProvider.ts, LocalStorageProvider.ts
│  │  │  ├─ modules/
│  │  │  │  ├─ auth/        auth.routes.ts, auth.controller.ts, auth.service.ts
│  │  │  │  ├─ candidates/  (perfil, experiencia, formación, foto, CV)
│  │  │  │  ├─ employers/   (perfil, logo)
│  │  │  │  ├─ jobs/        (CRUD de ofertas, preguntas, imagen, estado)
│  │  │  │  ├─ feed/        (mazo del candidato + swipes)
│  │  │  │  ├─ applications/(postular, retirar, revisión del empleador, application-status.ts)
│  │  │  │  ├─ matches/     (confirmar interés → Match, listados)
│  │  │  │  └─ files/       (descarga autorizada)
│  │  │  ├─ app.ts, routes.ts, server.ts
│  │  └─ tests/             integración por módulo + reglas de negocio
│  └─ web/
│     ├─ src/
│     │  ├─ api/            client.ts (interceptor de refresh) + un archivo por módulo
│     │  ├─ components/ui/  Button, Input, Card, Modal, StatusBadge, EmptyState…
│     │  ├─ components/swipe/ SwipeDeck.vue, SwipeCard.vue
│     │  ├─ composables/    useSwipe.ts, useUpload.ts
│     │  ├─ features/
│     │  │  ├─ auth/        views + store
│     │  │  ├─ candidate/   profile/, feed/, apply/ (asistente), applications/, matches/
│     │  │  └─ employer/    profile/, jobs/, review/, matches/
│     │  ├─ layouts/        AuthLayout, CandidateLayout, EmployerLayout
│     │  ├─ router/         rutas por rol + guards
│     │  └─ stores/         auth.ts
│     ├─ capacitor.config.ts   (ios/ y android/ se generan en la Etapa 4b)
├─ packages/shared/src/     enums.ts, errors.ts, schemas/*.ts (Zod), types.ts
├─ docs/                    ARCHITECTURE.md, DATA_MODEL.md (ER en Mermaid), API.md, CONTRIBUTING.md, ROADMAP.md
├─ .github/                 workflows/ci.yml, pull_request_template.md, CODEOWNERS
├─ docker-compose.yml       postgres + mailpit
├─ .env.example, .editorconfig, .prettierrc, eslint.config.js, .gitignore
└─ README.md                instalación y ejecución
```

**Convenciones**
- Código y nombres técnicos en inglés; textos de la UI en español.
- Variables y funciones en `camelCase`, componentes Vue y clases en `PascalCase`, tablas y columnas de la base en `snake_case` (mapeadas en Prisma).
- Archivos del backend con el patrón `<modulo>.<capa>.ts`.
- ESLint + Prettier, con un hook de pre-commit vía `lint-staged`.

**Git**
- GitHub Flow: `main` está protegida y cada cambio entra por rama y PR.
- Ramas `feat/…`, `fix/…`, `chore/…`, `docs/…`.
- Commits según **Conventional Commits**.
- Cada PR necesita 1 aprobación del otro desarrollador y CI en verde, y se fusiona con squash merge.
- Los PR deben ser pequeños, de una funcionalidad cada uno.

---

## 6. Modelo de datos (PostgreSQL / Prisma)

Las claves primarias son `uuid`. Todas las tablas tienen `created_at` y `updated_at`.

| Tabla | Campos clave | Restricciones |
|---|---|---|
| `users` | email, password_hash, role (`CANDIDATE`/`EMPLOYER`) | `UNIQUE(email)` |
| `refresh_tokens` | user_id FK, token_hash, expires_at, revoked_at | índice user_id |
| `password_reset_tokens` | user_id FK, token_hash, expires_at, used_at | |
| `files` | owner_user_id FK, kind (`CV`/`PHOTO`/`LOGO`/`JOB_IMAGE`), storage_key, mime, size, original_name | `UNIQUE(storage_key)` |
| `candidate_profiles` | user_id FK, first_name, last_name, phone, city, region, country, profession, area_of_interest, skills `text[]`, bio, photo_file_id FK | `UNIQUE(user_id)` |
| `candidate_experiences` | candidate_id FK, company, position, start_date, end_date, description | |
| `candidate_educations` | candidate_id FK, institution, degree, field, start_date, end_date | |
| `resumes` | candidate_id FK, file_id FK, is_current | índice único parcial: un `is_current = true` por candidato |
| `employer_profiles` | user_id FK, company_name, description, city, country, contact_email, phone, website, logo_file_id FK | `UNIQUE(user_id)` |
| `job_offers` | employer_id FK, title, company_name, location, modality (`ONSITE`/`HYBRID`/`REMOTE`), contract_type, salary_min/max/currency (nulables), category, summary, section_experience, section_profile, section_responsibilities, section_benefits (nulable), image_file_id FK, status (`DRAFT`/`ACTIVE`/`PAUSED`/`CLOSED`), published_at, deleted_at | índice (status, published_at) |
| `job_questions` | job_offer_id FK, text, position, is_required | `UNIQUE(job_offer_id, position)` |
| `job_swipes` | candidate_id FK, job_offer_id FK, direction (`LEFT`/`RIGHT`) | `UNIQUE(candidate_id, job_offer_id)` |
| `applications` | candidate_id FK, job_offer_id FK, resume_id FK, cover_letter, status (`PENDING`/`REJECTED`/`ACCEPTED`/`WITHDRAWN`/`MATCH`), submitted_at, decided_at | **`UNIQUE(candidate_id, job_offer_id)`**: impide postulaciones duplicadas |
| `application_answers` | application_id FK, question_id FK, question_text (copia), answer boolean | `UNIQUE(application_id, question_id)` |
| `application_reviews` | application_id FK, employer_id FK, decision (`ACCEPT`/`REJECT`) | **`UNIQUE(application_id)`**: impide evaluar dos veces |
| `matches` | application_id FK, candidate_id FK, employer_id FK, job_offer_id FK | **`UNIQUE(application_id)`**: un Match por postulación |
| `conversations` *(Etapa 5)* | match_id FK | `UNIQUE(match_id)` |
| `messages` *(Etapa 5)* | conversation_id FK, sender_user_id FK, body, read_at | índice (conversation_id, created_at) |

Integridad garantizada por la base de datos más el service:
- No existe Match sin postulación: `matches.application_id` es NOT NULL, FK y único.
- Un rechazo impide el Match: la transición a `MATCH` solo se permite desde `ACCEPTED`, y `REJECTED` es un estado final.
- Se agrega una restricción `CHECK` en SQL dentro de la migración: `matches` solo se inserta en la misma transacción que pone `applications.status = 'MATCH'`, y se verifica con un test.

---

## 7. Módulos y contrato de la API (`/api/v1`)

| Módulo | Endpoints principales | Rol |
|---|---|---|
| auth | `POST /auth/register` (con rol), `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `POST /auth/forgot-password`, `POST /auth/reset-password`, `GET /auth/me` | público / autenticado |
| candidates | `GET/PUT /candidates/me`, CRUD `/candidates/me/experiences`, `/candidates/me/educations`, `POST /candidates/me/photo`, `POST /candidates/me/resume`, `GET /candidates/me/resumes` | CANDIDATE |
| employers | `GET/PUT /employers/me`, `POST /employers/me/logo`, `GET /employers/:id` (público, sin contacto) | EMPLOYER / todos |
| jobs | `GET/POST /employer/jobs` (lista con conteo de postulaciones y Matches), `GET/PUT/DELETE /employer/jobs/:id`, `PATCH /employer/jobs/:id/status`, `PUT /employer/jobs/:id/questions` (reemplaza la lista completa), `POST /employer/jobs/:id/image` | EMPLOYER (dueño) |
| feed | `GET /feed/jobs?cursor&category&modality`, `GET /jobs/:id`, `POST /feed/jobs/:id/swipe {direction}`, `GET /feed/pending` (swipes a la derecha sin postulación) | CANDIDATE |
| applications | `POST /applications {jobOfferId, answers[], coverLetter}` (**única confirmación explícita**, aquí se vincula el CV), `GET /applications/mine`, `GET /applications/:id`, `POST /applications/:id/withdraw`; empleador: `GET /employer/jobs/:id/applications?status=`, `GET /employer/applications/:id`, `POST /employer/applications/:id/review {decision}` | CANDIDATE / EMPLOYER |
| matches | `POST /matches {applicationId}` (el candidato confirma su interés, `ACCEPTED → MATCH`), `GET /matches`, `GET /matches/:id` (incluye el contacto de la otra parte) | ambos |
| files | `GET /files/:id` (con autorización) | autenticado |

El asistente de postulación guarda su estado **solo en el cliente** (Pinia + sessionStorage), con estos pasos:
1. Preguntas Sí/No.
2. Revisión de las respuestas.
3. Carta de interés.
4. Resumen.
5. Confirmación.

Solo el `POST /applications` final, que es atómico, crea la postulación y vincula el CV. Así el CV no se comparte antes de confirmar. `docs/API.md` documentará cada endpoint con request, response y errores.

**Pantallas principales.**
- Candidato: Mazo, Detalle de oferta, Asistente de postulación, Mis postulaciones (con badges de estado), Por completar, Matches y Perfil/CV.
- Empleador: Panel de ofertas, Formulario de oferta con editor de preguntas, Mazo de postulantes, Detalle de postulación, Matches y Perfil de empresa.

`SwipeDeck` es un componente genérico que reciben ambos roles: recibe los ítems y un slot para la tarjeta, y emite `swipe-left` y `swipe-right`.

---

## 8. Trabajo en paralelo

**Base común (Etapa 1).** La hago yo después de la aprobación, para que ambos desarrolladores partan de algo estable:
- Monorepo, Docker, CI, lint y documentación.
- Schema Prisma **completo** del MVP con su migración inicial.
- `shared` con enums, errores y esquemas base.
- Módulo auth completo.
- Kit de UI, layouts, router con guards, `SwipeDeck` y `useSwipe`.
- **Seed** con empleadores, ofertas con preguntas, candidatos con CV y postulaciones en varios estados.

| | Dev A: Candidato | Dev B: Empleador |
|---|---|---|
| Backend | `candidates`, `feed`, `applications` (lado candidato: crear y retirar), `files` | `employers`, `jobs`, `applications` (lado empleador: listar y revisar), `matches` |
| Frontend | `features/candidate/*` | `features/employer/*` |
| Depende de | Ofertas del seed; no espera a Dev B | Postulaciones del seed; no espera a Dev A |

- **Zonas compartidas:** `packages/shared`, `prisma/schema.prisma`, `components/ui` y `components/swipe`. Solo cambian mediante PR pequeños y dedicados (`chore(shared): …`) que el otro desarrollador revisa. `CODEOWNERS` los asigna a ambos.
- **Puntos de integración:**
  - El servicio de estados de `applications` (Dev A crea `PENDING`; Dev B implementa `ACCEPTED` y `REJECTED`).
  - `matches` (Dev B), que la UI del candidato consume (Dev A).
  - Ambos acuerdan primero la firma de `application-status.ts`, en la Etapa 1.

---

## 9. Plan incremental

Criterio de "terminado" para cada funcionalidad:
- Endpoint con validación y autorización.
- Test de integración.
- UI conectada a la API real, con estados de carga, error y vacío.
- Probado en la vista móvil.

Una interfaz visual sin estas piezas no cuenta como terminada.

**Etapa 1: Base y diseño** *(lo que ejecuto al aprobarse, y luego pauso para revisión)*
1. `git init`, monorepo con npm workspaces, TS, ESLint, Prettier, `.editorconfig`, `.gitignore`, `.env.example`.
2. `docker-compose.yml` con Postgres y Mailpit; scripts `npm run dev`, `db:migrate`, `db:seed`, `test`.
3. `packages/shared`: enums, códigos de error y esquemas Zod de auth, perfil, oferta y postulación.
4. `apps/api`: base de Express (config, logger, errorHandler, validate, auth middleware), schema Prisma completo con su migración, `StorageProvider` local, módulo **auth** completo con tests y seed.
5. `apps/web`: Vite + Vue + Tailwind, router con guards por rol, store de auth con refresh automático, login y registro con selección de rol, layouts de candidato y empleador, kit de UI, `SwipeDeck` y `useSwipe` con una demo.
6. Documentación: README, ARCHITECTURE, DATA_MODEL (ER en Mermaid), API, CONTRIBUTING (ramas, PR, convenciones), ROADMAP y CODEOWNERS. Se agregan plantilla de PR y workflow de CI.
7. Prototipo navegable de las pantallas principales con datos del seed.

**Etapa 2: Funcionalidades básicas** (A y B en paralelo)
- A: perfil del candidato con experiencia, formación, foto y CV en PDF; mazo de ofertas con swipe y detalle; "Por completar".
- B: perfil de empresa con logo; CRUD de ofertas con imagen, estados (borrador, activa, pausada, cerrada) y panel con contadores.

**Etapa 3: Postulación**
- B: editor de preguntas Sí/No con bloqueo cuando hay postulaciones.
- A: asistente de postulación (preguntas → revisión → carta → resumen → confirmar), `POST /applications` atómico, "Mis postulaciones" con estados, retirar postulación, descarga de CV con autorización.

**Etapa 4: Match**
- B: mazo de postulantes por oferta, detalle de la postulación (perfil, CV, respuestas, carta), revisión aceptar/rechazar, módulo `matches`.
- A: aviso "¡Le interesas a X!" con confirmar o declinar, y lista de Matches del candidato.
- Ambos: vista de Matches con el contacto visible y E2E con Playwright del flujo completo.

**Etapa 4b: Empaquetado nativo.** Capacitor iOS/Android: `npx cap add ios android`, almacenamiento seguro del refresh token, selector de archivos y cámara para CV y foto, prueba en simulador.

**Etapa 5: Post-MVP** (no prioritaria). Chat (`conversations` y `messages`, restringido a Matches), notificaciones en tiempo real (WebSocket/SSE), correos, filtros avanzados, estadísticas para el empleador, migración a S3/R2, preguntas eliminatorias (knockout), deshacer el último swipe.

---

## Seguridad y rendimiento (transversal)

**Seguridad**
- Contraseñas con argon2id.
- Rate limit en los endpoints de auth.
- `helmet` y CORS con lista de orígenes permitidos.
- Cada recurso comprueba que el usuario es su dueño.
- Archivos:
  - CV: solo PDF, máximo 5 MB.
  - Imágenes: jpg, png o webp, máximo 3 MB.
  - El tipo se valida leyendo los primeros bytes del archivo y no solo la extensión.
  - Cada archivo se guarda con una clave aleatoria, fuera de cualquier carpeta pública.
- Sin datos personales en los logs; los secretos solo en `.env`.

**Rendimiento**
- Paginación por cursor, de 10 tarjetas.
- Se precargan las 2 imágenes siguientes y el resto se carga de forma diferida.
- Índices en `job_offers(status, published_at)` y en las FK.

---

## Verificación

1. `docker compose up -d`, luego `npm install`, `npm run db:migrate`, `npm run db:seed` y `npm run dev`. La API y la web levantan sin errores.
2. `npm test` cubre:
   - Tests de integración de las reglas de negocio: postulación duplicada → 409, evaluar dos veces → 409, Match sobre una postulación rechazada o retirada → 409, `POST /matches` sobre una postulación `PENDING` → 409.
   - Tests de privacidad: el empleador recibe 403 al pedir un CV que no tiene una postulación confirmada para su oferta, y el contacto no aparece antes del Match.
   - Tests de rol: un candidato recibe 403 en `/employer/*`.
3. E2E con Playwright del flujo completo: el empleador publica una oferta con preguntas, el candidato la desliza, responde, escribe la carta y confirma, el empleador ve la tarjeta y acepta, el candidato confirma su interés, y ambos ven el Match.
4. Revisión manual en el navegador integrado con viewport móvil (375×812) y de escritorio; swipe con mouse y táctil.
5. Etapa 4b: la app corre en el simulador de iOS con Capacitor y se repite el flujo principal.
6. CI de GitHub en verde (lint, typecheck y test) en cada PR.

**Fuera de mi alcance (lo hace el usuario):** crear el repositorio en GitHub, invitar al segundo desarrollador y activar la protección de `main`. Dejo los pasos exactos en `CONTRIBUTING.md`.
