# Datos para los filtros y la imagen de la empresa (`chore(shared)`): plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** que existan, de la base a las vistas, los datos que faltan para filtrar ofertas en Explorar y para mostrar la imagen de la empresa en su tarjeta.

**Architecture:** columnas nuevas opcionales o con valor por defecto en una sola migración, listas fijas en `packages/shared/src/common` guardadas como texto (el patrón de D-025) y una lista de comunas con un punto aproximado para medir distancia sin servicio de mapas. La API de ofertas de B2.2 los recibe y los devuelve. No agrega endpoints ni pantallas.

**Tech Stack:** Prisma 7.10, PostgreSQL, Zod 4.6, Vitest 5 y Supertest 7.

**Spec:** D-028 en `docs/coordinacion/DECISIONES.md`; C-03, C-06 y C-09 en `docs/coordinacion/CONTRATOS.md`. Ya están escritos en esta rama: si el código y ellos no calzan, manda lo escrito.

**Fuera de este PR:** subir la imagen (endpoint, recorte y pantalla) es de B2.1. El formulario de oferta, de B2.2. Los filtros y la comuna en el perfil del candidato, de A2.3 y A2.1.

## Global Constraints

- Estilo: sin punto y coma, comillas simples, ancho 100. Código en inglés; tests y mensajes para el usuario en español. Comentarios solo del porqué, en una línea.
- Nada de `any`, `@ts-ignore` ni `as unknown as`. Ninguna dependencia nueva.
- **Una sola migración nueva.** La inicial no se edita. La base que se reinicia en los tests termina en `_test`. Nunca se define `PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION`.
- Lo que entra se valida con la lista; las vistas devuelven texto (`z.string()`), como `category`.
- En `apps/web` solo se tocan los datos de ejemplo que dejan de compilar o de pasar su test.

## Review Focus

- Una oferta presencial o híbrida sin comuna: 400 con el mensaje en `comunaCode`. Una remota sin comuna: válida.
- Un código que parece comuna y no existe (`99999`), el nombre en vez del código (`Rancagua`) o el código sin el cero (`6101`): 400, y nunca un 500 de Postgres por el largo de la columna.
- Una empresa con archivo y sin forma, o al revés: la base no lo permite.
- Una fila anterior, con contrato libre y sin los campos nuevos, se lee sin error.
- Correr el seed dos veces no duplica imágenes ni archivos, y no pisa una imagen que alguien cambió.

---

### Task 1: listas, comunas y esquemas en `packages/shared`

**Files:**
- Modify: `packages/shared/src/common/enums.ts`, `packages/shared/src/common/index.ts`, `packages/shared/src/common/comunas.ts` (la tabla ya está, falta lo demás), `packages/shared/src/common/views/employer.ts`, `packages/shared/src/common/views/job-offer.ts`, `packages/shared/src/employer/job-offer.ts`
- Test: `packages/shared/tests/enums.test.ts`, `packages/shared/tests/comunas.test.ts` (nuevo), `packages/shared/tests/views.test.ts`, `packages/shared/tests/employer/job-offer.test.ts`, `packages/shared/tests/employer/profile.test.ts`

**Produces** (en `@swipzen/shared/common`):

```ts
export const CONTRACT_TYPES = ['Indefinido', 'Plazo fijo', 'Por obra o faena', 'Honorarios', 'Práctica'] as const
export const WORK_SCHEDULES = ['Completa', 'Parcial', 'Por turnos', 'Fin de semana'] as const
export const EXPERIENCE_LEVELS = ['Sin experiencia', '1 a 3 años', '3 a 5 años', 'Más de 5 años'] as const
export const EDUCATION_LEVELS = ['Media completa', 'Técnicos', 'Universitarios'] as const
export const LANGUAGES = ['Inglés', 'Portugués'] as const
export const IMAGE_SHAPES = ['WIDE', 'SQUARE'] as const
// Cada una con su Schema y su tipo: ContractTypeSchema, WorkScheduleSchema, ExperienceLevelSchema,
// EducationLevelSchema, LanguageSchema, ImageShapeSchema. FILE_KINDS suma 'COMPANY_IMAGE' antes de 'JOB_IMAGE'.

export type Comuna = { code: string; name: string; region: string; lat: number; lng: number }
export const COMUNAS: readonly Comuna[]            // region sale de REGIONS y los dos primeros dígitos
export const ComunaCodeSchema                      // string que está en COMUNAS
export function comunasWithin(code: string, km: number): string[] // incluye la propia; [] si el código no existe
```

Mensajes: `Elige un tipo de contrato.`, `Elige una jornada.`, `Elige la experiencia que pides.`, `Elige los estudios de la lista.`, `Elige un idioma de la lista.`, `Elige una comuna de la lista.`

La distancia es la del semiverseno (radio 6371 km) entre los dos puntos.

- [ ] **Step 1: tests que fallan.** En `enums.test.ts`, cada lista completa escrita a mano, como ya se hace con las categorías. En `comunas.test.ts`:
  - son 346, con código de cinco dígitos sin repetir, 16 regiones distintas y ninguna `undefined`
  - toda latitud está entre -63 y -17 y toda longitud entre -110 y -58
  - `comunasWithin('06101', 5)` es `['06101']`; a 10 km suma Machalí (`06108`) y no Doñihue (`06105`); a 25 km suma Doñihue
  - `comunasWithin('13101', 5)` son, en cualquier orden, Santiago, Estación Central, Independencia, Pedro Aguirre Cerda, Quinta Normal y Recoleta
  - `comunasWithin('99999', 100)` es `[]`
  - `ComunaCodeSchema` rechaza `'99999'`, `'Rancagua'`, `'6101'`, `''` y `undefined` con su mensaje
- [ ] **Step 2: vistas.** `EmployerPublicSchema` suma `imageFileId: z.uuid().nullable()` e `imageShape: ImageShapeSchema.nullable()`. `JobOfferCardSchema` suma `companyImageFileId` y `companyImageShape`, iguales. `JobOfferPublicSchema` suma `workSchedule`, `experienceLevel`, `educationLevel`, `language` (`z.string().nullable()`) e `isInclusive: z.boolean()`.
- [ ] **Step 3: `JobOfferInputSchema`.** `contractType`, `workSchedule` y `experienceLevel` son obligatorios y de su lista. `educationLevel`, `language` y `comunaCode` van con `optional(...)`. `isInclusive` es booleano y sin él queda en `false`. Nueva regla: si `modality` no es `REMOTE` y falta la comuna, error en `comunaCode` con `Elige la comuna donde se trabaja.` En una remota la comuna se acepta y se guarda.
- [ ] **Step 4: `JobOfferForEmployerSchema`.** Omite también `companyImageFileId` y `companyImageShape`, que son de la empresa, y suma `comunaCode: z.string().nullable()`.
- [ ] **Step 5:** `npm test -w @swipzen/shared` (o el comando equivalente del repo) en verde. Commit `chore(shared): listas, comunas y vistas para los filtros [D-028]`.

### Task 2: schema, API y seed

**Files:**
- Modify: `apps/api/prisma/schema.prisma`, `apps/api/src/storage/fileRules.ts`, `apps/api/src/modules/files/files.service.ts`, `apps/api/src/modules/employers/employers.service.ts`, `apps/api/src/modules/jobs/jobs.service.ts`, `apps/api/prisma/seed/demo.ts`, `apps/api/tests/helpers/factories.ts` si hace falta
- Create: una carpeta en `apps/api/prisma/migrations/`
- Ya están en la rama: `apps/api/prisma/seed/empresa-horizontal.jpg` (1200 × 400, dice "Dos Faroles") y `empresa-cuadrada.jpg` (800 × 800, dice "Nube Canela")
- Test: `apps/api/tests/schema/constraints.test.ts`, `apps/api/tests/jobs/jobs.test.ts`, `apps/api/tests/employers/profile.test.ts`, `apps/api/tests/files/files.test.ts`, `apps/api/tests/middleware/upload.test.ts`, `apps/api/tests/seed/seed.test.ts`

Columnas:

| Tabla | Columnas |
|---|---|
| `job_offers` | `work_schedule`, `experience_level`, `education_level`, `language` (texto, null); `is_inclusive` (booleano, `false`); `comuna_code` (`Char(5)`, null) |
| `candidate_profiles` | `comuna_code` (`Char(5)`, null) |
| `employer_profiles` | `image_file_id` (uuid único, null, a `files` con Restrict); `image_shape` (enum `ImageShape { WIDE SQUARE }`, null) |
| enum `FileKind` | `COMPANY_IMAGE` |

- [ ] **Step 1:** genera la migración con `prisma migrate dev --create-only` y súmale a mano el `CHECK` `employer_profiles_image_pair`: `(image_file_id IS NULL) = (image_shape IS NULL)`. Un valor nuevo de un enum no se puede usar en la misma transacción que lo crea: la migración no lo usa.
- [ ] **Step 2: tests que fallan.** El `CHECK` rechaza archivo sin forma y forma sin archivo. `POST` y `PUT /employer/jobs` guardan y devuelven los campos nuevos; sin comuna en una presencial, 400 en `comunaCode`; `99999`, 400. `GET /employers/:id` y `/employers/me` traen `imageFileId` e `imageShape`. `COMPANY_IMAGE` se descarga sin sesión y cumple los mismos límites que el logo.
- [ ] **Step 3: código.** `fileRules` y `PUBLIC_KINDS` suman `COMPANY_IMAGE`; `publicFields` y `jobFields`, los campos nuevos.
- [ ] **Step 4: seed.** Las seis ofertas con contrato y jornada de la lista ("Plazo fijo, 6 meses" pasa a `Plazo fijo`; "Media jornada", a contrato `Indefinido` y jornada `Parcial`), experiencia, estudios e idioma creíbles según su texto, una con inclusión, y su comuna (Rancagua `06101`, Santiago `13101`, Quilicura `13125`; la remota, sin comuna). Cada candidato con la comuna de su ciudad. "Logística Dos Faroles" con la imagen horizontal y "Nube Canela Software" con la cuadrada, subidas con `saveUpload` solo si la empresa no tiene una. Los tests del seed comprueban las dos formas, que cada oferta calza con `JobOfferInputSchema` en sus listas y su comuna, y que correrlo dos veces no suma filas.
- [ ] **Step 5:** `npm test` en verde. Commit `chore(shared): columnas, migración y seed para filtros e imagen de empresa [D-028]`.

### Task 3: datos de ejemplo de la web y documentación

**Files:**
- Modify: `apps/web/src/features/demo/demoOffers.ts`, `apps/web/src/features/candidate/sample.ts`, `apps/web/src/features/employer/sample.ts`, `docs/DATA_MODEL.md`, `docs/api/jobs.md`, `docs/api/employers.md`, `docs/api/files.md`

- [ ] **Step 1:** en los datos de ejemplo, imagen de empresa en null, los campos nuevos de `JobOfferPublic` con valores de las listas y contratos de la lista. Nada más de esos archivos cambia: son de los dos carriles.
- [ ] **Step 2:** `DATA_MODEL.md` con las columnas, el enum y el `CHECK`. `jobs.md` con los campos nuevos en la tabla y en los ejemplos; `employers.md` y `files.md` con la imagen, aclarando que subirla llega con B2.1.
- [ ] **Step 3:** `npm run lint`, `npm run typecheck`, `npm test` y `npm run build` completos. Commit `docs(shared): campos nuevos en el modelo y la API [D-028]`.

### Task 4: pedidos del carril A para el mismo `chore(shared)`

- [x] `PROFILE_INCOMPLETE` en C-02 también para el swipe de una cuenta sin perfil (#15).
- [x] `cleanFileName(name, mime)` en `apps/api/src/storage/`, que `saveUpload` usa siempre: sin saltos de línea ni caracteres invisibles, hasta 120 caracteres y con la extensión del tipo real. Un carácter nulo en el nombre ya no da 500.
