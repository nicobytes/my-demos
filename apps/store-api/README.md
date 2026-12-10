# store-api

API REST de la tienda. Viene de [PlatziLabs/fake-api-backend](https://github.com/PlatziLabs/fake-api-backend), importada con su historial y adaptada a este monorepo (NestJS 12, TypeORM, SQLite en memoria). Solo REST: la parte GraphQL del original se quitó.

```bash
pnpm nx serve store-api
```

- API: http://localhost:3001/api/v1
- Swagger: http://localhost:3001/docs

Los datos viven en memoria. Cada arranque, y cada `POST /api/v1/seed`, vuelve al contenido de `src/dataset`.

## Usuarios de prueba

| Email | Contraseña | Rol |
|-------|------------|-----|
| `admin@mail.com` | `admin123` | admin |
| `john@mail.com` | `changeme` | customer |
| `maria@mail.com` | `12345` | customer |

## Variables de entorno

Todas son opcionales en desarrollo. Para cambiarlas, copia `.env.example` a `.env.local` dentro de esta carpeta.

| Variable | Valor por defecto |
|----------|-------------------|
| `PORT` | `3001` |
| `PUBLIC_URL` | `http://localhost:<PORT>`. Base de las URLs de archivos subidos. |
| `ACCESS_SECRET_KEY` | Valor de desarrollo. Obligatoria con `NODE_ENV=production`. |
| `REFRESH_SECRET_KEY` | Igual que la anterior. |

Es una API de juguete: las contraseñas se guardan en texto plano y `/users` las devuelve. No la publiques con datos reales.
