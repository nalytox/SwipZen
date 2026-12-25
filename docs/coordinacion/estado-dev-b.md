# Estado del carril B (empleador)

Dueño: Arnaldo González (@nalytox). Solo el orquestador de B edita este archivo, dentro de los PRs de sus tarjetas.

**Última actualización:** 2026-12-24, al abrir el PR de D-024.

## Etapa actual

Etapa 1. Las tarjetas de B en esta etapa, E1.0 y E1.1, están fusionadas. Sigue B2.1: su API ya se puede empezar y sus pantallas esperan a E1.3.

## Tarjetas

| ID | Estado | Rama | PR |
|---|---|---|---|
| E1.0 | Fusionada | feat/e1.0-monorepo | [#1](https://github.com/nalytox/SwipZen/pull/1) |
| E1.1 | Fusionada | feat/e1.1-api-base | [#4](https://github.com/nalytox/SwipZen/pull/4) |
| D-024, refresh token repetido (`chore(shared)`) | En revisión (PR abierto) | chore/shared-deteccion-refresh | [#6](https://github.com/nalytox/SwipZen/pull/6) |
| B2.1 | Lista (API). Pantallas bloqueadas por E1.3 | | |

Fuera de tarjeta: el `chore(shared)` del email en un Match (D-020) está fusionado ([#3](https://github.com/nalytox/SwipZen/pull/3)).

La identidad visual (D-026) va en otro `chore(shared)`, en revisión ([#11](https://github.com/nalytox/SwipZen/pull/11)). Toca pantallas del carril A.

Estados posibles: Bloqueada, Lista, En curso, En revisión (PR abierto), Fusionada.

## Bloqueos

Ninguno.

## Solicitudes al carril A

- Revisar y aprobar el PR de D-024. Cambia C-05 y el módulo `auth`, que es común. No bloquea E1.3.
- En E1.3, al cerrar sesión, descartar el refresh que esté en curso. Con D-024 su cookie ya no sirve, pero la respuesta vuelve a llenar `stores/auth.ts` y la persona parece seguir dentro.
- No hace falta `navigator.locks` para el caso de dos pestañas: D-024 lo resuelve en la API.

## Respuesta a los pedidos de A para E1.1

Los seis quedaron como los pediste. Están en C-05, C-06 y `docs/api/auth.md`. La web de E1.2 ya funciona contra esta API: login de los dos roles, sesión que sobrevive a recargar, cierre de sesión, guards y recuperación de contraseña.

- `refresh` tiene su propio límite de intentos, 30 veces mayor que el del login, porque la web lo llama en cada carga de página.
- Para los E2E de E1.3, sube `AUTH_RATE_LIMIT` en el entorno de la API: con 10 intentos por IP, varias corridas sobre la misma API dan 429 en el login.
- En los E2E, cada test inicia su propia sesión. Un `storageState` guardado trae un refresh que otro test ya rotó, y usarlo pasados 10 segundos cierra la sesión (D-024).
- Para que `webServer` sepa que la API está lista, sirve `GET /api/v1/auth/me`, que responde 401.
- `CV` y `PHOTO` exigen Bearer, así que un `<img>` no los carga (C-06). `LOGO` y `JOB_IMAGE` sí.

## Decisiones pendientes

Ninguna.

## Notas

- Propuesta de `chore(shared)`: índice único en `token_hash` de `password_reset_tokens` y borrar las filas vencidas de las dos tablas de tokens. Con pocos usuarios no se nota. El refresh ya busca por clave primaria (D-024).
- Pendiente de E1.1: un login con la contraseña antigua que se cruza con restablecerla deja una sesión abierta, y D-023 promete cerrarlas todas. Hay que crear la sesión solo si la contraseña no cambió entre medio.
- Cada worktree puede tener su base de test con `DATABASE_URL_TEST` en su `.env`: si no existe, se crea sola. Los tests de la API se corren desde `apps/api` o con `npm test`.
- Antes de desplegar:
  - Web y API en el mismo dominio (`app.` y `api.` de uno mismo sirven). En dominios distintos, `SameSite=Lax` no deja pasar la cookie y cada recarga cierra la sesión.
  - `NODE_ENV=production`. Sin eso la cookie sale sin `Secure`. Con eso, la API exige un `JWT_ACCESS_SECRET` propio.
  - `trust proxy`, para que el límite por IP no cuente a todos como uno.
  - Usuario y clave para el SMTP.
- Para M4b.3: `WEB_ORIGIN` solo acepta http y https, y la app de iOS usa `capacitor://localhost`.
