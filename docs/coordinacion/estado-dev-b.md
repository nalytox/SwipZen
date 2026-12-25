# Estado del carril B (empleador)

Dueño: Arnaldo González (@nalytox). Solo el orquestador de B edita este archivo, dentro de los PRs de sus tarjetas.

**Última actualización:** 2026-12-25, con la pantalla de B2.1 terminada.

## Etapa actual

Etapa 2. E1.0 y E1.1 están fusionadas. De B2.1 y B2.2 va primero la API, en un PR cada una, y la pantalla en otro. La de B2.1 está lista. Sigue el formulario de B2.2 y después B2.3.

## Tarjetas

| ID | Estado | Rama | PR |
|---|---|---|---|
| E1.0 | Fusionada | feat/e1.0-monorepo | [#1](https://github.com/nalytox/SwipZen/pull/1) |
| E1.1 | Fusionada | feat/e1.1-api-base | [#4](https://github.com/nalytox/SwipZen/pull/4) |
| D-024, refresh token repetido (`chore(shared)`) | Fusionada | chore/shared-deteccion-refresh | [#6](https://github.com/nalytox/SwipZen/pull/6) |
| B2.1 | En revisión (PR abierto): la API y, después, la pantalla | feat/b2.1-api-perfil-empresa, feat/b2.1-pantalla-perfil | [#8](https://github.com/nalytox/SwipZen/pull/8), [#12](https://github.com/nalytox/SwipZen/pull/12) |
| B2.2 | API en revisión (PR abierto). Formulario bloqueado por E1.3 | feat/b2.2-api-ofertas | [#9](https://github.com/nalytox/SwipZen/pull/9) |
| B2.3 | Bloqueada por B2.2 (API) y E1.3 (panel) | | |

Fuera de tarjeta: el `chore(shared)` del email en un Match (D-020) está fusionado ([#3](https://github.com/nalytox/SwipZen/pull/3)).

La identidad visual (D-026) va en otro `chore(shared)`, en revisión ([#11](https://github.com/nalytox/SwipZen/pull/11)). Toca pantallas del carril A.

Estados posibles: Bloqueada, Lista, En curso, En revisión (PR abierto), Fusionada.

## Bloqueos

Ninguno.

## Solicitudes al carril A

- Revisar y aprobar los PR de las API de B2.1 y B2.2, en ese orden. No tocan zonas comunes ni contratos.
- En A2.3 (deslizar) y A3.1 (postular), leer la oferta con `SELECT ... FOR SHARE` dentro de la transacción que inserta. Sin ese bloqueo, si la empresa la borra en ese instante, el insert falla por la clave foránea y la API responde 500; si la pausa o la cierra, la postulación queda en una oferta que ya no está abierta (comprobado en B2.2).
- En A2.1, si se valida el teléfono, usar la misma regla que `EmployerProfileInputSchema` (B2.1). Para compartirla hay que moverla a `common`.

## Respuesta a los pedidos de A para E1.1

Los seis quedaron como los pediste. Están en C-05, C-06 y `docs/api/auth.md`. La web de E1.2 ya funciona contra esta API: login de los dos roles, sesión que sobrevive a recargar, cierre de sesión, guards y recuperación de contraseña.

- `refresh` tiene su propio límite de intentos, 30 veces mayor que el del login, porque la web lo llama en cada carga de página.
- Para los E2E de E1.3, sube `AUTH_RATE_LIMIT` en el entorno de la API: con 10 intentos por IP, varias corridas sobre la misma API dan 429 en el login.
- En los E2E, cada test inicia su propia sesión. Un `storageState` guardado trae un refresh que otro test ya rotó, y usarlo pasados 10 segundos cierra la sesión (D-024).
- Para que `webServer` sepa que la API está lista, sirve `GET /api/v1/auth/me`, que responde 401.
- `CV` y `PHOTO` exigen Bearer, así que un `<img>` no los carga (C-06). `LOGO` y `JOB_IMAGE` sí.

## Decisiones pendientes

Ninguna. Las categorías de las ofertas quedan con la lista fija del [#10](https://github.com/nalytox/SwipZen/pull/10).

## Notas

- Para B2.3: al eliminar una oferta hay que borrar también su imagen, porque `JOB_IMAGE` es pública. El logo de B2.1 ya borra el anterior al reemplazarlo.
- Propuesta de `chore(shared)`, de lo que apareció en B2.1: un nombre de archivo con un carácter nulo da 500 en cualquier subida; un email inválido responde "Inválido dirección de correo electrónico" (texto de Zod); las subidas no tienen límite por cuenta; y las imágenes públicas conservan sus metadatos (una foto de celular puede traer la ubicación) y no tienen tope de píxeles.
- Propuesta de `chore(shared)`: al rechazar un archivo, `useUpload` dice lo mismo para el CV y para el logo, y el aviso por tamaño llega recién cuando terminó de subir. Con los límites de cada tipo en `common`, la web puede avisar antes y con el texto que corresponde.
- Propuesta de `chore(shared)`: índice único en `token_hash` de `password_reset_tokens` y borrar las filas vencidas de las dos tablas de tokens. Con pocos usuarios no se nota. El refresh ya busca por clave primaria (D-024).
- Pendiente de E1.1: un login con la contraseña antigua que se cruza con restablecerla deja una sesión abierta, y D-023 promete cerrarlas todas. Hay que crear la sesión solo si la contraseña no cambió entre medio.
- Cada worktree puede tener su base de test con `DATABASE_URL_TEST` en su `.env`: si no existe, se crea sola. Los tests de la API se corren desde `apps/api` o con `npm test`.
- Antes de desplegar:
  - Web y API en el mismo dominio (`app.` y `api.` de uno mismo sirven). En dominios distintos, `SameSite=Lax` no deja pasar la cookie y cada recarga cierra la sesión.
  - `NODE_ENV=production`. Sin eso la cookie sale sin `Secure`. Con eso, la API exige un `JWT_ACCESS_SECRET` propio.
  - `trust proxy`, para que el límite por IP no cuente a todos como uno.
  - Usuario y clave para el SMTP.
- Para M4b.3: `WEB_ORIGIN` solo acepta http y https, y la app de iOS usa `capacitor://localhost`.
