# Cómo contribuir

## Configuración inicial de GitHub (una vez, la hace Arnaldo)

1. **Invitar a Felipe.** Settings → Collaborators → Add people → `FelipeScanda`, con rol Write. Felipe acepta la invitación desde su correo o desde github.com.
2. **Forma de fusionar.** Settings → General → Pull Requests: deja activo solo "Allow squash merging", con el título del PR como mensaje por defecto, y activa "Automatically delete head branches".
3. **Proteger `main`.** Settings → Rules → Rulesets → New branch ruleset, con objetivo `main`:
   - "Restrict deletions" y "Block force pushes".
   - "Require a pull request before merging" con 1 aprobación. **No** actives "Require review from Code Owners" (D-007): con dos personas, nadie podría aprobar su propio carril.
   - "Require status checks to pass" con el check de CI, apenas exista (tarjeta E1.0).
   - Lista de bypass vacía, para que la regla también valga para ti.

   Como el repo es público, esto funciona con la cuenta gratis. Si algún día pasa a privado, la protección requiere GitHub Pro, que viene con el GitHub Student Developer Pack.
4. **Etiquetas (opcional).** `coordinacion`, `bloqueo`, `bug`, `carril-a`, `carril-b` y `shared`. Las plantillas de issues usan las tres primeras.

## Ramas y commits

- `main` está protegida. Todo entra por PR con squash merge.
- Ramas: `feat/<id>-<slug>` para tarjetas (por ejemplo `feat/a2.3-mazo-ofertas`), `fix/<slug>`, `chore/shared-<slug>` para zonas comunes y `docs/<slug>`.
- Commits con [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/) y descripción en español: `feat(jobs): agrega cambio de estado`, `fix(feed): corrige el cursor`, `test(auth): cubre refresh rotado`, `chore(shared): agrega código ALREADY_SWIPED`.
- Título del PR: `<tipo>(<ámbito>): <resumen> [<ID>]`. Queda como mensaje del squash.

## PRs y revisión

- Un PR por tarjeta, chico: idealmente menos de 400 líneas, sin contar lockfile, migraciones generadas ni snapshots.
- Se usa la plantilla del repo, que es el reporte de la tarjeta (R2).
- Necesita la aprobación del otro desarrollador y el CI en verde. Quien abrió el PR lo fusiona.
- Los cambios en zonas comunes o contratos van en un PR `chore(shared)` aparte ([ORQUESTACION.md](docs/agentes/ORQUESTACION.md), sección 6).

## Conflictos

- `git fetch && git rebase origin/main`, y `git push --force-with-lease` solo sobre tu propia rama.
- En `package-lock.json`, toma la versión de `main` y corre `npm install` para regenerarlo.

## Trabajo con agentes

Todo lo que necesita un chat de Claude para trabajar aquí está en [`docs/agentes/ORQUESTACION.md`](docs/agentes/ORQUESTACION.md). Los prompts para empezar están en su Anexo A.
