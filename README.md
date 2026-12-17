# SwipZen

Portal de empleo con tarjetas y swipe. El candidato desliza ofertas y postula; el empleador desliza postulantes y acepta o rechaza; un Match nace solo del interés mutuo. Web responsive y app móvil con Capacitor sobre el mismo código Vue.

| Persona | GitHub | Carril |
|---|---|---|
| Felipe Scanda | @FelipeScanda | Dev A: candidato |
| Arnaldo González | @nalytox | Dev B: empleador |

**Estado:** repo recién creado. La primera tarjeta es E1.0 (arranque del monorepo, Dev B).

## Cómo trabajamos

Cada uno programa con un chat de Claude que coordina agentes según [`docs/agentes/ORQUESTACION.md`](docs/agentes/ORQUESTACION.md). Los agentes trabajan en ramas y abren PRs; nosotros revisamos y fusionamos.

Primeros pasos:

1. Arnaldo: invitar a Felipe y proteger `main` ([CONTRIBUTING.md](CONTRIBUTING.md)).
2. Ambos: instalar los plugins de la sección 12.2 de ORQUESTACION.md.
3. Abrir un chat con el prompt del Anexo A de ORQUESTACION.md.

## Documentos

- [`docs/PROPUESTA_TECNICA.md`](docs/PROPUESTA_TECNICA.md): requisitos, modelo de datos, API y seguridad.
- [`docs/agentes/ORQUESTACION.md`](docs/agentes/ORQUESTACION.md): reparto, backlog, reglas y reportes de los agentes.
- [`docs/coordinacion/`](docs/coordinacion/): contratos entre carriles, decisiones y estado de cada carril.
- [`docs/api/`](docs/api/): endpoints por módulo.
- [`CONTRIBUTING.md`](CONTRIBUTING.md): ramas, commits, PRs y configuración de GitHub.

## Desarrollo local

Requisitos: Node 24 (funciona con Node 22.22.2 o superior), npm y Docker Desktop. En Windows, usa Git Bash o WSL.

```bash
npm install
cp .env.example .env
npm run db:local      # Postgres en localhost:5432, con Docker si está y si no con el del sistema
npm run db:migrate
npm test
npm run dev           # web en http://localhost:5173
```

Para ver los correos de prueba: `docker compose up -d mailpit` y abre http://localhost:8025.

Otros comandos: `npm run lint`, `npm run typecheck`, `npm run format`, `npm run db:reset`.

Los usuarios de prueba del seed se agregan en la tarjeta E1.1.
