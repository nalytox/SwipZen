## Tarjeta

<!-- ID y título. Ejemplo: B2.2 · Ofertas: crear, editar, cambiar estado y borrar -->
Carril: A | B | COMÚN

## Qué cambia

- 

## Contratos y zonas comunes

- [ ] No toca contratos ni zonas COMÚN
- [ ] Toca <C-xx o rutas>, en un PR `chore(shared)` aparte: #

## Cómo se probó

```text
npm run lint       →
npm run typecheck  →
npm test           →
npm run test:e2e   →   (si la tarjeta tiene pantalla)
```

## Evidencia de UI

<!-- Capturas o descripción en 375×812 y en escritorio. Borra esta sección si no hay pantalla. -->

## Definición de terminado

- [ ] Entrada validada con esquemas de `shared`; rol y dueño comprobados en cada endpoint
- [ ] Tests de integración del camino feliz y de cada error de la tarjeta
- [ ] UI conectada a la API real, con estados de carga, error y vacío
- [ ] Probado en 375×812 y en escritorio
- [ ] `docs/api/` y el archivo de estado del carril actualizados

## Decisiones, supuestos y deuda

- 

## Para quien revisa

- 
