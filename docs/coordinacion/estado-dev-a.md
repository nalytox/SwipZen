# Estado del carril A (candidato)

Dueño: Felipe Scanda (@FelipeScanda). Solo el orquestador de A edita este archivo, dentro de los PRs de sus tarjetas.

**Última actualización:** 2026-12-24, con E1.2 fusionada y sus correcciones en revisión.

## Etapa actual

Etapa 1. E1.2 está fusionada y sus correcciones van en un PR `chore(shared)`. Lo siguiente del carril es E1.3, que espera a E1.1 (Dev B).

## Tarjetas

| ID | Estado | Rama | PR |
|---|---|---|---|
| E1.2 | Fusionada | feat/e1.2-web-base | #2 |
| Correcciones de E1.2 | En revisión (PR abierto) | chore/shared-ajustes-web | #5 |
| E1.3 | Bloqueada por E1.1 | | |

Estados posibles: Bloqueada, Lista, En curso, En revisión (PR abierto), Fusionada.

## Bloqueos

Ninguno.

## Pendiente para E1.3

De la revisión de E1.2, además de lo que pide la tarjeta:

- **Logout que falla** (seguridad, no puede pasar de E1.3): `stores/auth.ts` lleva a `/ingresar` sin avisar, pero la cookie sigue viva y al recargar la sesión vuelve sola.
- **Dos pestañas a la vez:** ambas refrescan con la misma cookie y una termina en `/ingresar`. Se puede serializar con `navigator.locks`; también se ve una solución del lado de la API en E1.1.
- **Pantalla en blanco al cargar** mientras responde el refresh: mostrar `AppSpinner` hasta que el router esté listo.
- **`AppModal`:** seleccionar texto y soltar el mouse fuera del panel lo cierra, y al pasar un botón a `loading` el foco se va a la página de atrás.
- **Barras de desplazamiento en Windows:** aparecen con cada tarjeta aceptada y corren el mazo 7 px. `overflow-x: clip` en `body` lo evita.
- **Accesibilidad:** contraste bajo 4,5:1 en el botón primario y en tres insignias, las flechas solo responden con el foco en la tarjeta, y la tarjeta no tiene nombre para un lector de pantalla.
- **E2E táctil:** el arrastre sintético de `e2e/support/drag.ts` pasa aunque se rompa `touch-action`. `Input.dispatchTouchEvent` por CDP sí lo detecta.

## Solicitudes al carril B

Para E1.1, para que calce con la web de E1.2 (`apps/web/src/api/auth.ts` y `api/client.ts`):

- `GET /auth/me` responde el `AuthUser` plano `{ id, email, role }`, sin envolver en `{ user }`.
- `POST /auth/refresh` en modo cookie responde `{ accessToken, user }` (C-05). La web exige `user` para dar la sesión por iniciada.
- `POST /auth/logout` funciona solo con la cookie de refresh, sin exigir Bearer: revoca el token, borra la cookie y responde 204 aunque no haya sesión. La web no refresca ante un 401 de `/auth/*`, así que si logout exigiera un access token vigente, la cookie seguiría viva tras cerrar sesión.
- El enlace del correo de recuperación apunta a `${WEB_ORIGIN}/recuperar?token=<token>`.
- CORS con `credentials: true` y el origen de la web explícito: la web usa `credentials: 'include'` y `withCredentials`.
- Script `dev` en `@swipzen/api`: Playwright lo usa en E1.3 para levantar la API.
- Subidas: la web muestra 413 y 415 por status, pero conviene que el cuerpo use `FILE_TOO_LARGE` y `UNSUPPORTED_FILE_TYPE` (C-02).

## Notas

- La web arranca con `npm run dev -w @swipzen/web`. La demo del mazo está en `/demo/mazo`, solo en desarrollo.
- `SwipeDeck` es común: el carril B lo puede usar para el mazo de postulantes cambiando `acceptLabel` y `rejectLabel` ("Aceptar" y "Rechazar").
  - Recuerda los ids ya decididos: la pantalla puede agregar, quitar o filtrar ítems sin que se salten ni se repitan tarjetas. Un arreglo nuevo con los mismos ítems ya no reinicia el mazo.
  - Si una decisión no se pudo guardar, `restore(id)` (expuesto por el componente) vuelve a mostrar la tarjeta. Quitar el ítem de la lista y reponerlo hace lo mismo.
  - La tarjeta restaurada queda arriba de la actual, así que la pantalla debe avisar con un toast. Si la pantalla recarga la lista tras cada decisión, debe descartar las respuestas antiguas: una que traiga de vuelta un ítem ya quitado lo mostraría otra vez.
  - `swipe-left` y `swipe-right` salen al decidir, no al terminar la animación. `empty` sale al terminar.
- `StatusBadge` recibe `audience="EMPLOYER"` para los textos de la vista de empresa. Para los estados de una oferta (B2.3) está `AppBadge`, con `tone` y el texto en el slot.
- `AppInput` siempre emite texto, también con `type="number"`: la pantalla convierte a número antes de validar.
- Si el refresh falla por algo que no es un 401 (red, 429 o 500), la sesión se conserva y la llamada rechaza con ese error, para que la pantalla ofrezca reintentar.
- Playwright levanta solo la web. La API se suma a `webServer` en E1.3, cuando exista su script `dev`.
- `npm run test:e2e` no arranca si hay otro `vite` del proyecto corriendo (Vite 8 usa un lock por proyecto). `reuseExistingServer` reutiliza uno que ya esté en el puerto 5173.
