# Estado del carril B (empleador)

Dueño: Arnaldo González (@nalytox). Solo el orquestador de B edita este archivo, dentro de los PRs de sus tarjetas.

**Última actualización:** 2026-12-17, sesión de E1.0.

## Etapa actual

Etapa 1. E1.0 está en curso en `feat/e1.0-monorepo` y se detuvo en la parte de Prisma por un bloqueo de red.

## Tarjetas

| ID | Estado | Rama | PR |
|---|---|---|---|
| E1.0 | En curso | feat/e1.0-monorepo | |
| E1.1 | Bloqueada por E1.0 | | |

Estados posibles: Bloqueada, Lista, En curso, En revisión (PR abierto), Fusionada.

## Bloqueos

- E1.0: en los chats de claude.ai el proxy rechaza `binaries.prisma.sh` (403), que es de donde Prisma 7 baja su motor, y sin él fallan `prisma generate` y `prisma migrate`. Se destraba permitiendo ese dominio (sección 11.1 de ORQUESTACION.md). Mientras tanto no hay schema, migración ni cliente de Prisma, y E1.2 del carril A sigue esperando a E1.0.

## Solicitudes al carril A

Ninguna.

## Notas

- Plan de E1.0: `docs/superpowers/plans/2026-12-17-e1.0.md`. Las tareas 1 (base del monorepo) y 2 (`packages/shared`) están hechas y revisadas. Falta la 3 (Prisma) y cerrar la 4 (DATA_MODEL.md, revisión final y PR).
