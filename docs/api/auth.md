# Auth

Rutas bajo `/api/v1/auth`. Los esquemas están en `@swipzen/shared/common`.

## Modos de sesión

El access token dura 15 minutos y va en `Authorization: Bearer <token>`. El refresh token dura 30 días y solo sirve para pedir otro access token. Entre web y móvil cambia cómo viaja el refresh token:

| | Web | Móvil |
|---|---|---|
| Se elige | Por defecto | Con el header `X-Client: mobile` en registro y login |
| El refresh token llega | En la cookie `swipzen_refresh`, que JavaScript no puede leer | En el body, como `refreshToken` |
| Para refrescar o cerrar sesión | Sin body, con `credentials: 'include'` | Con el body `{ "refreshToken": "..." }` |

- Registro, login y refresh responden `AuthResponse`: `{ accessToken, user }`, más `refreshToken` en el modo móvil.
- Refresh no mira `X-Client`: responde por donde llegó el token. Si llegan la cookie y el body, manda el body.
- Cada refresh token sirve una vez. La respuesta trae el siguiente, con otros 30 días.
- El refresh token anterior deja de servir apenas se usa. Si el navegador no alcanza a recibir la cookie nueva, por ejemplo al recargar dos veces seguidas o al cerrar la pestaña mientras carga, la sesión se pierde y hay que volver a entrar.
- Si dos pestañas refrescan a la vez con la misma cookie, una recibe 200 y la otra 401. Ese 401 no toca la cookie que dejó la primera, así que la segunda se recupera al recargar.
- Cerrar sesión o cambiar la contraseña revoca los refresh tokens, pero un access token ya entregado sirve hasta que vence: el cliente tiene que descartarlo.
- La cookie lleva `HttpOnly`, `SameSite=Lax`, `Path=/api/v1/auth`, `Max-Age` de 30 días y, en producción, `Secure`.

## Límite de intentos

Por IP y cada 15 minutos, 10 intentos en cada uno de registro, login, pedir y restablecer contraseña (`AUTH_RATE_LIMIT`). Refresh, logout y me comparten un límite 30 veces mayor. Al pasarse responden 429 `RATE_LIMITED`.

## Endpoints

### POST /auth/register
- Rol: público
- Body: `RegisterInput`
- 201: `AuthResponse`
- Errores: 400 VALIDATION_ERROR · 409 EMAIL_TAKEN · 429 RATE_LIMITED
- Crea solo la cuenta. El perfil nace con el primer `PUT /candidates/me` o `PUT /employers/me` (D-022).
- Ejemplo:

```http
POST /api/v1/auth/register
Content-Type: application/json

{ "email": "ana@example.com", "password": "Clave-segura-1", "role": "CANDIDATE" }
```

```http
HTTP/1.1 201 Created
Set-Cookie: swipzen_refresh=pR0x...; Max-Age=2592000; Path=/api/v1/auth; Expires=...; HttpOnly; SameSite=Lax

{
  "accessToken": "eyJhbGciOi...",
  "user": { "id": "2f1c6a4e-8f0b-4b6e-9a53-1d2f3c4b5a69", "email": "ana@example.com", "role": "CANDIDATE" }
}
```

### POST /auth/login
- Rol: público
- Body: `LoginInput`
- 200: `AuthResponse`
- Errores: 400 VALIDATION_ERROR · 401 INVALID_CREDENTIALS · 429 RATE_LIMITED
- El 401 es el mismo si la contraseña no coincide o si la cuenta no existe.
- Ejemplo, en modo móvil:

```http
POST /api/v1/auth/login
Content-Type: application/json
X-Client: mobile

{ "email": "ana@example.com", "password": "Clave-segura-1" }
```

```http
HTTP/1.1 200 OK

{
  "accessToken": "eyJhbGciOi...",
  "refreshToken": "pR0x...",
  "user": { "id": "2f1c6a4e-8f0b-4b6e-9a53-1d2f3c4b5a69", "email": "ana@example.com", "role": "CANDIDATE" }
}
```

### POST /auth/refresh
- Rol: público, con un refresh token vigente
- Body: ninguno en la web; `RefreshInput` en móvil
- 200: `AuthResponse`
- Errores: 400 VALIDATION_ERROR (`refreshToken` no es texto) · 401 UNAUTHENTICATED · 429 RATE_LIMITED
- Sin token, vencido, ya usado o revocado da 401.
- Ejemplo:

```http
POST /api/v1/auth/refresh
Cookie: swipzen_refresh=pR0x...
```

```http
HTTP/1.1 200 OK
Set-Cookie: swipzen_refresh=k7Qm...; Max-Age=2592000; Path=/api/v1/auth; Expires=...; HttpOnly; SameSite=Lax

{
  "accessToken": "eyJhbGciOi...",
  "user": { "id": "2f1c6a4e-8f0b-4b6e-9a53-1d2f3c4b5a69", "email": "ana@example.com", "role": "CANDIDATE" }
}
```

### POST /auth/logout
- Rol: público, no exige Bearer
- Body: ninguno en la web; `RefreshInput` en móvil
- 204, haya o no sesión. Revoca ese refresh token y borra la cookie
- Errores: 400 VALIDATION_ERROR (`refreshToken` no es texto) · 429 RATE_LIMITED
- Ejemplo:

```http
POST /api/v1/auth/logout
Content-Type: application/json

{ "refreshToken": "pR0x..." }
```

```http
HTTP/1.1 204 No Content
```

### POST /auth/forgot-password
- Rol: público
- Body: `ForgotPasswordInput`
- 204, exista o no la cuenta
- Errores: 400 VALIDATION_ERROR · 429 RATE_LIMITED
- Si la cuenta existe, le llega un correo con el enlace `<primer origen de WEB_ORIGIN>/recuperar?token=<token>`. Dura 1 hora y sirve una vez.
- Responde antes de mandar el correo: si el envío falla, queda en el log de la API y aquí no se nota.
- Ejemplo:

```http
POST /api/v1/auth/forgot-password
Content-Type: application/json

{ "email": "ana@example.com" }
```

```http
HTTP/1.1 204 No Content
```

### POST /auth/reset-password
- Rol: público, con el token del correo
- Body: `ResetPasswordInput`
- 204. Cambia la contraseña, anula los demás enlaces y cierra todas las sesiones de la cuenta
- Errores: 400 VALIDATION_ERROR · 400 TOKEN_INVALID (usado, vencido o inexistente) · 429 RATE_LIMITED
- Un VALIDATION_ERROR no gasta el token. Un 204 no abre sesión: después toca iniciar sesión con la contraseña nueva.
- Ejemplo:

```http
POST /api/v1/auth/reset-password
Content-Type: application/json

{ "token": "Zt3v...", "password": "Clave-nueva-2" }
```

```http
HTTP/1.1 204 No Content
```

### GET /auth/me
- Rol: cualquiera con sesión
- 200: `AuthUser`, sin envolver
- Errores: 401 UNAUTHENTICATED · 429 RATE_LIMITED
- Ejemplo:

```http
GET /api/v1/auth/me
Authorization: Bearer eyJhbGciOi...
```

```http
HTTP/1.1 200 OK

{ "id": "2f1c6a4e-8f0b-4b6e-9a53-1d2f3c4b5a69", "email": "ana@example.com", "role": "CANDIDATE" }
```
