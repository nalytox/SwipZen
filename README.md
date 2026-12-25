# SwipeZen

Portal de empleo con tarjetas y swipe. El candidato desliza ofertas y postula; el empleador desliza postulantes y acepta o rechaza; un Match nace solo del interés mutuo. Web responsive y app móvil con Capacitor sobre el mismo código Vue. El repo y los paquetes se siguen llamando `SwipZen` y `@swipzen/*`.

| Persona | GitHub | Carril |
|---|---|---|
| Felipe Scanda | @FelipeScanda | Dev A: candidato |
| Arnaldo González | @nalytox | Dev B: empleador |

**Estado:** el avance de cada carril está en `docs/coordinacion/`.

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
npm run db:seed       # datos de prueba
npm test
npm run dev           # web en http://localhost:5173 y API en http://localhost:3000/api/v1
```

Para ver los correos de prueba: `docker compose up -d mailpit` y abre http://localhost:8025.

Otros comandos: `npm run lint`, `npm run typecheck`, `npm run format`, `npm run db:reset`.

### Pruebas de punta a punta

`npm run test:e2e` levanta la web y la API, y usa la base `swipzen` con los usuarios del seed: corre antes `npm run db:migrate` y `npm run db:seed`. La primera vez instala el navegador con `npx playwright install chromium`.

Si ya tienes `npm run dev` andando, reutiliza esos servidores. En ese caso sube `AUTH_RATE_LIMIT` en tu `.env`, porque con 10 intentos los ingresos empiezan a responder 429. Cada corrida deja en la base algunas cuentas `e2e-...@example.com`.

### Usuarios de prueba

Los crea `npm run db:seed` y todos entran con la contraseña `Demo1234!`.

| Email | Rol | Qué tiene |
|---|---|---|
| `empresa1@example.com` | Empleador | Una oferta activa con dos postulantes por revisar, una pausada y un borrador |
| `empresa2@example.com` | Empleador | Una oferta activa sin postulantes, una pausada con un Match y un borrador. No tiene email de contacto |
| `candidato1@example.com` | Candidato | Una postulación aceptada que falta confirmar y un Match |
| `candidato2@example.com` | Candidato | Una postulación pendiente y una rechazada |
| `candidato3@example.com` | Candidato | Una postulación pendiente y una retirada |

El seed se puede repetir: agrega lo que falte y respeta lo que hayas cambiado. Para volver al estado inicial, corre `npm run db:reset`, que borra toda la base de desarrollo, y siembra de nuevo.
