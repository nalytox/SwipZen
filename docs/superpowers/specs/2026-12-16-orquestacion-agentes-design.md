# Diseño: orquestación de agentes para SwipZen

Fecha: 2026-12-16. Estado: aprobado por Arnaldo González (Dev B).

## Intención

Arnaldo (Dev B, empleador) y Felipe Scanda (Dev A, candidato) construyen el MVP descrito en `docs/PROPUESTA_TECNICA.md` en paralelo. Cada uno trabaja con un chat de Claude que orquesta subagentes. Ninguno de los dos debería tener que coordinar a mano a los agentes del otro.

## Objetivos

- Un único documento, `docs/agentes/ORQUESTACION.md`, que basta para que un chat nuevo sepa qué hacer, cómo hacerlo y qué reportar.
- Trabajo en paralelo con pocos conflictos: carriles por funcionalidad y zonas compartidas acotadas.
- Control humano en los puntos que importan: plan de cada sesión, cambios a lo compartido y merges.

## No objetivos

- Escribir código de producto ahora. La Etapa 1 es el primer trabajo de los agentes.
- Automatizar merges o despliegues.

## Anti-objetivos

- Agentes que se pisan archivos o cambian contratos sin que el otro carril se entere.
- Tareas marcadas como terminadas sin evidencia de pruebas.

## Enfoques considerados

1. **Dos orquestadores coordinados por el repo (elegido).** Uno por persona. Se coordinan con PRs, archivos de estado por carril y un archivo de contratos. Funciona igual en chats de claude.ai y en Claude Code.
2. Un solo orquestador para ambos carriles. Descartado: deja a Felipe solo revisando y concentra todo el uso en una cuenta.
3. Tablero de GitHub Issues como cola de tareas. Descartado por ahora: exige el plugin de GitHub en ambos entornos y más efectos fuera del repo. Se puede sumar más adelante sin cambiar lo demás.

## Decisiones tomadas

- Repo `nalytox/SwipZen`, público (lo creó Arnaldo).
- Dev A: Felipe Scanda (@FelipeScanda). Dev B: Arnaldo González (@nalytox).
- Etapa 1 dividida: E1.0 (bootstrap, Dev B) primero; luego E1.1 (API base, auth, seed, Dev B) y E1.2 (web base, kit de UI, SwipeDeck, Dev A) en paralelo; cierre con E1.3 (integración, Dev A).
- El repo parte sin código de producto: documentación, configuración de agentes, plantillas y skills de Vue copiadas.
- La restricción CHECK de la sección 6 de la propuesta se reemplaza por un trigger de restricción diferido más un test (D-001).

## Lo que queda al constructor

Versiones exactas de dependencias (se fijan en E1.0 y quedan en el lockfile), detalles de implementación dentro de cada tarjeta y el orden fino de tarjetas dentro de un carril, respetando dependencias.
