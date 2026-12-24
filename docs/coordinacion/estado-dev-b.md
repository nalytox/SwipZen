# Estado del carril B (empleador)

Dueño: Arnaldo González (@nalytox). Solo el orquestador de B edita este archivo, dentro de los PRs de sus tarjetas.

**Última actualización:** 2026-12-24, al abrir el PR de E1.1.

## Etapa actual

Etapa 1. E1.1 está en revisión y es la última tarjeta de B en esta etapa. Sigue B2.1: su API depende de E1.1 y sus pantallas, de E1.3.

## Tarjetas

| ID | Estado | Rama | PR |
|---|---|---|---|
| E1.0 | Fusionada | feat/e1.0-monorepo | [#1](https://github.com/nalytox/SwipZen/pull/1) |
| E1.1 | En revisión (PR abierto) | feat/e1.1-api-base | [#4](https://github.com/nalytox/SwipZen/pull/4) |
| B2.1 | Bloqueada por E1.1 (API) y E1.3 (pantallas) | | |

Fuera de tarjeta: el `chore(shared)` del email en un Match (D-020) está fusionado ([#3](https://github.com/nalytox/SwipZen/pull/3)).

Estados posibles: Bloqueada, Lista, En curso, En revisión (PR abierto), Fusionada.

## Bloqueos

Ninguno.

## Solicitudes al carril A

- Revisar y aprobar el PR de E1.1. E1.3 depende de él.
- Corregir en un `chore(shared)` los puntos de la revisión de E1.2 que afectan a los dos carriles: el mazo, el refresh que cierra la sesión ante cualquier falla y `StatusBadge`. Felipe tiene el informe. B los necesita antes de B2.3 y B4.1.
- En E1.3, al cerrar sesión, esperar el refresh que esté en curso antes de llamar a `/auth/logout`. Si no, la respuesta de ese refresh puede dejar una cookie vigente.

## Respuesta a los pedidos de A para E1.1

Los seis quedaron como los pediste. Están en C-05, C-06 y `docs/api/auth.md`. La web de E1.2 ya funciona contra esta API: login de los dos roles, sesión que sobrevive a recargar, cierre de sesión, guards y recuperación de contraseña.

- `refresh` tiene su propio límite de intentos, 30 veces mayor que el del login, porque la web lo llama en cada carga de página.
- Para los E2E de E1.3, sube `AUTH_RATE_LIMIT` en el entorno de la API: con 10 intentos por IP, varias corridas sobre la misma API dan 429 en el login.
- En los E2E, espera la respuesta de `/auth/refresh` antes de recargar, o la sesión se pierde (ver "Decisiones pendientes").
- Para que `webServer` sepa que la API está lista, sirve `GET /api/v1/auth/me`, que responde 401.
- `CV` y `PHOTO` exigen Bearer, así que un `<img>` no los carga (C-06). `LOGO` y `JOB_IMAGE` sí.

## Decisiones pendientes

- **Gracia para el refresh recién rotado.** La tarjeta pide que un refresh rotado deje inválido al anterior, y así quedó. El costo lo medimos con la web real:
  - Recargar dos veces seguidas pierde la sesión: 8 de 8 veces si la segunda llega antes de 80 ms, con 120 ms de latencia. Pasa lo mismo al cerrar la pestaña mientras carga.
  - Con dos pestañas a la vez, una cae en `/ingresar` y se recupera al recargar.
  - Propuesta: que el refresh anterior sirva 10 segundos más y entregue otro nuevo. La deciden Arnaldo y Felipe.

## Notas

- Propuesta de `chore(shared)`: índice único en `token_hash` de `refresh_tokens` y `password_reset_tokens`, y borrar las filas vencidas. Hoy cada refresh recorre la tabla entera. Con pocos usuarios no se nota.
- Cada worktree puede tener su base de test con `DATABASE_URL_TEST` en su `.env`: si no existe, se crea sola. Los tests de la API se corren desde `apps/api` o con `npm test`.
- Antes de desplegar:
  - Web y API en el mismo dominio (`app.` y `api.` de uno mismo sirven). En dominios distintos, `SameSite=Lax` no deja pasar la cookie y cada recarga cierra la sesión.
  - `NODE_ENV=production`. Sin eso la cookie sale sin `Secure`. Con eso, la API exige un `JWT_ACCESS_SECRET` propio.
  - `trust proxy`, para que el límite por IP no cuente a todos como uno.
  - Usuario y clave para el SMTP.
- Para M4b.3: `WEB_ORIGIN` solo acepta http y https, y la app de iOS usa `capacitor://localhost`.
