# Arquitectura

SwipeZen es un portal de empleo con Match estilo swipe: una web Vue que también se empaqueta como app con Capacitor, una API Express y una base PostgreSQL. El detalle funcional está en [PROPUESTA_TECNICA.md](PROPUESTA_TECNICA.md); los ajustes, en [coordinacion/DECISIONES.md](coordinacion/DECISIONES.md).

```text
[apps/web: Vue 3] ── navegador ──────┐
       └── Capacitor (Android, iOS) ─┤  HTTPS JSON /api/v1
                                     ▼
                   [apps/api: Express 5, un módulo por dominio]
                      │              │               │
                  Prisma 7     StorageProvider     Mailer
                      ▼              ▼               ▼
                 PostgreSQL     disco local     Mailpit o memoria
```

## Monorepo

npm workspaces, sin herramientas extra.

| Paquete | Qué es |
|---|---|
| `packages/shared` (`@swipzen/shared`) | Contratos comunes en Zod: enums, códigos de error, transiciones de la postulación, auth y vistas compartidas. Se exporta por subruta: `@swipzen/shared/common`, `/candidate` y `/employer`. |
| `apps/api` (`@swipzen/api`) | API REST bajo `/api/v1`. |
| `apps/web` (`@swipzen/web`) | SPA Vue 3 con Vite, Pinia y Tailwind. |

`@swipzen/shared` no tiene paso de build: exporta TypeScript directo y lo compilan Vite, Vitest y tsx. Así un cambio en un esquema se ve al tiro en ambos lados.

Hay un solo `.env`, en la raíz. La API lo lee desde `prisma.config.ts` y su configuración; Vite lo lee con `envDir`.

## API

- Un módulo por dominio en `src/modules/`, con capas `routes → controller → service`. La lógica de negocio y Prisma viven en los services.
- Toda entrada se valida con esquemas de `@swipzen/shared`. Los errores salen siempre con el formato y los códigos de C-02.
- El estado de una postulación solo cambia con `applyTransition` (C-01), dentro de una transacción.
- Prisma 7 (D-013): cliente generado en `src/generated/prisma` (fuera de git) y conexión con `@prisma/adapter-pg`.
- Integridad en la base: únicos de la propuesta, índice parcial de un CV vigente por candidato y trigger diferido que impide un Match sin postulación en `MATCH` (D-001). El modelo está en [DATA_MODEL.md](DATA_MODEL.md).

### Cómo se agrega un endpoint

`src/routes.ts` ya registra un router por módulo, así que una tarjeta solo llena el de su módulo:

```ts
// apps/api/src/modules/employers/employers.routes.ts
export const employersRouter = Router()
employersRouter.put('/me', requireRole('EMPLOYER'), validate({ body: EmployerProfileInputSchema }), updateMe)
```

- `requireRole(role)` autentica y revisa el rol: sin sesión responde 401 y con otro rol, 403. En el controller, `currentUser(req)` devuelve `{ id, role }`.
- `validate({ body, query, params })` deja el body validado en `req.body` y la query en `res.locals.query`, porque en Express 5 `req.query` no se puede asignar. Los dos llegan como `any`: anota su tipo con el de `shared` (`const input: LoginInput = req.body`) y no leas `req.query`, que viene sin validar. Para una ruta con `:id` se usa `idParams`: un id mal formado responde 404.
- Los errores se lanzan con `new AppError('CODIGO')` y `errorHandler` les da el formato de C-02. Express 5 también captura los de funciones `async`.
- Para recibir un archivo, `upload(kind)` y luego `saveUpload` (C-06).

### Tests de la API

- `testApp()` crea la app, `loginAs('EMPLOYER')` devuelve `{ userId, profileId, headers }` listo para `.set(headers)`, y las fábricas y `resetDb()` están en `tests/helpers/`.
- Los tests de la API se corren desde `apps/api` o con `npm test`. Desde la raíz, `npx vitest` no carga su configuración, y los helpers se niegan a correr para no tocar la base de desarrollo.
- Dos worktrees que comparten base se pisan. Cada uno puede tener la suya con `DATABASE_URL_TEST` en su `.env`: si no existe se crea sola, y su nombre debe terminar en `_test` (D-019).
- Si dos worktrees comparten la base de desarrollo, dales también el mismo `STORAGE_DIR`, con ruta absoluta. Si no, los archivos que sube uno, incluidos los CV del seed, dan 404 en el otro.

## Web

- `features/candidate` y `features/employer` son de cada carril; `components/ui`, `components/swipe`, layouts, router y el store de auth son comunes.
- Las rutas de cada rol se registran en su propio archivo (`routes.candidate.ts`, `routes.employer.ts`) y el menú se arma desde `meta.nav` (C-07).

## Entornos

| Dónde | Base de datos | Correo | Navegador de E2E |
|---|---|---|---|
| PC con Docker | Postgres 17 (`docker compose`) | Mailpit | Chromium de Playwright |
| Chat de claude.ai en la nube | Postgres del sistema con `npm run db:local` | `MAIL_TRANSPORT=memory` | Chrome del sistema (`PW_CHANNEL=chrome`) |
| CI (GitHub Actions) | Postgres 17 como servicio | memoria | Chromium de Playwright |

Node: 24 en los PCs y en CI (`.nvmrc`); el código corre con Node 22.22.2 o superior (D-018).

## Quién toca qué

La propiedad de cada carpeta, el backlog y las reglas de trabajo están en [agentes/ORQUESTACION.md](agentes/ORQUESTACION.md). Los contratos entre carriles, en [coordinacion/CONTRATOS.md](coordinacion/CONTRATOS.md).
