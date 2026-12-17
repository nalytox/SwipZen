# Skills de terceros

Copiadas dentro del repo para que los dos carriles usen exactamente las mismas, tanto en chats de claude.ai como en Claude Code.

| Skill | Origen | Versión | Licencia |
|---|---|---|---|
| vue-best-practices, vue-pinia-best-practices, vue-router-best-practices, vue-testing-best-practices, create-adaptable-composable | https://github.com/vuejs-ai/skills | commit `198f0cd8f7f9c0a3d9b566ccc16de6677519ee78` | MIT (`LICENSE-vuejs-ai-skills`) |

Pendientes, las agregan sus tarjetas:

- Skills oficiales de Prisma: E1.0, con `npx prisma skills sync` (quedan en la versión de Prisma instalada).
- Skills de Capacitor de `capawesome-team/skills`: M4b.1.

Para actualizar una skill: PR `chore(shared): actualiza skills de <origen>` que reemplace la carpeta y cambie el commit en esta tabla. No se editan a mano.

No se copiaron `vue-debug-guides` (pesa casi 1 MB), `vue-jsx-best-practices` ni `vue-options-api-best-practices`, porque el proyecto usa SFC con Composition API.
