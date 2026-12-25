# Diseño "Dos mitades" en la web (`chore(shared)`): plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** que la web se vea y se mueva como el diseño aprobado, sin perder nada de lo que hoy funciona.

**Architecture:** cambian los tokens de `main.css` y las piezas de `components/`, que conservan su nombre y sus props siempre que se puede, para que las pantallas de los dos carriles y las ramas abiertas sigan compilando. Las pantallas de empresa y las de acceso se arman como sus láminas. En `features/candidate` se cambia solo lo necesario para que nada quede con el estilo anterior: rehacer Explorar, Filtros, Detalle y Perfil es de A2.3 y A2.1.

**Tech Stack:** Vue 3.5, Tailwind 4.3, Vitest 5, Playwright 1.66.

**Spec:** `docs/diseno/DISENO.md` y sus láminas. Cada HTML de `docs/diseno/{candidato,empresa,comun}/` trae las medidas exactas en línea; la imagen `.webp` del mismo nombre muestra el resultado. D-027 en `docs/coordinacion/DECISIONES.md`.

**Fuera de este PR:** filtros, imagen de la empresa (subirla y mostrarla), pantalla "Hay Match" y el panel de detalle de Explorar en escritorio. No se dibuja nada que todavía no funcione.

## Global Constraints

- Estilo: sin punto y coma, comillas simples, ancho 100. Código y comentarios en inglés, como el resto de `apps/web`; UI y tests en español. Comentarios solo del porqué, en una línea.
- Nada de `any`, `@ts-ignore` ni `as unknown as`. Únicas dependencias nuevas: `@fontsource-variable/stack-sans-headline` y `@fontsource-variable/stack-sans-text`, 5.3.1, que reemplazan a `@fontsource-variable/encode-sans`.
- Nada se encima con nada. Sin degradados, sin sombras, sin `mix-blend`, sin bordes alrededor de los bloques.
- Todo tamaño de texto en `rem`. Los colores, solo por token: ningún hexadecimal fuera de `main.css` y de los SVG de `public/`.
- `text-ink-muted` nunca va sobre `bg-lilac` (4,1:1).
- Se conserva todo lo que hoy cuida `main.css` y no es decoración: `@custom-variant tall`, `scroll-margin` en `main`, `overflow-wrap`, `#app { overflow-x: clip }`, `:focus-visible`, `text-wrap`.
- Los tests que cambian lo hacen porque cambió el diseño o el texto. Ninguno se borra sin decir qué lo reemplaza, y ninguno se afloja.

## Review Focus

- Un cargo largo de verdad ("Técnica o técnico en mantenimiento eléctrico"), en 320 px de ancho: ninguna palabra se corta ni se sale, y los botones quedan sobre el menú.
- Letra del navegador al 150 y al 200 %: todo se puede leer y tocar, nada queda debajo de una barra y no hay desborde horizontal.
- Decidir muy rápido, o salir de la pantalla en medio de la animación: la decisión se emite una vez y no se pierde.
- Con `prefers-reduced-motion` no hay animación y todo sigue funcionando.
- En el teléfono, alguien que quiere cerrar sesión la encuentra en Perfil, también si su perfil no cargó o todavía no existe.

---

### Task 1: tokens, letra, marca y piezas

**Files:**
- Modify: `apps/web/package.json`, `package-lock.json`, `apps/web/src/styles/main.css`, `apps/web/index.html`, `apps/web/public/favicon.svg`, y en `apps/web/src/components/ui/`: `BrandMark`, `AppButton`, `LinkButton`, `buttonClasses.ts`, `AppCard`, `AppInput`, `AppSelect`, `AppTextarea`, `FieldMessages`, `AppModal`, `AppSpinner`, `AppIcon`, `icons.ts`, `EmptyState`, `ErrorState`, `SampleNotice`, `ToastHost`
- Create: `SplitCard.vue`, `ChoiceGroup.vue`, `PageHeader.vue`, `HalvesFigure.vue`, `StatusLine.vue`
- Delete, cuando ya nadie los use (Task 3): `AppBadge`, `StatusBadge`, `PairGlyph`, `KiteFigure`, `PaperEmblem`, `emblem.ts` y sus tests
- Test: `apps/web/tests/components/ui/*`

**Produces:**

```css
/* @theme */
--font-sans: 'Stack Sans Text Variable', ui-sans-serif, system-ui, sans-serif;
--font-display: 'Stack Sans Headline Variable', ui-sans-serif, system-ui, sans-serif;
--font-weight-semibold: 550;  --font-weight-bold: 600;
/*        tamaño      alto de línea  entre letras */
--text-xs    0.8125rem  1.35
--text-sm    0.875rem   1.4
--text-base  1rem       1.45
--text-field 1.0625rem  1.35
--text-lg    1.1875rem  1.2    -0.012em   /* sección, sueldo */
--text-xl    1.75rem    1.06   -0.02em    /* título de bloque */
--text-2xl   2rem       1.05   -0.023em   /* título de pantalla */
--text-3xl   2.875rem   0.98   -0.027em   /* cargo en la tarjeta */
--color-*: initial;  /* y después solo los nueve de DISENO.md: ink, ink-muted, lilac, lilac-50, lilac-100, dim, vivid, white, danger */
--radius-*: initial;  --radius-block: 1.75rem;  --shadow-*: initial;
--spacing-menu: calc(78px + env(safe-area-inset-bottom));
```

`h1, h2, h3` llevan `--font-display` y `word-spacing: 0.05em`. Utilidades `link` (peso 550, subrayado de 1,5 px a 5 px, 45 px de alto para el dedo sin mover lo que la rodea) y `link-quiet` (suave, sin subrayar, mismo alto).

- `BrandMark` — `tone?: 'default' | 'on-lilac' | 'on-ink'`: `vivid`/`ink`, `white`/`ink`, `lilac`/`white`. `viewBox="0 0 30 21"`, `M0 10a10 10 0 0 1 20 0z` y `M10 11a10 10 0 0 0 20 0z`.
- `ICONS` — nombres por significado: `explore`, `pending`, `applications`, `matches`, `jobs`, `profile`, con los trazos de la lámina `comun/04-sistema.html`. Se van los demás: nada del diseño usa ✓, ✗ ni flechas.
- `SplitCard` — `as?: string`, `tone?: 'lilac' | 'soft' | 'fields'` (`lilac` por defecto); slots `default` y `actions`. Arriba, redondo solo por arriba; abajo, tras 4 px, los botones: el último ocupa 1,7 veces el ancho del primero si son dos, y todo el ancho si es uno. Sin `actions`, redondo entero. Con `fields`, sin fondo ni aire propios: los ponen los campos.
- `AppCard` — `as?`: bloque entero en `lilac-50`, radio 28, aire 22 × 24.
- `AppButton`, `LinkButton` — `variant`: `primary` tinta, `secondary` `lilac-50`, `ghost` enlace, `danger` rojo. 60 px de alto y radio 28; dentro de `SplitCard`, esquinas rectas salvo las de abajo. Deshabilitado: `lilac-50` con texto `ink-muted`. Cargando: conserva su color y muestra el `AppSpinner`.
- `AppInput`, `AppSelect`, `AppTextarea` — mismas props y mismos ids y `aria-*`. Rótulo arriba, valor abajo, error y ayuda dentro del campo. 68 px de alto. La línea de abajo en `dim`, y en `danger` con error, igual que el rótulo. Foco: contorno de 2,5 px por dentro de todo el campo.
- `ChoiceGroup` — `legend: string`, `options: { value: string; label: string }[]`, `error?: string`, `hideLegend?: boolean`, `v-model`. `fieldset` con radios nativos escondidos a la vista, de anchos iguales pegados con cortes de 4 px. El elegido, tinta con blanco. El error se enlaza con `aria-describedby`.
- `PageHeader` — `title`, `description?`, slot `default` para el enlace de la derecha. `h1` de 32 px, a 26 px de arriba y 24 del lado.
- `HalvesFigure` — `them` y `you`: `'full' | 'outline' | 'faded' | 'none'`; `aligned?: boolean`; `tone?: 'default' | 'on-lilac'`. Los trazos, de `candidato/07-postulaciones.html`.
- `StatusLine` — `status: ApplicationStatus`, `name: string`, `audience?: Role`. Dibujo y frase:

| Estado | CANDIDATE | EMPLOYER |
|---|---|---|
| `PENDING` | `{name} aún no responde` | `Falta tu respuesta` |
| `ACCEPTED` | `Le interesas a {name}` | `Falta que {name} confirme` |
| `MATCH` | `Hiciste Match con {name}` | `Hiciste Match con {name}` |
| `REJECTED` | `{name} no siguió contigo` | `Rechazaste esta postulación` |
| `WITHDRAWN` | `Te retiraste de {name}` | `{name} se retiró` |

  Arriba siempre va la otra parte. Para la empresa, quien postuló ya dijo que sí: en `PENDING` la mitad de arriba está llena y la suya en línea; en `REJECTED` queda solo la de arriba, en lila; en `WITHDRAWN`, solo la de arriba, en línea gris.
- `EmptyState` — `title`, `description?`, slot para sus botones. `SplitCard` en `soft` con el título a 46 px; los botones van en la mitad de abajo. Se va el slot `icon`.
- `ErrorState` — igual, con `role="alert"` y "Reintentar".
- `AppSpinner` — las dos mitades, que se alinean y se separan. Con movimiento reducido, quietas y alineadas.
- `AppModal` — mismo comportamiento, foco incluido. Panel blanco, redondo arriba en el teléfono y entero desde `sm`; el botón de cerrar es el texto "Cerrar".
- `ToastHost` — bloque en tinta, o en rojo si es error; "Cerrar" en texto, con nombre "Cerrar aviso".

- [ ] **Step 1:** los tests de cada pieza, primero los que fallan: qué rinde cada `tone` y `variant`, las diez frases de `StatusLine`, radios y error de `ChoiceGroup`, botones dentro y fuera de `SplitCard`, campo con error. `contrast.test.ts` mide los pares nuevos: `ink` sobre `lilac`, `lilac-50`, `lilac-100` y `white`; `ink-muted` sobre `white` y `lilac-50`; `white` sobre `ink` y `danger`; `danger` sobre `lilac-50` y `white`; los cuatro botones en cada estado; y `dim` contra `lilac-50` a 3:1, que es la línea del campo.
- [ ] **Step 2:** código, hasta que pasen. En este punto las pantallas todavía no calzan: eso es del Task 3.
- [ ] **Step 3:** compara cada pieza con `docs/diseno/comun/04-sistema.webp` en un navegador, con una página temporal que no se commitea.
- [ ] **Step 4:** commits `chore(shared): tokens y letra del diseño dos mitades [D-027]` y `chore(shared): piezas del kit en dos mitades [D-027]`.

### Task 2: la tarjeta y el gesto

**Files:**
- Modify: `apps/web/src/components/swipe/{SwipeDeck,SwipeCard}.vue`, `apps/web/src/composables/useSwipe.ts`, `apps/web/src/features/candidate/deck/OfferCard.vue`, `apps/web/src/features/employer/applications/ApplicantCard.vue`, `apps/web/src/features/demo/SwipeDemoView.vue`
- Create: `apps/web/src/components/swipe/titleSize.ts`
- Test: `apps/web/tests/components/swipe/*`, `apps/web/tests/composables/useSwipe.test.ts`, `apps/web/e2e/specs/candidate/swipe-demo.spec.ts`, `apps/web/e2e/support/drag.ts` si hace falta

**Produces:** `SwipeDeck` conserva `items`, `label`, `acceptLabel`, `rejectLabel` (ahora `'Descartar'` por defecto), `threshold` (ahora 92), los eventos, los slots `card` y `empty`, y `focus` / `restore`. `titleSize(title: string): 'lg' | 'md' | 'sm'`: `sm` si trae una palabra de más de 15 letras o pasa de 70; `md` si trae una de más de 12 o pasa de 40; si no, `lg` (46, 38 y 30 px; en escritorio, 56, 46 y 38).

- La tarjeta que se mueve lleva el medio círculo blanco. El botón "Me interesa" es la otra mitad y no se mueve. Láminas `candidato/01`, `01b` y `01c`; en escritorio, `candidato/11`.
- El espacio entre mitades es una sola variable CSS (`6.25rem`; en escritorio `6.875rem`), que usan el botón y la tarjeta cuando salta. Así calzan aunque cambie el tamaño de letra.
- Tiempos y curvas de "La tarjeta y el gesto" en `DISENO.md`. `swipe` se emite al decidir, una sola vez; `gone`, cuando termina la salida. Con movimiento reducido, los dos de inmediato.
- Al arrastrar a la izquierda, el fondo de la tarjeta va de `lilac` a `lilac-100` con el avance: `SwipeCard` lo publica en una variable CSS que las tarjetas usan de fondo, con `lilac` por defecto. "Descartar" se subraya cuando soltar ya decide.
- Se va la tarjeta de atrás, y con ella el espacio que ocupaba.
- El mazo llena el alto que le da la pantalla. Lo que se encoge es la tarjeta: el resumen muestra solo líneas completas y desaparece si no cabe ninguna. Cargo, sueldo, lugar y contrato no se cortan nunca.
- Bajo `18rem` de ancho (letra muy grande) la tarjeta no lleva medio círculo y abajo van los dos botones como en `SplitCard`, fijos sobre el menú si la ventana es alta (`tall`).
- `OfferCard` y `ApplicantCard` siguen las láminas `candidato/01` y `empresa/03`: empresa u oficio, título, datos y resumen, con "Ver detalle" abajo a la derecha. `OfferCard` no lleva imagen todavía. Los datos se leen como frase: "Híbrido en Rancagua", "Contrato indefinido".
- La demo pasa a `/demo/explorar`, con "Volver a empezar" al final.

- [ ] **Step 1: tests que fallan.** `titleSize` en sus bordes (12, 13, 15 y 16 letras; 40, 41, 70 y 71 en total). Con relojes falsos: al soltar pasado el umbral, `swipe` sale al tiro y `gone` a los 840 ms a la derecha y 280 a la izquierda; una segunda flecha en medio no decide otra vez; a los 92 px la tarjeta queda en el calce y no en 92; con movimiento reducido, todo inmediato. En `swipe-demo.spec.ts`, los escenarios que ya están, con los textos nuevos, más: en 375 × 812 la tarjeta mide 343 × 536 y las mitades 152 × 76; en 375 × 667, 360 × 640 y 320 × 568 los dos botones quedan enteros sobre el borde de abajo sin bajar la página; al llegar al calce, los centros de las dos mitades coinciden con 1 px de tolerancia.
- [ ] **Step 2:** código hasta que pasen, sin tocar lo que esos archivos ya cuidan: foco que sigue a la tarjeta, flechas desde cualquier parte del mazo, Enter sostenido, captura del puntero, enlace dentro de la tarjeta.
- [ ] **Step 3:** commit `chore(shared): tarjeta y gesto en dos mitades [D-027]`.

### Task 3: menú, acceso y pantallas

**Files:**
- Modify: `apps/web/src/layouts/*`, `apps/web/src/features/auth/*`, `apps/web/src/router/{index,routes.candidate,routes.employer}.ts`, `apps/web/src/router/meta.d.ts`, `apps/web/src/App.vue`, `apps/web/src/features/employer/**` (menos `sample.ts`), `apps/web/src/features/candidate/**` (menos `sample.ts`), `apps/web/src/features/demo/**`, `apps/api/src/modules/auth/auth.service.ts` (solo el asunto del correo), `.env.example`, `README.md` si nombra el producto
- Create: `apps/web/src/features/auth/LogoutButton.vue`
- Test: `apps/web/tests/{App.test.ts,layouts,features}/**`, `apps/web/e2e/specs/**`, `apps/web/e2e/support/auth.ts`, `apps/api/tests/lib/mailer.test.ts`

- **Menú.** En el teléfono, abajo y fijo, 78 px, lámina `candidato/01`; las cinco entradas caben en 320 px y su texto crece con la letra solo hasta donde caben. Desde `lg`, barra de arriba de 84 px con logo, entradas y "Cerrar sesión" (`candidato/11`, `empresa/09`). Sin barra superior en el teléfono.
- **Cerrar sesión.** `LogoutButton` lleva la lógica que hoy tiene `RoleLayout`. Está en la barra de escritorio y, en el teléfono, a la derecha del título en Perfil de los dos roles, en todos sus estados: cargando, con error y sin perfil.
- **Acceso.** Ingresar, Crear cuenta y Recuperar como `comun/01`, `02` y `03`: arriba el logo y el título en lila, abajo los campos y el botón pegados. En escritorio, los campos y el botón en una fila. Títulos: "Encuentra tu match laboral con un gesto", "Crea tu cuenta", "Recupera tu contraseña", "Crea una contraseña nueva". El error de la API va entre el título y los campos. "Busco empleo" y "Busco talento", con `ChoiceGroup`.
- **Empresa.** Ofertas, Nueva oferta, Postulantes, Postulación, Matches y Perfil como `empresa/01` a `06` y `09`, con los mismos datos de ejemplo y todos los campos que ya tienen. En Ofertas, la que tiene postulantes por revisar va en lila con su número, un medio círculo por cada uno (hasta tres) y "Revisar postulantes"; las demás, en bloque claro. Sus cuentas se leen como frase: "Activa. 1 aceptada, 1 Match."; el título de una sin pendientes enlaza a sus postulantes. El perfil no lleva botones que todavía no hacen nada: B2.1 lo reemplaza en el PR #12.
- **Candidato.** Solo clases, piezas y textos que dejan de existir: `PageHeader` en `CandidatePage`, `StatusLine`, `ChoiceGroup` en las preguntas, `SplitCard tone="fields"` en los formularios de perfil, y "Explorar" donde decía "Mazo". La lógica no se toca. `NameAvatar` y `features/candidate/LinkButton.vue` se van si quedan sin uso.
- **Nombre.** "SwipeZen" en todo texto visible: título de la página, menú, acceso, asunto del correo de recuperación y `MAIL_FROM` de ejemplo.
- Al terminar no queda en `src/` ninguna clase con los colores anteriores (`brand-*`, `surface*`, `line`, `match`, `accept*`, `reject*`, `warning*`), ni `rounded-xl`, ni las piezas del Task 1 que se van.

- [ ] **Step 1: tests que fallan** para lo que cambia de comportamiento: `LogoutButton` (los dos casos que hoy están en `RoleLayout.test.ts`), dónde aparece en cada tamaño, frase de cuentas de una oferta, nombre nuevo en la página y en el correo. Los E2E pasan a cerrar sesión como lo haría una persona en cada tamaño.
- [ ] **Step 2:** pantallas, una por una contra su lámina en 375 × 812 y en 1280 × 800.
- [ ] **Step 3:** `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` y `npm run test:e2e` completos. Commits por zona: `chore(shared): menú y acceso…`, `chore(shared): pantallas de empresa…`, `chore(shared): pantallas de candidato al estilo nuevo…`, todos con `[D-027]`.
