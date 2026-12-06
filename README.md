# Formly

Constructor de formularios y encuestas. Creas un formulario arrastrando campos, lo publicas con un enlace público, recibes respuestas y consultas estadísticas.

## Qué incluye

- **Constructor visual** con campos de texto, opción múltiple, selección y más, ordenables con arrastrar y soltar.
- **Enlace público** para responder sin crear cuenta, con color personalizable por formulario.
- **Respuestas y estadísticas:** tabla de respuestas, gráficas por campo y exportación a CSV.
- **Una respuesta por persona** (opcional), con cookie y huella de red para dificultar el envío repetido.
- **Cuentas de usuario** con registro e inicio de sesión.
- **Límites por usuario:** 25 formularios en total y 10 publicados a la vez.
- **Panel de administración** para ver la actividad de la app y bloquear o eliminar usuarios.
- **Español e inglés**, y tema claro u oscuro.

## Tecnologías

<p>
  <img src="https://skillicons.dev/icons?i=nextjs,react,ts,tailwind,postgres,prisma,docker,githubactions,vitest,playwright" alt="Next.js, React, TypeScript, Tailwind CSS, PostgreSQL, Prisma, Docker, GitHub Actions, Vitest, Playwright" />
</p>

| Área | Tecnología |
|---|---|
| Framework | Next.js 16 (App Router) y React 19 |
| Lenguaje | TypeScript |
| Estilos | Tailwind CSS 4 |
| Base de datos | PostgreSQL 17 con Prisma 7 |
| Autenticación | Better Auth |
| Estado del constructor | Zustand y dnd-kit |
| Formularios y validación | React Hook Form y Zod |
| Gráficas | Recharts |
| Idiomas | next-intl |
| Pruebas | Vitest y Playwright |
| Despliegue | Docker, GitHub Actions y Docker Swarm |

## Probarlo en local

Necesitas Node.js (LTS reciente), npm y Docker.

**1. Clonar e instalar**

```bash
git clone https://github.com/DRAP-3312/form-builder.git
cd form-builder
npm install
```

**2. Levantar la base de datos**

```bash
docker compose up -d
```

**3. Configurar las variables de entorno**

```bash
cp .env.example .env
```

Rellena `.env` con estos valores:

```env
DATABASE_URL="postgresql://formly:formly@localhost:5432/formly"
BETTER_AUTH_SECRET="<resultado de: openssl rand -base64 32>"
BETTER_AUTH_URL="http://localhost:3000"
NETWORK_LIMIT_ENABLED="true"
```

**4. Crear las tablas y los datos de ejemplo**

```bash
npx prisma migrate dev
npm run db:seed
```

**5. Iniciar la app**

```bash
npm run dev
```

Abre <http://localhost:3000> e inicia sesión con la cuenta de demostración:

| Correo | Contraseña |
|---|---|
| `demo@formly.app` | `Demo12345` |

La cuenta demo trae un formulario publicado con respuestas de ejemplo para ver las estadísticas.

## Probar el panel de administración

Regístrate con tu propio correo y conviértete en administrador:

```bash
docker exec -i formly-postgres psql -U formly -d formly -c "UPDATE \"User\" SET role='admin' WHERE email='tu@correo.com'"
```

Recarga la app y aparecerá el enlace **Admin** en la cabecera.

## Comandos útiles

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compila para producción |
| `npm run lint` | Revisa el código con ESLint |
| `npm test` | Pruebas unitarias (Vitest) |
| `npm run test:e2e` | Pruebas de extremo a extremo (Playwright) |
| `npm run db:seed` | Crea la cuenta y el formulario de demostración |

Las pruebas de extremo a extremo necesitan los navegadores de Playwright: `npx playwright install chromium`.

## Estructura

```
app/        rutas y layouts, sin lógica de negocio
modules/    un directorio por dominio: actions, service, repository, dto, schemas y components
lib/        infraestructura: base de datos, autenticación, entorno y límites de peticiones
components/ primitivos de interfaz compartidos
i18n/       configuración de idiomas
messages/   textos en español e inglés
prisma/     esquema, migraciones y datos de demostración
tests/      pruebas unitarias y de extremo a extremo
```

El flujo de cada módulo es `actions.ts` → `service.ts` → `repository.ts`, y solo el repositorio habla con Prisma.

## Despliegue

La app se empaqueta como imagen Docker (`Dockerfile`) y se despliega con GitHub Actions (`.github/workflows/deploy.yml`) en un servidor con Docker Swarm.
