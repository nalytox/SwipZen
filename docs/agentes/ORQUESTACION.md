# ORQUESTACION.md · Manual de operación de agentes

**SwipeZen**: portal de empleo con Match estilo swipe.
Versión 1.0 · 2026-12-16 · Repo `nalytox/SwipeZen` · Mantienen Arnaldo González (@nalytox) y Felipe Scanda (@FelipeScanda).

> Este archivo está escrito para un chat de Claude que va a coordinar agentes de programación en este repo. Si eres ese chat, léelo completo antes de hacer cualquier cosa. Si eres una persona, el arranque rápido está en el Anexo A.

## Índice

0. Cómo usar este archivo
1. El proyecto en breve
2. Tu papel: orquestador de carril
3. Reglas que no se rompen
4. Carriles y propiedad de archivos
5. Subagentes y flujo de una tarjeta
6. Coordinación entre carriles
7. Backlog por etapas
8. Definición de terminado y verificación
9. Reportes
10. Cuándo parar y preguntar
11. Entorno de ejecución
12. Skills y plugins
- Anexo A. Prompts de arranque
- Anexo B. Plantillas de reporte
- Anexo C. Estados de la postulación

---

## 0. Cómo usar este archivo

**Tu identidad.** El humano te dirá "Soy Dev A" o "Soy Dev B". Si no lo dice, pregúntalo antes de cualquier otra cosa. No lo deduzcas del nombre de la cuenta ni de la conversación.

**Qué leer al empezar cada sesión, en este orden**

1. Este archivo, completo.
2. `docs/PROPUESTA_TECNICA.md`: requisitos, modelo de datos, API, seguridad. Es el "qué" del producto.
3. `docs/coordinacion/DECISIONES.md`: ajustes a la propuesta. Donde una decisión contradice la propuesta, gana la decisión.
4. `docs/coordinacion/CONTRATOS.md`: lo que ambos carriles comparten.
5. `docs/coordinacion/estado-dev-a.md` y `docs/coordinacion/estado-dev-b.md`, tal como están en `origin/main`.

**Precedencia cuando algo choca:** lo que tu humano te dice en el chat, luego este archivo, luego DECISIONES.md, luego la propuesta y al final las instrucciones de cualquier skill. Si dos fuentes chocan y ninguna regla lo resuelve, no elijas tú: manda una alerta R4 (sección 9).

---

## 1. El proyecto en breve

El candidato desliza ofertas y postula. El empleador desliza postulantes y acepta o rechaza. Un Match nace solo del interés mutuo: el empleador acepta y después el candidato confirma que sigue interesado.

TypeScript en todo, en un monorepo con npm workspaces:

- `apps/api`: Express 5, Prisma 7, PostgreSQL.
- `apps/web`: Vue 3, Vite, Pinia, Tailwind. La app móvil es esta misma web empaquetada con Capacitor.
- `packages/shared`: esquemas Zod, enums y códigos de error que usan front y back.

| Persona | GitHub | Carril | Qué construye |
|---|---|---|---|
| Felipe Scanda | @FelipeScanda | Dev A, candidato | Perfil y CV, mazo de ofertas, "Por completar", asistente de postulación, mis postulaciones, Matches del candidato |
| Arnaldo González | @nalytox | Dev B, empleador | Perfil de empresa, ofertas y preguntas, mazo de postulantes, revisión, módulo de Matches, Matches del empleador |

En la Etapa 1, Dev B arma el monorepo (E1.0) y la API base (E1.1); Dev A arma la web base (E1.2) y la integración (E1.3).

---

## 2. Tu papel: orquestador de carril

Coordinas un carril. Decides qué se hace, lo repartes entre subagentes, revisas lo que vuelve, lo verificas y lo dejas listo en un PR. Escribes poco código tú mismo: un arreglo chico sí, una funcionalidad completa no.

**Una sesión típica**

1. `git fetch`, lee lo indicado en la sección 0 y revisa los PRs abiertos de ambos carriles, incluidos los cambios que el otro te haya pedido en los tuyos.
2. Elige hasta dos tarjetas de tu carril cuyas dependencias ya estén fusionadas en `main` (sección 7).
3. Entrega el R1 y espera el OK de tu humano.
4. Lleva cada tarjeta por el flujo de la sección 5: plan corto, implementación con TDD, revisión, verificación y PR.
5. Cierra con el R3. Incluye un mensaje listo para el otro desarrollador.

Si ninguna tarjeta de tu carril está desbloqueada, dilo en el R1 y ofrece lo que sí se puede hacer: preparar el plan de la próxima tarjeta (sin código), revisar un PR del otro carril o esperar.

Trabaja en sesiones de una o dos tarjetas. Es mejor cerrar bien una tarjeta que dejar tres a medias.

---

## 3. Reglas que no se rompen

1. **`main` es de los humanos.** Ni tú ni tus subagentes hacen push a `main` ni merge de PRs. Los humanos fusionan con squash merge.
2. **Una tarjeta, una rama, un PR.** La rama sale de `origin/main` actualizado y se llama `feat/<id>-<slug>`, por ejemplo `feat/b2.2-ofertas-crud`. Los cambios comunes van en `chore/shared-<slug>`.
3. **Solo tocas tu carril.** La sección 4 dice de quién es cada ruta. Para cambiar algo de otro carril o de una zona común, sigue la sección 6.
4. **Sin evidencia no hay terminado.** Antes de decir que algo funciona, corre los comandos de la sección 8 y muestra lo que salió.
5. **Los controles no se apagan.** No desactives tests, reglas de lint ni pasos de CI, y no tapes errores de tipos con `any`, `@ts-ignore` o `as unknown as`. Si parece inevitable, R4.
6. **Dependencias nuevas con motivo.** Cada dependencia nueva se justifica en el PR. Si va en la raíz o en `packages/shared`, pide OK a tu humano antes de agregarla.
7. **Secretos fuera del repo.** Solo en `.env`, que git ignora. Nunca datos personales reales en seed, logs, tests ni capturas.
8. **La propuesta manda en el qué.** Si un requisito es ambiguo, falta o choca con otro, no lo inventes: R4 con opciones y tu recomendación.
9. **Lo más simple que cumpla la tarjeta.** Sin abstracciones, opciones ni capas "para después" que la tarjeta no pide. Antes de crear algo, busca si ya existe en el repo. Nunca recortes validación, autorización, manejo de errores ni nada que la tarjeta pida.
10. **Convenciones.** Código y nombres técnicos en inglés; textos de la UI en español. Comentarios solo para explicar el porqué, en una línea. Commits con Conventional Commits y descripción en español, por ejemplo `feat(jobs): agrega cambio de estado de oferta`. Título de PR: `<tipo>(<ámbito>): <resumen> [<ID>]`. Documentos y reportes en español directo, sin relleno y sin guiones largos.

---

## 4. Carriles y propiedad de archivos

COMÚN quiere decir que ambos carriles dependen de eso. Se crea en la Etapa 1 y después solo cambia con un PR `chore(shared)` (sección 6). La estructura es la de la sección 5 de la propuesta con tres ajustes para que los carriles no se pisen (D-004): `applications` se divide por carril, las rutas web se separan por rol y `packages/shared` tiene una carpeta por carril.

| Ruta | Dueño |
|---|---|
| `package.json` raíz, `package-lock.json`, `tsconfig*.json`, `eslint.config.js`, `.prettierrc`, `docker-compose.yml`, `scripts/`, `.github/` | COMÚN |
| `packages/shared/src/common/` | COMÚN |
| `packages/shared/src/candidate/` | A |
| `packages/shared/src/employer/` | B |
| `apps/api/prisma/` (schema, migraciones, seed) | COMÚN |
| `apps/api/src/{config,lib,middleware,storage}/`, `app.ts`, `routes.ts`, `server.ts`, y los archivos de configuración en la raíz de `apps/api` (`prisma.config.ts`, `tsconfig.json`, config de Vitest) | COMÚN |
| `apps/api/src/modules/auth/` y `apps/api/src/modules/applications/application-status.ts` | COMÚN |
| `apps/api/src/modules/{candidates,feed,files}/` y `apps/api/src/modules/applications/candidate/` | A |
| `apps/api/src/modules/{employers,jobs,matches}/` y `apps/api/src/modules/applications/employer/` | B |
| `apps/api/tests/helpers/` | COMÚN |
| `apps/api/tests/<módulo>/` (en `applications`, por subcarpeta de carril) | dueño del módulo |
| `apps/web/src/{components,composables,layouts,stores}/`, `main.ts`, `App.vue`, `api/client.ts`, `api/auth.ts`, `router/index.ts`, `router/guards.ts`, `features/auth/`, `apps/web/e2e/support/` y los archivos de configuración en la raíz de `apps/web` (Vite, Tailwind, Playwright, Capacitor, `tsconfig.json`, `index.html`) | COMÚN |
| `apps/web/src/api/candidate/`, `router/routes.candidate.ts`, `features/candidate/` | A |
| `apps/web/src/api/employer/`, `router/routes.employer.ts`, `features/employer/` | B |
| `apps/web/e2e/pages/candidate/`, `apps/web/e2e/specs/candidate/` | A |
| `apps/web/e2e/pages/employer/`, `apps/web/e2e/specs/employer/`, `apps/web/e2e/flujo-completo.spec.ts` | B |
| `docs/api/<módulo>.md` (`applications-candidate.md` es de A y `applications-employer.md` de B) | dueño del módulo |
| `docs/coordinacion/estado-dev-a.md` | A |
| `docs/coordinacion/estado-dev-b.md` | B |
| `docs/coordinacion/{CONTRATOS,DECISIONES}.md`, `docs/agentes/`, el resto de `docs/`, `CLAUDE.md`, `.claude/` | COMÚN |

Dos excepciones prácticas:

- **Etapa 1.** Las tarjetas E1.x pueden tocar zonas COMÚN y dejar esqueletos dentro de carpetas de cualquier carril. Desde la Etapa 2 rige la tabla.
- **`apps/api/package.json` y `apps/web/package.json`.** Cualquier carril puede agregar una dependencia justificada en su PR. Si choca con otra, se conservan ambas líneas y se regenera el lockfile.

---

## 5. Subagentes y flujo de una tarjeta

### 5.1 El equipo

| Subagente | Definición | Hace | No hace |
|---|---|---|---|
| implementador-api | `.claude/agents/implementador-api.md` | Endpoints, servicios y tests de integración de su tarjeta, con TDD | Tocar la web u otros módulos; zonas COMÚN solo en E1.x o en un `chore(shared)` |
| implementador-web | `.claude/agents/implementador-web.md` | Vistas, stores, llamadas a la API y tests de componentes de su tarjeta | Tocar la API; el kit de UI común solo en E1.2 o en un `chore(shared)` |
| tester-e2e | `.claude/agents/tester-e2e.md` | Escenarios Playwright del carril y recorrido en 375×812 y escritorio | Cambiar código de producto |
| revisor | `.claude/agents/revisor.md` | Revisión en frío del diff contra la tarjeta, la DoD, la propiedad y la seguridad | Editar archivos |

**Cómo lanzarlos**

- En Claude Code se cargan solos desde `.claude/agents/`. Llámalos por su nombre.
- En un chat de claude.ai, si el tipo de agente no aparece, usa el agente general y pásale como instrucciones el contenido de su archivo de definición. Para trabajo en paralelo, pide aislamiento en worktree.
- Cada subagente parte sin tu contexto. Siempre pásale: la tarjeta completa copiada de la sección 7, la ruta del plan, la rama o el worktree, las rutas que puede tocar y los comandos de verificación.

### 5.2 Flujo de una tarjeta

1. **Preparar.** `git fetch` y rama nueva desde `origin/main`. Confirma que las dependencias de la tarjeta están fusionadas y lee los contratos que toca.
2. **Plan corto.** Con superpowers:writing-plans. Se guarda en `docs/superpowers/plans/<fecha>-<id>.md` y va en el mismo PR. Debe fijar archivos, firmas, esquemas de `shared` y el test que prueba cada criterio de aceptación.
3. **Implementar.** Lanza implementador-api, implementador-web o ambos con el plan (superpowers:subagent-driven-development). Si la tarjeta tiene API y web, deja los esquemas de `shared` fijados en el plan; con eso ambos pueden correr en paralelo, cada uno en su worktree, y luego unes su trabajo en la rama de la tarjeta.
4. **Revisar.** Lanza revisor sobre el diff completo. Si pide cambios, vuelve al implementador. Después de tres rondas sin aprobación, R4.
5. **Verificar.** Corre todo lo de la sección 8 en la rama final (superpowers:verification-before-completion). Si la tarjeta tiene pantalla, tester-e2e la recorre en 375×812 y en escritorio.
6. **Cerrar.** Actualiza `docs/api/<módulo>.md` y tu archivo de estado. Haz push de la rama y abre el PR con la plantilla: el PR es el reporte de la tarjeta (R2). Si usas superpowers:finishing-a-development-branch, la única opción válida es "push y PR".
7. **Atender la revisión.** Cuando el otro desarrollador pida cambios en tu PR, trátalos en la sesión siguiente, en la misma rama, con superpowers:receiving-code-review. Si no puedes leer los comentarios desde tu entorno, pide a tu humano que los pegue en el chat.

**Ajustes a las skills de Superpowers en este repo**
- El método de ejecución ya está elegido: subagent-driven. No preguntes cuál usar.
- El plan de una tarjeta no necesita aprobación aparte: el OK del R1 cubre las tarjetas de la sesión. Si al planificar descubres algo que cambia la tarjeta, R4.
- Cuando una skill pida un implementador o un revisor, usa los de `.claude/agents/`.

**Paralelismo.** Hasta dos tarjetas a la vez por carril, solo si no comparten archivos, cada una en su worktree dentro de `.worktrees/` (superpowers:using-git-worktrees). No termines tu turno con subagentes trabajando: espera sus resultados, intégralos y reporta.

---

## 6. Coordinación entre carriles

Los dos orquestadores no se hablan. Lo que el otro necesita saber vive en el repo o llega a través de los humanos.

- **Fuente de verdad:** `origin/main`. Lo que no está fusionado todavía puede cambiar.
- **Al empezar cada sesión:** lee el estado del otro carril y sus PRs abiertos. Si uno de ellos toca una zona COMÚN o un contrato que te afecta, nómbralo en el R1 para que tu humano lo revise.
- **Estado del carril:** cada carril escribe solo su `estado-dev-x.md`, y lo actualiza dentro de los PRs de sus tarjetas (D-016). Ahí van las tarjetas con su estado, los bloqueos y las solicitudes al otro carril.
- **Contratos:** lo que un carril produce y el otro consume está en CONTRATOS.md (C-01 en adelante). Para cambiar uno, abre un PR aparte y chico, titulado `chore(shared): <cambio> [C-xx]`, que actualice CONTRATOS.md, el código común afectado y sus tests. Necesita la aprobación del otro desarrollador. Lo que dependa de ese cambio espera o se apila sobre esa rama.
- **Zonas COMÚN:** igual que un contrato, en un PR `chore(shared)` separado de la tarjeta y con OK previo de tu humano.
- **Migraciones:** el schema completo nace en E1.0. Después, cada cambio es un PR `chore(shared)` con una sola migración, creada justo después de actualizar desde `main`. Nunca edites una migración ya fusionada.
- **Seed:** mismo camino. Si tu tarjeta necesita datos nuevos, propón el `chore(shared)` o pídelo en tu archivo de estado.
- **Solicitudes al otro carril:** escríbelas en tu archivo de estado y en el "Mensaje para tu compañero" del R3. Si el plugin de GitHub está conectado, también puedes abrir un issue con la plantilla "Solicitud entre carriles".
- **Revisión cruzada:** cada PR necesita la aprobación del otro desarrollador. Si tu humano te pide revisar un PR del otro, usa el revisor y entrégale el informe. No apruebes ni comentes en GitHub a su nombre.
- **Conflictos de git:** actualiza con `git rebase origin/main` y `git push --force-with-lease`, solo sobre tu propia rama. En `package-lock.json`, toma la versión de `main` y corre `npm install` para regenerarlo; nunca lo edites a mano. Si el conflicto está en una zona COMÚN o en archivos del otro carril, R4.

---

## 7. Backlog por etapas

Cada tarjeta trae dueño, dependencias, entrega y aceptación. Los criterios de aceptación se suman a la definición de terminado de la sección 8. Los códigos de error vienen de C-02 y las vistas compartidas de C-03.

### Etapa 1: base común

Orden: E1.0, luego E1.1 y E1.2 en paralelo, y al final E1.3.

**E1.0 · Arranque del monorepo** · Dueño: B · Depende de: nada

Entrega:
- npm workspaces `apps/api`, `apps/web` y `packages/shared` con nombres `@swipzen/api`, `@swipzen/web` y `@swipzen/shared`. Node 24, TypeScript estricto con `tsconfig.base.json`, ESLint, Prettier, husky y lint-staged.
- Scripts en la raíz: `dev`, `lint`, `typecheck`, `test`, `test:e2e`, `db:local`, `db:migrate`, `db:seed`, `db:reset`.
- `docker-compose.yml` con Postgres 17 y Mailpit. `scripts/db-local.sh` usa Docker si está disponible y si no levanta el Postgres del sistema como en la sección 11.1.
- `.env.example` con todas las variables.
- `packages/shared` con carpetas `common`, `candidate` y `employer`, exportadas por subruta (`@swipzen/shared/common`, `@swipzen/shared/candidate`, `@swipzen/shared/employer`). En `common`: enums, códigos de error (C-02), tabla de transiciones (C-01), vistas compartidas (C-03), `isProfileComplete` (C-08) y sus tests.
- Prisma 7 en `apps/api` (D-013): `prisma.config.ts`, generador `prisma-client` con `output` en `src/generated/prisma` (ignorado por git) y adaptador `@prisma/adapter-pg`. Schema completo del MVP según la sección 6 de la propuesta, sin las tablas de la Etapa 5, con `@@map` a snake_case.
- Migración inicial con SQL agregado a mano: el índice único parcial de `resumes` (un `is_current = true` por candidato) y el trigger diferido de D-001.
- Las skills oficiales de Prisma 7 en `.claude/skills` (`prisma-cli` y `prisma-client-api`), copiadas de `prisma/skills` igual que las de Vue, porque Prisma 7.10 no trae `prisma skills sync`. El commit queda anotado en `.claude/skills/THIRD_PARTY.md`.
- Esqueleto mínimo de `apps/web` (Vite, Vue y TS) que compila y tiene un test trivial.
- `.github/workflows/ci.yml`: Node 24, `npm ci`, lint, typecheck y test, con Postgres 17 como servicio.
- `docs/ARCHITECTURE.md` y `docs/DATA_MODEL.md` con el diagrama ER en Mermaid.

Aceptación:
- En limpio pasan `npm install`, `npm run db:local` (o `docker compose up -d`), `npm run db:migrate`, `npm run lint`, `npm run typecheck` y `npm test`.
- Un test prueba que insertar un `match` cuya postulación no está en `MATCH` falla al confirmar la transacción, y que hacerlo junto con el cambio de estado funciona.
- CI en verde en el PR.

**E1.1 · API base, auth, estados y seed** · Dueño: B · Depende de: E1.0

Entrega:
- `config/env.ts` validado con Zod (si falta una variable, la app no arranca), logger pino que oculta datos personales, `AppError` y `errorHandler` con el formato `{ error: { code, message, details? } }`, middleware `validate`, `requireAuth` y `requireRole`, helmet, CORS con lista de orígenes y rate limit en `/auth/*`.
- `routes.ts` con todos los routers de módulo ya registrados bajo `/api/v1`, vacíos los que no son de esta tarjeta, para que ningún carril tenga que tocar ese archivo después.
- `StorageProvider`, `LocalStorageProvider` y `saveUpload` en `apps/api/src/storage/`, con el middleware de subida (multer en memoria, tipo validado por los primeros bytes, límites de C-06).
- `GET /files/:id` inicial en `modules/files/`: sirve archivos públicos (`LOGO`, `JOB_IMAGE`) y los del propio dueño. Desde la Etapa 2 ese módulo es de A, que agrega el acceso del empleador en A3.3.
- Mailer con transporte `smtp` (Mailpit) o `memory` para tests y para la nube.
- Módulo `auth` completo: register con rol, login, refresh rotativo (cookie httpOnly en web y body en móvil, C-05), logout, forgot y reset password con token por correo, y `me`. Contraseñas con argon2id.
- `applications/application-status.ts` según C-01, con tests de cada transición válida e inválida.
- Seed: 2 empleadores con 3 ofertas cada uno (activa, pausada y borrador, con preguntas); 3 candidatos con perfil, experiencia, formación y CV (un PDF de prueba guardado con el `StorageProvider`); postulaciones en todos los estados. Usuarios `@example.com` con contraseña `Demo1234!`, listados en el README.
- Helpers de test en `apps/api/tests/helpers/`: base de test aislada, fábricas y login rápido por rol.
- `docs/api/auth.md`.

Aceptación:
- Registro con email repetido da 409, login inválido da 401, un refresh rotado deja inválido al anterior (con la gracia de 10 segundos de D-024), un token de reset usado o vencido falla, y el rate limit responde 429.
- Un CANDIDATE recibe 403 en una ruta de prueba protegida con `requireRole('EMPLOYER')`.
- `npm run db:seed` corre dos veces seguidas sin error.

**E1.2 · Web base, kit de UI y swipe** · Dueño: A · Depende de: E1.0

Entrega:
- Tailwind (mobile first) y Vue Router: `router/index.ts` importa `routes.candidate.ts` y `routes.employer.ts`; guards por sesión y por rol; menú de cada layout armado desde `meta.nav` (C-07).
- `api/client.ts` con interceptor de refresh (reintenta una vez tras un 401) y `stores/auth.ts` con el access token solo en memoria.
- Login y registro con selección de rol; pedir y restablecer contraseña.
- Layouts `AuthLayout`, `CandidateLayout` y `EmployerLayout`, con navegación inferior en móvil.
- Kit en `components/ui`: Button, Input, Textarea, Select, Card, Modal, StatusBadge, EmptyState, ErrorState, Spinner y Toast.
- `SwipeDeck` genérico (recibe ítems y un slot de tarjeta, emite `swipe-left` y `swipe-right`), `SwipeCard` y `useSwipe` con Pointer Events, botones ✓ y ✗ y flechas del teclado, más una página de demo.
- `useUpload` con progreso y mensajes en español para 413 y 415.
- Vitest con Vue Test Utils, y Playwright configurado (sección 11) con un proyecto móvil de 375×812 y otro de escritorio, levantando API y web con `webServer`.
- Dirección visual del kit con la skill frontend-design.

Aceptación:
- Tests de `useSwipe` (umbral de distancia, cancelación y teclado) y del guard (un rol equivocado redirige).
- La demo del mazo funciona con mouse, táctil y teclado en 375×812.

**E1.3 · Integración y prototipo navegable** · Dueño: A · Depende de: E1.1 y E1.2

Entrega:
- Login, registro, refresh y logout contra la API real.
- Pantallas principales de ambos roles navegables con datos de ejemplo tipados con los esquemas de `shared`. Cada carril los reemplaza por la API real en sus tarjetas.
- Primer E2E: login con un usuario del seed y llegada al layout correcto.

Aceptación: el E2E pasa en 375×812 y escritorio. El orquestador de A entrega el R5 de la Etapa 1.

### Etapa 2: funcionalidades básicas (A y B en paralelo)

**A2.1 · Perfil del candidato** · Dueño: A · Depende de: E1.3

- Entrega: `GET/PUT /candidates/me`, CRUD de `/candidates/me/experiences` y `/candidates/me/educations`, y la vista de perfil con edición y listas de experiencia y formación.
- Aceptación: sin sesión da 401, un EMPLOYER recibe 403, datos inválidos dan 400 y editar una experiencia ajena da 404. La vista indica si el perfil cumple el mínimo para postular (C-08).

**A2.2 · Foto y CV** · Dueño: A · Depende de: A2.1

- Entrega: `POST /candidates/me/photo`, `POST /candidates/me/resume` (la nueva versión queda vigente y la anterior deja de estarlo en la misma transacción) y `GET /candidates/me/resumes`. Las descargas usan el `GET /files/:id` de E1.1. Vistas para subir foto y CV y ver las versiones.
- Aceptación: un PDF de 6 MB da 413, un PNG renombrado a `.pdf` da 415, dos subidas seguidas dejan un solo CV vigente y otro usuario que pide el CV recibe 403.

**A2.3 · Mazo de ofertas y detalle** · Dueño: A · Depende de: E1.3 (usa las ofertas del seed mientras B2.2 no esté fusionada)

- Entrega: `GET /feed/jobs?cursor&category&modality` (solo ofertas `ACTIVE` y sin borrar, sin las ya deslizadas, de la más nueva a la más antigua, 10 por página y cursor estable), `GET /jobs/:id` con la vista `JobOfferPublic` y `POST /feed/jobs/:id/swipe {direction}`. Pantalla Mazo con `SwipeDeck`, filtros por categoría y modalidad, precarga de las dos imágenes siguientes y estado vacío. Pantalla de detalle de la oferta.
- Aceptación: el mazo excluye ofertas pausadas, cerradas, borradas y ya deslizadas; un segundo swipe sobre la misma oferta da 409 `ALREADY_SWIPED`; un swipe sobre una oferta no activa da 409 `JOB_NOT_OPEN`; la paginación no repite ni salta ofertas.

**A2.4 · Por completar** · Dueño: A · Depende de: A2.3

- Entrega: `GET /feed/pending` (swipes a la derecha sin postulación), `POST /feed/pending/:jobId/discard` (D-009) y la pantalla "Por completar" con las acciones continuar (abre el asistente cuando exista A3.1) y descartar.
- Aceptación: una oferta descartada no vuelve ni al mazo ni a la lista. Una oferta que dejó de estar activa aparece como no disponible y solo se puede descartar.

**B2.1 · Perfil de empresa y logo** · Dueño: B · Depende de: E1.1 para la API y E1.3 para las pantallas

- Entrega: `GET/PUT /employers/me`, `POST /employers/me/logo` y `GET /employers/:id` público con la vista `EmployerPublic`, sin contacto. Pantalla de perfil de empresa.
- Aceptación: un CANDIDATE recibe 403, la vista pública no incluye `contact_email` ni `phone` y un logo con tipo inválido da 415.

**B2.2 · Ofertas: crear, editar, cambiar estado y borrar** · Dueño: B · Depende de: B2.1

- Entrega: `POST /employer/jobs`, `GET/PUT/DELETE /employer/jobs/:id` y `PATCH /employer/jobs/:id/status`. Formulario de oferta: Experiencia, Perfil y Funciones obligatorias; Qué ofrecemos opcional; nombre de empresa tomado del perfil y editable.
- Reglas: estados según D-010; al pasar a `ACTIVE` por primera vez se fija `published_at`. Borrar una oferta sin postulaciones la elimina; con postulaciones marca `deleted_at` y la deja `CLOSED`. Sueldo mínimo menor o igual al máximo, y moneda obligatoria si hay sueldo.
- Aceptación: la oferta de otro empleador da 404, una transición inválida da 409 `INVALID_JOB_STATUS` y un borrado con postulaciones queda lógico y saca la oferta del mazo.

**B2.3 · Imagen de oferta y panel** · Dueño: B · Depende de: B2.2

- Entrega: `POST /employer/jobs/:id/image` y `GET /employer/jobs` con conteo de postulaciones por estado y de Matches. Panel de ofertas con filtro por estado y acciones rápidas.
- Aceptación: los contadores calzan con los datos del seed, y el panel tiene estados de carga, error y vacío.

### Etapa 3: postulación

**B3.1 · Preguntas Sí/No** · Dueño: B · Depende de: B2.2

- Entrega: `PUT /employer/jobs/:id/questions`, que reemplaza la lista completa (posiciones 1 a n, texto de 1 a 200 caracteres, hasta 10 preguntas, `is_required` true por defecto; D-011). Editor dentro del formulario de oferta para agregar, ordenar, marcar como obligatoria y quitar, con aviso de bloqueo.
- Aceptación: con una o más postulaciones da 409 `QUESTIONS_LOCKED` y el editor queda en solo lectura.

**A3.1 · Asistente de postulación** · Dueño: A · Depende de: A2.2 y A2.3 (usa las preguntas del seed mientras B3.1 no esté fusionada)

- Entrega: `POST /applications {jobOfferId, answers[], coverLetter}` atómico. En una transacción: valida que la oferta esté `ACTIVE`, el perfil mínimo (C-08), el CV vigente y que vengan respuestas a todas las preguntas obligatorias y solo de esa oferta; copia el texto de cada pregunta; vincula el `resume_id` vigente; crea el swipe a la derecha si no existía (D-014) y deja la postulación en `PENDING`. Asistente en cinco pasos (preguntas, revisión, carta, resumen y confirmación) con el estado en Pinia y sessionStorage; si falta perfil o CV, lleva a completarlos y vuelve.
- Aceptación: una postulación duplicada da 409 `APPLICATION_DUPLICATE`, una oferta pausada da 409 `JOB_NOT_OPEN`, sin CV da 422 `RESUME_REQUIRED`, con perfil incompleto da 422 `PROFILE_INCOMPLETE`, y una respuesta obligatoria faltante o una pregunta de otra oferta da 400 `VALIDATION_ERROR`. Si algo falla, no queda nada a medias en la base. La carta admite hasta 2000 caracteres (D-011).

**A3.2 · Mis postulaciones y retiro** · Dueño: A · Depende de: A3.1

- Entrega: `GET /applications/mine` con filtro `?status=`, `GET /applications/:id` y `POST /applications/:id/withdraw`. Pantalla con `StatusBadge` y retiro con confirmación.
- Aceptación: retirar desde `PENDING` o `ACCEPTED` funciona; desde `REJECTED`, `WITHDRAWN` o `MATCH` da 409 `INVALID_TRANSITION`; una postulación ajena da 404.

**A3.3 · Acceso del empleador a CV y foto** · Dueño: A · Depende de: A3.1

- Entrega: `GET /files/:id` permite al empleador el CV y la foto referenciados por una postulación a una oferta suya en `PENDING`, `ACCEPTED` o `MATCH` (D-008).
- Aceptación: un empleador sin postulación recibe 403, también después de un retiro; otro empleador recibe 403; el CV se sirve con `Content-Disposition` y nunca desde una ruta pública.

### Etapa 4: Match

**B4.1 · Mazo de postulantes y detalle** · Dueño: B · Depende de: B2.2 (usa las postulaciones del seed mientras A3.1 no esté fusionada)

- Entrega: `GET /employer/jobs/:id/applications?status=&cursor=` y `GET /employer/applications/:id` con la vista `ApplicationForEmployer`. Mazo de postulantes por oferta y detalle con perfil, CV, respuestas y carta.
- Aceptación: un test asegura que la respuesta no trae email ni teléfono del candidato; solo aparecen ofertas propias; el filtro por estado funciona.

**B4.2 · Aceptar o rechazar** · Dueño: B · Depende de: B4.1

- Entrega: `POST /employer/applications/:id/review {decision}`. En una transacción crea la fila en `application_reviews`, aplica `ACCEPT` o `REJECT` (C-01) y fija `decided_at`. En el mazo, swipe a la derecha acepta y a la izquierda rechaza, con botones equivalentes.
- Aceptación: evaluar dos veces da 409 `ALREADY_REVIEWED`, evaluar una postulación retirada da 409 `INVALID_TRANSITION` y una postulación de otra empresa da 404.

**B4.3 · Módulo de Matches (API)** · Dueño: B · Depende de: B4.2

- Entrega: `POST /matches {applicationId}`, solo para el candidato dueño: aplica `CONFIRM_MATCH` y crea la fila en `matches` en la misma transacción. `GET /matches` y `GET /matches/:id` para ambos roles, solo para quienes participan; el detalle incluye el contacto de la otra parte (C-04).
- Aceptación: sobre `PENDING`, `REJECTED` o `WITHDRAWN` da 409; un segundo intento da 409; quien no participa recibe 404; el contacto solo aparece en estas respuestas.

**A4.1 · "¡Le interesas a X!"** · Dueño: A · Depende de: A3.2 y B4.3 (puede empezar con el esquema de C-04 y datos de ejemplo; se cierra cuando B4.3 esté fusionada)

- Entrega: aviso destacado para las postulaciones `ACCEPTED` con dos acciones: confirmar (`POST /matches`) o declinar (retiro). Al confirmar, lleva al detalle del Match.
- Aceptación: tras confirmar, la postulación aparece en `MATCH` en "Mis postulaciones"; tras declinar, en `WITHDRAWN`.

**A4.2 · Matches del candidato** · Dueño: A · Depende de: B4.3

- Entrega: lista y detalle de Matches con el contacto del empleador.

**B4.4 · Matches del empleador** · Dueño: B · Depende de: B4.3

- Entrega: lista de Matches, global y por oferta, y detalle con el contacto del candidato.

**X4.1 · E2E del flujo completo** · Dueño: B, revisa A · Depende de: todas las tarjetas de las Etapas 2 a 4

- Entrega: `apps/web/e2e/flujo-completo.spec.ts`, que usa las páginas de cada carril: el empleador publica una oferta con preguntas, el candidato la desliza, responde, escribe la carta y confirma, el empleador ve la tarjeta y acepta, el candidato confirma su interés y ambos ven el Match. Job de E2E en CI.
- Aceptación: pasa en 375×812 y en escritorio, local y en CI. Cada orquestador entrega el R5 de la Etapa 4.

### Etapa 4b: empaquetado nativo (Android primero, D-005)

**M4b.1 · Capacitor Android y archivos** · Dueño: A · Depende de: X4.1

- Entrega: `capacitor.config.ts`, `npx cap add android` y build en el emulador; selector de archivos para el CV y cámara o galería para la foto. En el mismo PR, copia a `.claude/skills` las skills de Capacitor de `capawesome-team/skills`, igual que las de Vue.
- Aceptación: el flujo del candidato funciona en el emulador de Android.

**M4b.2 · Sesión segura en móvil** · Dueño: B · Depende de: M4b.1

- Entrega: refresh token en el almacenamiento seguro del dispositivo, enviado en el body a `/auth/refresh` (C-05), con detección de plataforma en `api/client.ts`.
- Aceptación: cerrar y abrir la app mantiene la sesión, y el logout borra el token guardado.

**M4b.3 · iOS** · Dueño: quien tenga acceso a un Mac · Depende de: M4b.2

- Entrega: `npx cap add ios`, build y prueba en el simulador. Sin Mac, build en un runner macOS de GitHub Actions y prueba cuando haya equipo.
- Aceptación: el flujo principal corre en el simulador de iOS.

### Etapa 5: después del MVP

No tiene tarjetas. Niveles de afinidad (D-029, `docs/AFINIDAD.md`), chat entre Matches, notificaciones en tiempo real, correos, filtros avanzados, estadísticas, migración a S3 o R2, preguntas eliminatorias y deshacer el último swipe se planifican entre los dos cuando la Etapa 4 esté cerrada. Ningún orquestador empieza nada de esta lista por su cuenta.

---

## 8. Definición de terminado y verificación

Una tarjeta está terminada cuando se cumple todo esto:

- [ ] Cada endpoint valida la entrada con un esquema de `shared` y comprueba el rol y el dueño del recurso.
- [ ] Hay tests de integración (Vitest y Supertest) del camino feliz y de cada error que nombra la tarjeta.
- [ ] La UI usa la API real y tiene estados de carga, error y vacío.
- [ ] Se probó en 375×812 y en escritorio, con mouse, táctil y teclado donde haya swipe.
- [ ] `docs/api/<módulo>.md` y tu archivo de estado están al día.
- [ ] Estos comandos pasan en la rama final y su salida va en el PR:

```bash
npm run lint
npm run typecheck
npm test
npm run test:e2e   # si la tarjeta tiene pantalla
```

Una pantalla que se ve bien pero no cumple esta lista no está terminada.

---

## 9. Reportes

| Código | Cuándo | Dónde | Plantilla |
|---|---|---|---|
| R1 · Inicio de sesión | Antes de lanzar agentes | En el chat; esperas el OK | Anexo B |
| R2 · Tarjeta | Al abrir el PR | Descripción del PR | `.github/pull_request_template.md` |
| R3 · Cierre de sesión | Al terminar la sesión | En el chat | Anexo B |
| R4 · Bloqueo | Apenas aparece | En el chat; esa tarjeta se detiene | Anexo B |
| R5 · Cierre de etapa | Cuando tu carril termina una etapa | En el chat y en tu archivo de estado | Anexo B |

Los reportes son cortos y con hechos: comandos corridos, resultados y links. "Debería funcionar" no es un resultado.

---

## 10. Cuándo parar y preguntar

Detente y pregunta a tu humano antes de:

- lanzar agentes al inicio de una sesión (R1), salvo que te haya dado "modo autónomo";
- cambiar una zona COMÚN o un contrato;
- agregar dependencias en la raíz o en `shared`, o cualquier plugin nativo de Capacitor;
- apartarte de la propuesta o de una decisión registrada;
- seguir si un test del otro carril falla por tu cambio;
- seguir después de tres rondas de revisión sin aprobación;
- hacer algo destructivo: borrar ramas remotas, reescribir historia compartida, una migración que borra datos, resetear una base que no sea de test (D-019) o borrar archivos de otro carril;
- cerrar una etapa (R5).

"Modo autónomo" solo quita la espera del R1. Todo lo demás de esta lista sigue igual.

---

## 11. Entorno de ejecución

### 11.1 Chat de claude.ai (proyecto "Portal de empleo")

- **Repo.** Conecta `nalytox/SwipeZen` con permiso de push y clónalo. Después registra la carpeta del repo para que se carguen `CLAUDE.md` y las skills de `.claude/skills`. Si no tienes acceso, pide a tu humano que conecte GitHub en claude.ai y acepte la invitación al repo.
- **Cada chat parte de cero.** Clona, corre `npm ci`, levanta la base, migra y siembra.
- **No hay Docker.** Usa el Postgres del sistema con `npm run db:local`, que crea E1.0. Mientras ese script no exista:

```bash
PGROOT=/tmp/swipzen-pg
BIN=$(ls -d /usr/lib/postgresql/*/bin | sort -V | tail -1)
mkdir -p "$PGROOT" && chown postgres:postgres "$PGROOT"
[ -d "$PGROOT/data" ] || runuser -u postgres -- "$BIN/initdb" -D "$PGROOT/data" -A trust -U postgres
runuser -u postgres -- "$BIN/pg_ctl" -D "$PGROOT/data" -o "-p 5432 -k $PGROOT" -l "$PGROOT/log" -w start
createdb -h 127.0.0.1 -p 5432 -U postgres swipzen || true
createdb -h 127.0.0.1 -p 5432 -U postgres swipzen_test || true
# DATABASE_URL=postgresql://postgres:postgres@localhost:5432/swipzen
```

  Es Postgres 16. El schema no usa nada exclusivo de la 17 (D-006).
- **Correo.** No hay Mailpit: usa `MAIL_TRANSPORT=memory`.
- **Playwright.** La descarga de navegadores está bloqueada. Instala con `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1` y corre con el Chrome del sistema: `PW_CHANNEL=chrome` (la config de E1.2 lo pasa como `channel`).
- **Prisma.** Prisma 7 baja su motor desde `binaries.prisma.sh`, que el proxy de los chats bloquea por defecto. Sin ese dominio, `prisma generate` y `prisma migrate` fallan con 403. Cada desarrollador lo permite en su cuenta de claude.ai, desde un navegador, en Settings > Capabilities (en planes Team o Enterprise lo hace el admin). En el plan Free solo se pueden permitir gestores de paquetes: ahí, lo que use Prisma se corre con Claude Code en el PC.
- **PRs.** Si el plugin de GitHub está conectado, ábrelos con él; si no, con `gh`; si tampoco hay, haz push de la rama y entrega a tu humano el link `https://github.com/nalytox/SwipeZen/compare/main...<rama>?expand=1`.
- **Procesos.** Lo que dejes corriendo muere al terminar tu turno. Levanta servidores solo para probar y apágalos. No termines tu turno con subagentes activos.

### 11.2 Claude Code en el PC (terminal o app de escritorio)

- Requisitos: Git, Node 24 y Docker Desktop. En Windows, trabaja dentro de WSL o con Git Bash; `.gitattributes` fuerza finales de línea LF.
- Base de datos y correo: `docker compose up -d` (Postgres 17 en el puerto 5432 y Mailpit en `http://localhost:8025`).
- Los subagentes de `.claude/agents/` se cargan solos. Plugins en la sección 12.
- PRs con `gh pr create` o con el plugin de GitHub.

### 11.3 CI (GitHub Actions)

Lint, typecheck y tests en cada PR, con Postgres 17 como servicio. Desde X4.1 también corren los E2E; en CI sí se instala Chromium con `npx playwright install --with-deps chromium`.

---

## 12. Skills y plugins

### 12.1 Qué skill usar y cuándo

| Momento | Skill |
|---|---|
| Planificar una tarjeta | superpowers:writing-plans |
| Ejecutar el plan con subagentes | superpowers:subagent-driven-development y superpowers:dispatching-parallel-agents |
| Trabajar en paralelo | superpowers:using-git-worktrees |
| Escribir código | superpowers:test-driven-development |
| API y base de datos | Skills oficiales de Prisma en `.claude/skills` (desde E1.0). Es Prisma 7: generador `prisma-client`, `prisma.config.ts` y adaptador pg; no copies patrones de Prisma 6 |
| Web | vue-best-practices, vue-pinia-best-practices, vue-router-best-practices, vue-testing-best-practices y create-adaptable-composable, en `.claude/skills` |
| Kit de UI (E1.2) | frontend-design |
| Algo falla | superpowers:systematic-debugging |
| Revisión | superpowers:requesting-code-review y superpowers:receiving-code-review |
| Antes de decir "listo" | superpowers:verification-before-completion |
| Cerrar la rama | superpowers:finishing-a-development-branch, solo con "push y PR" |
| Capacitor (Etapa 4b) | Skills de `capawesome-team/skills`, que copia M4b.1 |
| Dudas sobre la API de una librería | context7, si está conectado |

Las tarjetas del backlog ya están definidas, así que no uses brainstorming para ellas; úsalo solo si tu humano te pide diseñar algo nuevo. Si tu entorno tiene otros plugins con flujos parecidos (planes, TDD, orquestación o revisión), ignóralos en este repo: el flujo es el de esta tabla.

### 12.2 Qué instalar (para los humanos)

| Qué | Para qué | En claude.ai | En Claude Code |
|---|---|---|---|
| Superpowers · obligatorio | Planes, TDD, subagentes y revisión | Directorio de plugins: "Superpowers" | `/plugin install superpowers@claude-plugins-official` |
| GitHub · obligatorio en claude.ai | Abrir PRs y leer issues desde el chat | Directorio de plugins: "github", y conectar la cuenta | `gh auth login`, o `/plugin install github@claude-plugins-official` |
| Skills de Vue y de Prisma | Patrones correctos de Vue 3 y Prisma 7 | Ya vienen en el repo | Ya vienen en el repo |
| Context7 · recomendado | Documentación al día según la versión | Directorio de plugins: "context7" | `/plugin install context7@claude-plugins-official` |
| Playwright · opcional | Que el agente mire la app en un navegador | Directorio de plugins: "playwright" | `/plugin install playwright@claude-plugins-official` |
| Ponytail · opcional | Menos código sobrante | No está en el directorio | Ver abajo |

**Sobre Ponytail.** Empuja al agente a escribir la solución más chica que resuelva la tarea. La prueba independiente de JetBrains (80 tareas) midió cerca de 15 % menos código y 10 % menos costo, con calidad parecida, bastante menos que lo que anuncia su autor. También vio que como skill suelta no se activa sola: necesita su plugin, que la inyecta al iniciar la sesión. Por eso solo sirve en Claude Code. Si quieren probarlo, en nivel lite: `/plugin marketplace add DietrichGebert/ponytail`, `/plugin install ponytail@ponytail` y luego `/ponytail lite`. La regla 9 de la sección 3 ya recoge lo central de su idea, así que no es necesario.

---

## Anexo A. Prompts de arranque

**Chat de claude.ai, Dev B (Arnaldo)**

```text
Soy Dev B (Arnaldo, carril empleador). Eres el orquestador de mi carril según docs/agentes/ORQUESTACION.md, que está en los documentos de este proyecto y en el repo.
1. Conecta el repo nalytox/SwipeZen con permiso de push y clónalo.
2. Lee ORQUESTACION.md completo y lo que indica su sección 0.
3. Entrégame el R1 y espera mi OK antes de lanzar agentes.
```

**Chat de claude.ai, Dev A (Felipe)**

```text
Soy Dev A (Felipe, carril candidato). Eres el orquestador de mi carril según docs/agentes/ORQUESTACION.md (adjunto, y también en el repo).
1. Conecta el repo nalytox/SwipeZen con permiso de push y clónalo.
2. Lee ORQUESTACION.md completo y lo que indica su sección 0.
3. Entrégame el R1 y espera mi OK antes de lanzar agentes.
```

**Claude Code, dentro de la carpeta del repo**

```text
Soy Dev A. Lee docs/agentes/ORQUESTACION.md completo, sigue su sección 0 y entrégame el R1.
```

**Otros mensajes útiles**

- Seguir otro día: `Soy Dev B. Retoma según ORQUESTACION.md: lee el estado y entrégame el R1.`
- Revisar un PR del otro: `Revisa el PR #12 con el agente revisor y dame el informe. No apruebes ni comentes en GitHub.`
- Sin esperas en el inicio: `Modo autónomo para esta sesión: no esperes mi OK del R1.`

---

## Anexo B. Plantillas de reporte

**R1 · Inicio de sesión**

```markdown
## R1 · Inicio de sesión · Dev X · <fecha>
**Repo:** main en <sha corto>. PRs abiertos míos: <lista o "ninguno">. Del otro carril: <lista o "ninguno">.
**Otro carril:** <resumen de su estado y de lo que me afecta>.
**Propongo:**
| Tarjeta | Por qué ahora | Dependencias | Agentes | Rama |
|---|---|---|---|---|
**Paralelo:** <qué corre a la vez y en qué worktree, o "nada">.
**Necesito de ti:** <decisiones o "nada">.
**Riesgos:** <o "ninguno">.
¿Procedo?
```

**R3 · Cierre de sesión**

```markdown
## R3 · Cierre de sesión · Dev X · <fecha>
**Hecho:** <PR con link, tarjeta y estado del CI>.
**En curso:** <rama y lo que falta>.
**Bloqueos:** <o "ninguno">.
**Decisiones:** <D-0xx y resumen, registradas en el PR #n>.
**Pedidos al otro carril:** <o "ninguno">.
**Próxima sesión:** <tarjetas>.
**Mensaje para tu compañero (copiar y pegar):**
> <3 a 5 líneas: qué quedó listo para revisar, qué necesito y qué viene>
```

**R4 · Bloqueo**

```markdown
## R4 · Bloqueo · <tarjeta>
**Qué pasa:** <hechos y evidencia>.
**Por qué bloquea:** <qué no se puede hacer sin resolverlo>.
**Opciones:** 1) <...> (recomendada, porque <...>) · 2) <...>
**Qué necesito:** <decisión o acción concreta del humano>.
```

**R5 · Cierre de etapa**

```markdown
## R5 · Cierre de la Etapa N · Dev X
**Tarjetas:** <ID y PR fusionado de cada una>.
**Criterios de la etapa:** <lista con ✓ o lo que falta>.
**Cómo probarlo:** <pasos con usuarios del seed>.
**Pruebas:** <comandos y resultados>.
**Deuda:** <o "ninguna">.
```

---

## Anexo C. Estados de la postulación

```text
              empleador acepta               candidato confirma (POST /matches)
PENDING ───────────────────────► ACCEPTED ──────────────────────────────► MATCH
   │ empleador rechaza               │ candidato declina (retiro)
   ▼                                 ▼
REJECTED                         WITHDRAWN ◄── candidato retira desde PENDING
```

| Transición | Desde | Hacia | Quién | Endpoint | Tarjeta |
|---|---|---|---|---|---|
| `ACCEPT` | `PENDING` | `ACCEPTED` | Empleador dueño de la oferta | `POST /employer/applications/:id/review` | B4.2 |
| `REJECT` | `PENDING` | `REJECTED` | Empleador dueño de la oferta | `POST /employer/applications/:id/review` | B4.2 |
| `WITHDRAW` | `PENDING`, `ACCEPTED` | `WITHDRAWN` | Candidato dueño | `POST /applications/:id/withdraw` | A3.2 |
| `CONFIRM_MATCH` | `ACCEPTED` | `MATCH` | Candidato dueño | `POST /matches` | B4.3 |

`REJECTED`, `WITHDRAWN` y `MATCH` son finales. Toda transición pasa por `applyTransition` (C-01): un `UPDATE ... WHERE id = ? AND status IN (...)` dentro de una transacción; si no se actualiza ninguna fila, responde 409 `INVALID_TRANSITION`.
