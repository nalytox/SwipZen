# Estado del carril A (candidato)

Dueño: Felipe Scanda (@FelipeScanda). Solo el orquestador de A edita este archivo, dentro de los PRs de sus tarjetas.

**Última actualización:** 2026-12-25, al abrir el PR de la API de A2.3.

## Etapa actual

Etapa 2. De A2.3 y A2.2 va primero la API, en un PR cada una. Sus pantallas esperan el kit "Dos mitades", que hace Arnaldo, y van en otros dos PR: Explorar, Filtros y Detalle (A2.3), y foto, CV y el rediseño del perfil de A2.1 (A2.2).

## Tarjetas

| ID | Estado | Rama | PR |
|---|---|---|---|
| E1.2 | Fusionada | feat/e1.2-web-base | #2 |
| Correcciones de E1.2 | Fusionada | chore/shared-ajustes-web | #5 |
| E1.3 | Fusionada | feat/e1.3-integracion | #7 |
| A2.1 | Fusionada | feat/a2.1-perfil-candidato | #13 |
| A2.2 | API en curso, sale en su propio PR. Pantallas bloqueadas por el kit nuevo | feat/a2.2-api-foto-cv | |
| A2.3 | API en revisión (PR abierto). Pantallas bloqueadas por el kit nuevo | feat/a2.3-api-explorar | #15 |

Estados posibles: Bloqueada, Lista, En curso, En revisión (PR abierto), Fusionada.

## Bloqueos

- Las pantallas de A2.3 y A2.2 esperan el `chore(shared)` del kit "Dos mitades" (colores, letras, botones, campos, menú, logo y `SwipeDeck`).

## Solicitudes al carril B

- Kit "Dos mitades" en un `chore(shared)`, junto con `docs/IDENTIDAD.md`, D-026 y el nombre SwipeZen, que todavía describen lo anterior.
- En ese PR o en otro `chore(shared)`, ampliar `PROFILE_INCOMPLETE` en C-02: el swipe también lo responde si la cuenta aún no tiene perfil (D-022), porque `job_swipes` apunta a él.
- Campos nuevos para los filtros que faltan (distancia, contrato, jornada, experiencia, estudios, idioma, inclusión, ocultar mi empresa) y para la imagen de la empresa.
- Propuesta de `chore(shared)`: mover `employer/fields.ts` y la regla del teléfono a `common`. A2.1 las importa desde `employer/`, solo para leer, y así las dos fichas validan igual. Conviene hacerlo cuando #9 y #12 estén fusionados, porque también usan ese archivo. En el mismo PR pueden ir a `tests/helpers/` los helpers `loginWithoutProfile` y `raceOnProfiles`, que hoy están repetidos.

## Pendientes conocidos

- **Refresh y login cruzados:** si un refresh de la sesión anterior y un login se cruzan, la web descarta la respuesta vieja, pero su cookie podría llegar después y pisar la nueva; se notaría al recargar. Deducido del código, sin reproducir. En la práctica es difícil: la pantalla de ingreso aparece cuando el refresh inicial ya terminó.
- **Carga inicial sin respuesta:** si la API acepta la conexión y no contesta, el spinner sigue hasta que el navegador corte. Ponerle un límite al refresh exige decidir el tiempo según dónde se despliegue la API.
- **Alto del mazo (A2.3):** a 812 px, una oferta con textos largos puede dejar los botones de decidir debajo del menú.
- **Menú en subpantallas:** el detalle, el asistente y el formulario de oferta no marcan ninguna entrada del menú, porque el inicio de cada rol es prefijo de todas las rutas y `RoleLayout` usa `exact-active-class`.

## Notas

- Explorar (A2.3): los endpoints están en `docs/api/feed.md`. El feed filtra por modalidad (una o varias), área, sueldo desde con su moneda, con sueldo publicado y fecha de publicación. Felipe pidió adelantar los tres últimos, que la propuesta dejaba para la Etapa 5. La web manda solo los filtros en uso y repite el parámetro para varias modalidades (`modality=HYBRID&modality=REMOTE`).
- Perfil del candidato (A2.1): los endpoints están en `docs/api/candidates.md`. `CandidateProfile` es `CandidateForEmployer` más `phone`, y el email de la cuenta viene de `auth.user`. Las pantallas de A2.2 deben cambiar el texto "pronto podrás subirlo" de `ProfileView.vue`.
- La web arranca con `npm run dev -w @swipzen/web`. La demo del mazo está en `/demo/mazo`, solo en desarrollo.
- `SwipeDeck` es común: el carril B lo puede usar para el mazo de postulantes cambiando `acceptLabel` y `rejectLabel` ("Aceptar" y "Rechazar").
  - Recuerda los ids ya decididos: la pantalla puede agregar, quitar o filtrar ítems sin que se salten ni se repitan tarjetas. Un arreglo nuevo con los mismos ítems ya no reinicia el mazo.
  - Si una decisión no se pudo guardar, `restore(id)` (expuesto por el componente) vuelve a mostrar la tarjeta. Quitar el ítem de la lista y reponerlo hace lo mismo.
  - La tarjeta restaurada queda arriba de la actual, así que la pantalla debe avisar con un toast. Si la pantalla recarga la lista tras cada decisión, debe descartar las respuestas antiguas: una que traiga de vuelta un ítem ya quitado lo mostraría otra vez.
  - `swipe-left` y `swipe-right` salen al decidir, no al terminar la animación. `empty` sale al terminar.
- `StatusBadge` recibe `audience="EMPLOYER"` para los textos de la vista de empresa. Para los estados de una oferta (B2.3) está `AppBadge`, con `tone` y el texto en el slot.
- `AppInput` siempre emite texto, también con `type="number"`: la pantalla convierte a número antes de validar.
- Si el refresh falla por algo que no es un 401 (red, 429 o 500), la sesión se conserva y la llamada rechaza con ese error, para que la pantalla ofrezca reintentar.
- Playwright levanta la web y la API. Usa la base `swipzen` con el seed; los pasos están en el README. `e2e/support/auth.ts` trae `loginAs`, `logout`, `menu` y `expectNoHorizontalOverflow`. Cada test inicia su sesión, sin `storageState` (D-024).
- Las pantallas de E1.3 usan datos de ejemplo de `features/candidate/sample.ts` y `features/employer/sample.ts`, y lo avisan con `SampleNotice`. Cada tarjeta que conecte una pantalla quita su import y su aviso; la última borra el archivo.
- Si `auth.logout()` falla, rechaza y la sesión sigue. Una petición que quedó en curso al cambiar de sesión se rechaza con su 401 y no se repite con la cuenta nueva; las subidas de `useUpload` hacen lo mismo. Si otra pestaña entró con otra cuenta, el siguiente refresh cierra esta sesión y lleva a `/ingresar`.
- Los enlaces y botones dentro de una tarjeta del mazo reciben el clic, y arrastrar desde ellos decide la tarjeta sin navegar.
- Los tonos `accept`, `reject`, `warning` y el botón primario cumplen contraste 4,5:1; `tests/components/ui/contrast.test.ts` lo mide.
- `npm run test:e2e` no arranca si hay otro `vite` del proyecto corriendo (Vite 8 usa un lock por proyecto). `reuseExistingServer` reutiliza uno que ya esté en el puerto 5173.
