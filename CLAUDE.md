# SwipeZen

Portal de empleo con Match estilo swipe. Monorepo TypeScript: `apps/api` (Express 5, Prisma 7, PostgreSQL), `apps/web` (Vue 3, Vite, Pinia, Tailwind, Capacitor) y `packages/shared` (Zod).

**Si vas a coordinar trabajo en este repo, lee primero `docs/agentes/ORQUESTACION.md` completo y sigue su sección 0.** Si eres un subagente, sigue tu definición en `.claude/agents/` y lo que te pase el orquestador.

## Reglas clave (detalle en ORQUESTACION.md, sección 3)

- Nadie hace push a `main` ni merge de PRs. Una tarjeta, una rama, un PR.
- Cada ruta tiene dueño: carril A (candidato), carril B (empleador) o COMÚN (sección 4). Lo común solo cambia con un PR `chore(shared)`.
- TDD. Nada está terminado sin correr lint, typecheck y tests y mostrar su salida.
- Lo más simple que cumpla la tarjeta, sin recortar validación, autorización ni manejo de errores.
- Código en inglés, UI en español, comentarios solo para el porqué.
- Bases de datos: los tests solo reinician bases cuyo nombre termina en `_test` (D-019). Nunca pongas `PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION`: si Prisma frena un comando destructivo, muéstrale el aviso a tu humano.
- Las tarjetas del backlog ya están diseñadas: no uses brainstorming para ellas. Su plan no necesita aprobación aparte y se ejecuta con subagent-driven-development, usando los agentes de `.claude/agents/`.

## Comandos (existen desde la tarjeta E1.0)

```bash
npm run dev          # API y web
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run db:local     # Postgres sin Docker (chats en la nube)
npm run db:migrate
npm run db:seed
```

## Documentos

- `docs/PROPUESTA_TECNICA.md`: requisitos del producto.
- `docs/diseno/DISENO.md`: colores, letra, piezas y cada pantalla con sus medidas. Léelo antes de tocar una pantalla.
- `docs/coordinacion/`: contratos, decisiones y estado de cada carril.
- `docs/api/`: endpoints por módulo.
