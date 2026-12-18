# Estado del carril B (empleador)

Dueño: Arnaldo González (@nalytox). Solo el orquestador de B edita este archivo, dentro de los PRs de sus tarjetas.

**Última actualización:** 2026-12-17, al abrir el PR de E1.0.

## Etapa actual

Etapa 1. E1.0 está en revisión. Lo siguiente del carril es E1.1.

## Tarjetas

| ID | Estado | Rama | PR |
|---|---|---|---|
| E1.0 | En revisión (PR abierto) | feat/e1.0-monorepo | [#1](https://github.com/nalytox/SwipZen/pull/1) |
| E1.1 | Bloqueada por E1.0 | | |

Estados posibles: Bloqueada, Lista, En curso, En revisión (PR abierto), Fusionada.

## Bloqueos

Ninguno.

## Solicitudes al carril A

- Revisar y aprobar el PR de E1.0 (#1). E1.2 depende de él.

## Notas

- Para el carril A, antes de partir E1.2:
  - Los tests reinician solo bases cuyo nombre termina en `_test` (D-019). Ningún agente pone `PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION`.
  - En C-03, `JobOfferCard.publishedAt` puede ser null y las respuestas de `ApplicationForEmployer` son booleanas.
  - En los chats de claude.ai, `npm run typecheck` y `npm test` en la raíz necesitan `binaries.prisma.sh` permitido (sección 11.1 de ORQUESTACION.md).
- Para E1.1: un worktree nuevo no trae `.env` y dos worktrees comparten `swipzen_test`, así que sus tests se pisan. La idea es un `DATABASE_URL_TEST` por worktree (por ejemplo `swipzen_b22_test`, que pasa la protección `_test`) que se cree si falta.
- Para B4.3: falta decidir qué email se revela en un Match cuando el empleador no tiene `contact_email` (C-03). Pregunta abierta a Arnaldo.
