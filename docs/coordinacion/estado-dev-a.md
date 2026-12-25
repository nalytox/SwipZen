# Estado del carril A (candidato)

Dueño: Felipe Scanda (@FelipeScanda). Solo el orquestador de A edita este archivo, dentro de los PRs de sus tarjetas.

**Última actualización:** 2026-12-25, al abrir el PR de A2.1.

## Etapa actual

Etapa 2. La Etapa 1 está cerrada: E1.2, sus correcciones y E1.3 están fusionadas. A2.1 está en revisión. Después siguen A2.2, que depende de A2.1, y A2.3.

## Tarjetas

| ID | Estado | Rama | PR |
|---|---|---|---|
| E1.2 | Fusionada | feat/e1.2-web-base | #2 |
| Correcciones de E1.2 | Fusionada | chore/shared-ajustes-web | #5 |
| E1.3 | Fusionada | feat/e1.3-integracion | #7 |
| A2.1 | En revisión (PR abierto) | feat/a2.1-perfil-candidato | #PRNUM |
| A2.2 | Bloqueada por A2.1 | | |
| A2.3 | Lista | | |

Estados posibles: Bloqueada, Lista, En curso, En revisión (PR abierto), Fusionada.

## Bloqueos

Ninguno.

## Solicitudes al carril B

- Propuesta de `chore(shared)`: mover `employer/fields.ts` y la regla del teléfono a `common`. A2.1 las importa desde `employer/`, solo para leer, y así las dos fichas validan igual. Conviene hacerlo cuando #9 y #12 estén fusionados, porque también usan ese archivo. En el mismo PR pueden ir a `tests/helpers/` los helpers `loginWithoutProfile` y `raceOnProfiles`, que hoy están repetidos.

## Pendientes conocidos

- **Refresh y login cruzados:** si un refresh de la sesión anterior y un login se cruzan, la web descarta la respuesta vieja, pero su cookie podría llegar después y pisar la nueva; se notaría al recargar. Deducido del código, sin reproducir. En la práctica es difícil: la pantalla de ingreso aparece cuando el refresh inicial ya terminó.
- **Carga inicial sin respuesta:** si la API acepta la conexión y no contesta, el spinner sigue hasta que el navegador corte. Ponerle un límite al refresh exige decidir el tiempo según dónde se despliegue la API.
- **Alto del mazo (A2.3):** a 812 px, una oferta con textos largos puede dejar los botones de decidir debajo del menú.
- **Menú en subpantallas:** el detalle, el asistente y el formulario de oferta no marcan ninguna entrada del menú, porque el inicio de cada rol es prefijo de todas las rutas y `RoleLayout` usa `exact-active-class`.

## Notas

- Perfil del candidato (A2.1): los endpoints están en `docs/api/candidates.md`. `CandidateProfile` es `CandidateForEmployer` más `phone`, y el email de la cuenta viene de `auth.user`. A2.2 debe cambiar el texto "pronto podrás subirlo" de `ProfileView.vue`.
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
