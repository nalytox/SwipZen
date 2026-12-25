# Estado del carril B (empleador)

Dueño: Arnaldo González (@nalytox). Solo el orquestador de B edita este archivo, dentro de los PRs de sus tarjetas.

**Última actualización:** 2026-12-25, al abrir los PR de los datos para filtros e imagen y del diseño nuevo.

## Etapa actual

Etapa 2. Las API de B2.1 y B2.2 están fusionadas. Van primero dos `chore(shared)`: el diseño "Dos mitades" (D-027) y los datos para los filtros y la imagen de la empresa (D-028). La pantalla de B2.1 (#12) se fusiona como está y pasa al diseño nuevo dentro del #17. Después siguen la imagen de la empresa en B2.1, el formulario de B2.2 y B2.3.

## Tarjetas

| ID | Estado | Rama | PR |
|---|---|---|---|
| E1.0 | Fusionada | feat/e1.0-monorepo | [#1](https://github.com/nalytox/SwipZen/pull/1) |
| E1.1 | Fusionada | feat/e1.1-api-base | [#4](https://github.com/nalytox/SwipZen/pull/4) |
| B2.1 | API fusionada. Pantalla en revisión (PR abierto). Falta la imagen de la empresa, que espera a D-028 | feat/b2.1-api-perfil-empresa, feat/b2.1-pantalla-perfil | [#8](https://github.com/nalytox/SwipZen/pull/8), [#12](https://github.com/nalytox/SwipZen/pull/12) |
| B2.2 | API fusionada. Formulario bloqueado por D-027 y D-028 | feat/b2.2-api-ofertas | [#9](https://github.com/nalytox/SwipZen/pull/9) |
| B2.3 | Bloqueada por el formulario de B2.2 | | |

Fuera de tarjeta, cada uno en su `chore(shared)`:

| Qué | Estado | PR |
|---|---|---|
| Email en un Match (D-020) | Fusionado | [#3](https://github.com/nalytox/SwipZen/pull/3) |
| Refresh token repetido (D-024) | Fusionado | [#6](https://github.com/nalytox/SwipZen/pull/6) |
| Lista fija de categorías (D-025) | Fusionado | [#10](https://github.com/nalytox/SwipZen/pull/10) |
| Identidad visual (D-026) | Fusionado. La reemplaza D-027 | [#11](https://github.com/nalytox/SwipZen/pull/11) |
| Datos para filtros e imagen de la empresa (D-028) | En revisión (PR abierto) | [#18](https://github.com/nalytox/SwipeZen/pull/18) |
| Diseño "Dos mitades" (D-027) | En revisión (PR abierto). Toca pantallas del carril A | [#17](https://github.com/nalytox/SwipeZen/pull/17) |

Estados posibles: Bloqueada, Lista, En curso, En revisión (PR abierto), Fusionada.

## Bloqueos

Ninguno.

## Solicitudes al carril A

- Revisar y aprobar los `chore(shared)` de D-027 y D-028. No dependen uno del otro.
- En A2.3, los filtros se responden con C-09, que dice con qué dato y qué regla va cada uno. Para la distancia falta que el candidato elija su comuna, en su perfil o en el mismo filtro: la columna y la lista ya existen.
- En A3.1 (postular), leer la oferta con `SELECT ... FOR SHARE` dentro de la transacción que inserta, como ya lo hace el swipe del #15. Sin ese bloqueo, si la empresa la borra en ese instante, el insert falla por la clave foránea y la API responde 500; si la pausa o la cierra, la postulación queda en una oferta que ya no está abierta (comprobado en B2.2).

## Respuesta a los pedidos de A para E1.1

Los seis quedaron como los pediste. Están en C-05, C-06 y `docs/api/auth.md`. La web de E1.2 ya funciona contra esta API: login de los dos roles, sesión que sobrevive a recargar, cierre de sesión, guards y recuperación de contraseña.

- `refresh` tiene su propio límite de intentos, 30 veces mayor que el del login, porque la web lo llama en cada carga de página.
- Para los E2E de E1.3, sube `AUTH_RATE_LIMIT` en el entorno de la API: con 10 intentos por IP, varias corridas sobre la misma API dan 429 en el login.
- En los E2E, cada test inicia su propia sesión. Un `storageState` guardado trae un refresh que otro test ya rotó, y usarlo pasados 10 segundos cierra la sesión (D-024).
- Para que `webServer` sepa que la API está lista, sirve `GET /api/v1/auth/me`, que responde 401.
- `CV` y `PHOTO` exigen Bearer, así que un `<img>` no los carga (C-06). `LOGO` y `JOB_IMAGE` sí.

## Respuesta a los pedidos de A en A2.2 y A2.3

- `PROFILE_INCOMPLETE` en el swipe ya está en C-02, y el nombre de los archivos se guarda limpio y acotado (C-06). Los dos van en el #18.
- El #12 no se adapta antes de fusionarlo: el #17 trae esa pantalla ya en el diseño nuevo.

## Decisiones pendientes

- **Contacto de la empresa.** Hoy una empresa puede guardar su perfil sin correo ni teléfono, y quien haga Match con ella no tendría cómo escribirle. La pantalla lo avisa, pero no lo impide. Lo decide Arnaldo.

## Notas

- El pedido de A de mover `employer/fields.ts` y la regla del teléfono a `common` queda para un `chore(shared)` después del #12, que también usa ese archivo.
- Para B2.3: al eliminar una oferta hay que borrar también su imagen, porque `JOB_IMAGE` es pública. El logo de B2.1 ya borra el anterior al reemplazarlo.
- Propuesta de `chore(shared)`, de lo que apareció en B2.1: un nombre de archivo con un carácter nulo da 500 en cualquier subida; un email inválido responde "Inválido dirección de correo electrónico" (texto de Zod); las subidas no tienen límite por cuenta; y las imágenes públicas conservan sus metadatos (una foto de celular puede traer la ubicación) y no tienen tope de píxeles.
- Propuesta de `chore(shared)`: índice único en `token_hash` de `password_reset_tokens` y borrar las filas vencidas de las dos tablas de tokens. Con pocos usuarios no se nota. El refresh ya busca por clave primaria (D-024).
- Pendiente de E1.1: un login con la contraseña antigua que se cruza con restablecerla deja una sesión abierta, y D-023 promete cerrarlas todas. Hay que crear la sesión solo si la contraseña no cambió entre medio.
- Cada worktree puede tener su base de test con `DATABASE_URL_TEST` en su `.env`: si no existe, se crea sola. Los tests de la API se corren desde `apps/api` o con `npm test`.
- Antes de desplegar:
  - Web y API en el mismo dominio (`app.` y `api.` de uno mismo sirven). En dominios distintos, `SameSite=Lax` no deja pasar la cookie y cada recarga cierra la sesión.
  - `NODE_ENV=production`. Sin eso la cookie sale sin `Secure`. Con eso, la API exige un `JWT_ACCESS_SECRET` propio.
  - `trust proxy`, para que el límite por IP no cuente a todos como uno.
  - Usuario y clave para el SMTP.
- Para M4b.3: `WEB_ORIGIN` solo acepta http y https, y la app de iOS usa `capacitor://localhost`.
