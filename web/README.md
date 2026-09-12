# EcoTour frontend

Next.js App Router, React, TypeScript, Tailwind CSS 4, and Auth.js. Run frontend commands from `web/`.

## Local setup

Use Node.js 20.9 or newer and npm (this project includes `package-lock.json`).

```powershell
cd web
npm.cmd ci
# Only copy the template if you do not already have .env.local:
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
```

Paste the generated value into `AUTH_SECRET` in `.env.local`. Preserve existing credentials. On macOS/Linux, use `npm` instead of `npm.cmd` and copy the template with `cp -n .env.example .env.local`. On Windows, `npm.cmd` works even when PowerShell blocks `npm.ps1`.

| Variable | Purpose |
| --- | --- |
| `AUTH_SECRET` | Secret used to protect authentication sessions. |
| `AUTH_URL` | Frontend origin, normally `http://localhost:3000`. |
| `AUTH_GOOGLE_ID` | Google OAuth client ID for Google sign-in. |
| `AUTH_GOOGLE_SECRET` | Google OAuth client secret for Google sign-in. |
| `ECOTOUR_API_URL` | API address reachable by the Next.js server, normally `http://localhost:8080`. |
| `NEXT_PUBLIC_ECOTOUR_API_URL` | API address reachable by the browser for QR scans. Public value, included at build time. |

Google sign-in requires an OAuth web client with `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI. Set the backend's `GOOGLE_CLIENT_ID` to the same value as `AUTH_GOOGLE_ID`.

```powershell
npm.cmd run dev
```

Open http://localhost:3000. Catalog, booking previews, passport, and history currently use `lib/mock-data.ts`. Authentication, registration, and QR features need the Spring API.

## Backend for integrated features

From the repository root, start PostgreSQL and the API (requires Docker and the Java version configured in `build.gradle.kts`):

```powershell
docker compose up -d postgres
.\gradlew.bat bootRun
```

The default database port is 5433 and the API port is 8080. If changing the frontend origin, also set backend `CORS_ALLOWED_ORIGIN` and `ECOTOUR_QR_PUBLIC_BASE_URL`. Camera scanning requires localhost or HTTPS and browser camera permission.

## Verification and production

```powershell
npm.cmd run check
npm.cmd run build
npm.cmd start
```

`check` runs ESLint and TypeScript, generating Next.js route types first so it works before a development build. `build` produces the production bundle, and `start` serves it on port 3000. The layout uses `next/font/google`, so a build needs access to Google Fonts (configure `HTTP_PROXY`/`HTTPS_PROXY` if necessary).

For deployment, configure environment values for the deployed origins and register the corresponding Google callback URL. Keep secrets in the deployment environment; `.env.local` is ignored by Git while `.env.example` is shared.
