# Estado del carril A (candidato)

Dueño: Felipe Scanda (@FelipeScanda). Solo el orquestador de A edita este archivo, dentro de los PRs de sus tarjetas.

**Última actualización:** 2026-12-21, con el PR #2 de E1.2 abierto.

## Etapa actual

Etapa 1. E1.2 está en revisión. Lo siguiente del carril es E1.3, que espera a E1.1 (Dev B).

## Tarjetas

| ID | Estado | Rama | PR |
|---|---|---|---|
| E1.2 | En revisión (PR abierto) | feat/e1.2-web-base | #2 |
| E1.3 | Bloqueada por E1.1 | | |

Estados posibles: Bloqueada, Lista, En curso, En revisión (PR abierto), Fusionada.

## Bloqueos

Ninguno.

## Solicitudes al carril B

Para E1.1, para que calce con la web de E1.2 (`apps/web/src/api/auth.ts` y `api/client.ts`):

- `GET /auth/me` responde el `AuthUser` plano `{ id, email, role }`, sin envolver en `{ user }`.
- `POST /auth/refresh` en modo cookie responde `{ accessToken, user }` (C-05). La web exige `user` para dar la sesión por iniciada.
- `POST /auth/logout` funciona solo con la cookie de refresh, sin exigir Bearer: revoca el token, borra la cookie y responde 204 aunque no haya sesión. La web no refresca ante un 401 de `/auth/*`, así que si logout exigiera un access token vigente, la cookie seguiría viva tras cerrar sesión.
- El enlace del correo de recuperación apunta a `${WEB_ORIGIN}/recuperar?token=<token>`.
- CORS con `credentials: true` y el origen de la web explícito: la web usa `credentials: 'include'` y `withCredentials`.
- Subidas: la web muestra 413 y 415 por status, pero conviene que el cuerpo use `FILE_TOO_LARGE` y `UNSUPPORTED_FILE_TYPE` (C-02).

## Notas

- La web arranca con `npm run dev -w @swipzen/web`. La demo del mazo está en `/demo/mazo`, solo en desarrollo.
- `SwipeDeck` es común: el carril B lo puede usar para el mazo de postulantes cambiando `acceptLabel` y `rejectLabel` ("Aceptar" y "Rechazar"). Agregar ítems al final de `items` conserva la posición; reemplazar la lista reinicia el mazo.
- Playwright levanta solo la web. La API se suma a `webServer` en E1.3, cuando exista su script `dev`.
- `npm run test:e2e` no arranca si hay otro `vite` del proyecto corriendo (Vite 8 usa un lock por proyecto). `reuseExistingServer` reutiliza uno que ya esté en el puerto 5173.
