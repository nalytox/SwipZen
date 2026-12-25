# Identidad visual

SwipZen se ve como papel volantín: hojas de color, livianas y translúcidas, con cortes rectos. La idea sale de lo que hace el producto. Dos personas ponen cada una su papel, y donde los dos se cruzan el color se carga: eso es un Match.

Los colores están en `apps/web/src/styles/main.css` y las piezas en `apps/web/src/components/ui/`. Una pantalla nueva se arma con ellas; si falta una, se agrega ahí con un `chore(shared)`.

## Reglas

1. **Un solo papel morado, en capas.** Cada tono es el papel base puesto sobre sí mismo dos, tres o más veces. La profundidad son capas: no hay degradados, sombras ni vidrio.
2. **Donde dos papeles se cruzan, el color se carga.** El cruce siempre dice algo: el gesto del mazo, el estado de una postulación, un Match, la página actual del menú. No se usa de adorno.
3. **Lila eres tú, amarillo es la otra parte.** Para quien postula, la empresa es amarilla; para la empresa, lo es la persona. El amarillo pleno (`match`) no se usa para otra cosa.
4. **Cortes rectos.** Sin esquinas redondeadas. Las únicas curvas son las de una persona, el reloj y el hilo del volantín.
5. **Rojo solo para errores y para borrar.** Rechazar una oferta o a una persona no es un error, así que va neutro.

## Colores

| Token | Hex | Uso |
|---|---|---|
| `surface`, `brand-100` | `#e0d2ef` | Fondo de la app, una capa |
| `surface-raised` | `#fbf9fe` | Hojas: tarjetas, menú móvil, ventanas |
| `brand-50` | `#f0e8f7` | Bloque dentro de una hoja |
| `brand-200` | `#c5ade0` | Dos capas: menú, botón secundario, opción elegida |
| `brand-300` | `#ad8ed2` | Tres capas: tu papel en el gesto |
| `brand-400` | `#9875c5` | Borde de los campos (3,7:1 sobre blanco) |
| `brand-700` | `#5a3698` | Botón principal y enlaces |
| `ink`, `ink-muted` | `#24143a`, `#5b4a72` | Texto, 11,8:1 y 5,5:1 sobre el fondo |
| `match` | `#f3cd62` | La otra parte |
| `reject` | `#b3243b` | Errores y borrar |

`tests/components/ui/contrast.test.ts` mide cada par de texto y fondo. Un par nuevo se agrega ahí.

## Tipografía

Encode Sans, variable y con licencia abierta. Viene en el sitio con `@fontsource-variable/encode-sans`, sin pedirla a otro servidor. Títulos en 700, botones y etiquetas en 600, texto en 430. La escala está en `main.css`, de `text-xs` (13 px) a `text-3xl` (36 px). El ancho condensado se usa solo en el menú móvil.

Hay quien agranda la letra en su navegador. Una fila con emblema, logo, insignia o botón lleva `flex-wrap`, para que un nombre largo pase a la línea siguiente en vez de cortarse.

## Piezas

| Pieza | Para qué |
|---|---|
| `AppCard` o la clase `sheet` | Una hoja con los bordes plegados. Dentro no va otra hoja: las secciones se separan con espacio o una línea |
| `PaperEmblem` | Empresa o persona sin logo ni foto. El mismo nombre da siempre el mismo dibujo. `kind="person"` para personas y `own` para quien mira, que va sin amarillo |
| `StatusBadge` | Estado de una postulación. El dibujo dice quién ya puso su papel: aparte, juntos o cruzados |
| `AppButton`, `LinkButton` | Botón y enlace con forma de botón. Al pasar el mouse suman una capa |
| `EmptyState`, `ErrorState` | Un volantín entero o partido, el texto y la acción que sigue |
| `AppIcon` | Íconos de papel con el color del texto. Los que se leen chicos (cerrar, listo, alerta) son una línea |
| `BrandMark` | La S de tres tiras: tu papel, el de la otra parte y el gesto que los une |

Cuando hay logo o foto, reemplaza al emblema en el mismo cuadro, sin filtros encima.

Para usar la marca fuera de la web, en `docs/marca/` están el logo, el símbolo, sus versiones a una tinta y el ícono de la app.

## Mazo

Al arrastrar a la derecha, tu papel entra por la izquierda y cruza la tarjeta; a la izquierda, la tarjeta pierde el color. La tarjeta no gira. Los dos botones son una tira de dos papeles y en el celular quedan fijos sobre el menú. En una ventana muy baja, con el celular de lado o con mucho zoom, se sueltan ellos y la cabecera, para que quede espacio donde leer.

## Movimiento

Los papeles se deslizan en línea recta, 250 ms al salir una tarjeta. Nada rebota ni aparece por adorno. Con `prefers-reduced-motion` no hay animación.

## Qué evitar

Degradados, brillos y vidrio; tarjetas blancas redondeadas con sombra; etiquetas en forma de píldora; iniciales en un cuadrito; íconos dentro de un círculo de color; corazones; grillas de números grandes; un rótulo en mayúsculas sobre cada título; emojis en la interfaz.
