# API v1

Base: `/api/v1`. Un archivo por módulo, escrito por el dueño del módulo (ORQUESTACION.md, sección 4): `auth.md`, `candidates.md`, `feed.md`, `files.md`, `applications-candidate.md`, `employers.md`, `jobs.md`, `applications-employer.md`, `matches.md`.

Formato de cada endpoint:

```markdown
### POST /applications
- Rol: CANDIDATE
- Body: `CreateApplicationInput` (`@swipzen/shared/candidate`)
- 201: `ApplicationForCandidate`
- Errores: 400 VALIDATION_ERROR · 409 APPLICATION_DUPLICATE · 409 JOB_NOT_OPEN · 422 PROFILE_INCOMPLETE · 422 RESUME_REQUIRED
- Ejemplo: request y response en JSON
```

Los errores siguen C-02 y las vistas compartidas C-03 (`docs/coordinacion/CONTRATOS.md`).
