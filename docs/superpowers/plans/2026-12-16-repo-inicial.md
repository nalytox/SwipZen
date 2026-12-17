# Repo inicial y manual de orquestación: plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dejar el repo `nalytox/SwipZen` con el manual de orquestación, la configuración de agentes y las plantillas de colaboración, sin código de producto.

**Architecture:** Todo es documentación y configuración. `docs/agentes/ORQUESTACION.md` es la entrada única; `CLAUDE.md` y `.claude/agents/*` la refuerzan; `docs/coordinacion/*` guarda contratos, decisiones y estado por carril.

**Tech Stack:** Markdown, JSON, GitHub (CODEOWNERS, plantillas), skills en `.claude/skills`.

**Spec:** `docs/superpowers/specs/2026-12-16-orquestacion-agentes-design.md`

## Global Constraints

- Documentos en español; nombres técnicos y código en inglés.
- Sin guiones largos (U+2014) en los documentos nuevos (la propuesta original se copia tal cual).
- Sin código de producto: nada en `apps/` ni `packages/`.
- Dev A = Felipe Scanda (@FelipeScanda), carril candidato. Dev B = Arnaldo González (@nalytox), carril empleador.
- Repo público `nalytox/SwipZen`.

## Review Focus

- Un chat nuevo que solo recibe ORQUESTACION.md debe poder conectar el repo, saber su carril y entregar el R1 sin preguntar nada salvo su rol.
- Cada ruta de la tabla de propiedad debe calzar con la estructura de la propuesta (sección 5).
- Cada dependencia entre tarjetas debe apuntar a un ID que existe.
- Las instrucciones del entorno en la nube (Postgres local, Chrome del sistema) deben funcionar tal como están escritas.
- CODEOWNERS no debe crear un bloqueo con la protección de `main` (nadie puede aprobar su propio PR).

---

### Task 1: Documentos de coordinación

**Files:**
- Create: `docs/PROPUESTA_TECNICA.md` (copia de la propuesta aprobada)
- Create: `docs/coordinacion/CONTRATOS.md`, `docs/coordinacion/DECISIONES.md`, `docs/coordinacion/estado-dev-a.md`, `docs/coordinacion/estado-dev-b.md`, `docs/api/README.md`

- [ ] Copiar la propuesta con una nota inicial que apunte a DECISIONES.md.
- [ ] Escribir contratos C-01 a C-08 y decisiones D-001 en adelante.
- [ ] Verificar con el script de la Task 5 que no queden guiones largos.

### Task 2: Manual de orquestación

**Files:**
- Create: `docs/agentes/ORQUESTACION.md`

- [ ] Escribir secciones 0 a 13 y anexos A a C.
- [ ] Verificar IDs: cada `depende de` nombra una tarjeta definida (script de la Task 5).

### Task 3: Agentes y configuración de Claude

**Files:**
- Create: `CLAUDE.md`, `.claude/settings.json`, `.claude/agents/implementador-api.md`, `.claude/agents/implementador-web.md`, `.claude/agents/tester-e2e.md`, `.claude/agents/revisor.md`
- Create: `.claude/skills/` con las skills de Vue de `vuejs-ai/skills` (commit `198f0cd`) y su licencia

- [ ] Verificar: `node -e "JSON.parse(require('fs').readFileSync('.claude/settings.json','utf8'))"` termina sin error.
- [ ] Verificar: cada archivo de `.claude/agents` abre con frontmatter `name` y `description`.

### Task 4: Raíz y GitHub

**Files:**
- Create: `README.md`, `CONTRIBUTING.md`, `.gitignore`, `.editorconfig`, `.gitattributes`, `.github/CODEOWNERS`, `.github/pull_request_template.md`, `.github/ISSUE_TEMPLATE/*.md`

- [ ] CODEOWNERS con regla global para ambos; CONTRIBUTING indica no exigir "Require review from Code Owners".

### Task 5: Verificación y publicación

- [ ] Script de consistencia: IDs de tarjetas, rutas citadas, guiones largos.
- [ ] Commit inicial `docs: manual de orquestación y configuración de agentes`.
- [ ] Subir `main` al repo `nalytox/SwipZen`, que creó Arnaldo.
- [ ] Subir ORQUESTACION.md y la propuesta a los documentos del proyecto "Portal de empleo".
